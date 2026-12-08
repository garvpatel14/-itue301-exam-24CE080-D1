require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const NodeCache = require('node-cache');
const cors = require('cors');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');
const requestLogger = require('./middleware/requestLogger');
const authGuard = require('./middleware/authGuard');
const authorize = require('./middleware/authorize');
const validateAppointment = require('./middleware/validateAppointment');
const appointmentEvents = require('./events/appointmentEvents');
require('./listeners/reminderListener');

const app = express(); const cache = new NodeCache({ stdTTL: 60 });
app.use(cors()); app.use(express.json()); app.use(requestLogger);
const tokenFor = user => jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
const cleanUser = user => ({ id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role });

app.post('/api/v1/auth/register', async (req, res, next) => {
  try { const { name, email, password, phone } = req.body; if (!name || !email || !password || !phone) return res.status(400).json({ success:false, message:'Name, email, password and phone are required.' });
    const user = await User.create({ name, email, phone, password: await bcrypt.hash(password, 10), role: 'patient' });
    res.status(201).json({ success:true, token:tokenFor(user), user:cleanUser(user) });
  } catch (error) { next(error); }
});
app.post('/api/v1/auth/login', async (req, res, next) => {
  try { const user = await User.findOne({ email:req.body.email?.toLowerCase() }).select('+password');
    if (!user || !(await bcrypt.compare(req.body.password || '', user.password))) return res.status(401).json({ success:false, message:'Invalid email or password.' });
    res.json({ success:true, token:tokenFor(user), user:cleanUser(user) });
  } catch (error) { next(error); }
});
app.get('/api/v1/doctors', async (req, res, next) => {
  try { const saved = cache.get('doctors:all'); if (saved) { res.set('X-Cache','HIT'); return res.json({success:true, doctors:saved}); }
    const doctors = await Doctor.find().sort('name').lean(); cache.set('doctors:all', doctors); res.set('X-Cache','MISS'); res.json({success:true, doctors});
  } catch(error) { next(error); }
});
app.patch('/api/v1/doctors/:id', authGuard, authorize('doctor'), async (req,res,next) => {
  try { if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({success:false,message:'Invalid doctor id.'});
    const doctor = await Doctor.findById(req.params.id); if (!doctor) return res.status(404).json({success:false,message:'Doctor not found.'});
    doctor.isAvailable = !doctor.isAvailable; await doctor.save(); cache.del('doctors:all'); res.json({success:true,doctor});
  } catch(error) { next(error); }
});
app.post('/api/v1/appointments', authGuard, authorize('patient'), validateAppointment, async (req,res,next) => {
  try { const { doctorId, date, timeSlot, visitType } = req.body; const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) return res.status(400).json({success:false,message:'Doctor does not exist or is unavailable.'});
    if (await Appointment.findOne({doctorId,date,timeSlot,status:{$ne:'cancelled'}})) return res.status(409).json({success:false,message:'This time slot is already booked.'});
    const fee = visitType === 'video' ? Math.round(doctor.consultationFee * .8) : doctor.consultationFee;
    const appointment = await Appointment.create({appointmentNo:`MS${Date.now()}${Math.floor(Math.random()*900+100)}`,patientId:req.user.id,doctorId,date,timeSlot,visitType,fee});
    appointmentEvents.emit('appointment-booked',{appointmentNo:appointment.appointmentNo,doctorName:doctor.name,date,timeSlot});
    res.status(201).json({success:true,appointment});
  } catch(error) { next(error); }
});
app.get('/api/v1/appointments/my', authGuard, authorize('patient'), async (req,res,next) => {
  try { const appointments = await Appointment.find({patientId:req.user.id}).sort({date:-1}).populate('doctorId','name specialization'); res.json({success:true,appointments}); } catch(error) { next(error); }
});
app.get('/api/v1/appointments', authGuard, authorize('doctor'), async (req,res,next) => {
  try { const appointments = await Appointment.find().sort({date:-1,timeSlot:1}).populate('patientId','name phone').populate('doctorId','name specialization'); res.json({success:true,appointments}); } catch(error) { next(error); }
});
app.get('/api/v1/admin/overview', authGuard, authorize('admin'), async (req,res,next) => {
  try {
    const [totalPatients, doctors, appointments] = await Promise.all([
      User.countDocuments({ role: 'patient' }),
      Doctor.find().sort('name').lean(),
      Appointment.find().sort({ date: -1, timeSlot: 1 }).populate('patientId', 'name phone').populate('doctorId', 'name specialization').lean()
    ]);
    res.json({ success: true, stats: { totalPatients, totalDoctors: doctors.length, totalAppointments: appointments.length }, doctors, appointments });
  } catch (error) { next(error); }
});
app.patch('/api/v1/appointments/:id/cancel', authGuard, async (req,res,next) => {
  try { const appointment = await Appointment.findById(req.params.id); if (!appointment) return res.status(404).json({success:false,message:'Appointment not found.'});
    if (appointment.patientId.toString() !== req.user.id) return res.status(403).json({success:false,message:'You can only cancel your own appointment.'});
    if (appointment.status !== 'booked') return res.status(400).json({success:false,message:'Only booked appointments can be cancelled.'});
    appointment.status='cancelled'; await appointment.save(); res.json({success:true,appointment});
  } catch(error) { next(error); }
});
app.patch('/api/v1/appointments/:id/status', authGuard, authorize('doctor'), async (req,res,next) => {
  try { const appointment = await Appointment.findById(req.params.id); if (!appointment) return res.status(404).json({success:false,message:'Appointment not found.'});
    const flow=['booked','checked-in','in-consultation','completed']; const nextStatus=flow[flow.indexOf(appointment.status)+1];
    if (!nextStatus || req.body.status !== nextStatus) return res.status(400).json({success:false,message:'Status must move forward one step only.'});
    appointment.status=nextStatus; await appointment.save(); res.json({success:true,appointment});
  } catch(error) { next(error); }
});
app.use((req,res) => res.status(404).json({success:false,message:'Route not found.'}));
app.use((error,req,res,next) => { console.error(error.message); if (error.name==='ValidationError') return res.status(400).json({success:false,message:Object.values(error.errors).map(e=>e.message)}); if (error.code===11000) return res.status(409).json({success:false,message:'A record with this value already exists.'}); if (error.name==='CastError') return res.status(400).json({success:false,message:'Invalid id.'}); res.status(500).json({success:false,message:'Internal server error.'}); });

mongoose.connect(process.env.MONGO_URI).then(() => app.listen(process.env.PORT || 5000, () => console.log(`MediSlot API on ${process.env.PORT || 5000}`))).catch(error => { console.error('MongoDB connection failed:',error.message); process.exit(1); });
