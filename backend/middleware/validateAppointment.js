const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;
  const parsed = new Date(date); const today = new Date(); today.setHours(0,0,0,0);
  if (!mongoose.isValidObjectId(doctorId) || Number.isNaN(parsed.valueOf()) || parsed < today || !Appointment.slots.includes(timeSlot) || !['in-person','video'].includes(visitType)) {
    return res.status(400).json({ success: false, message: 'Provide a valid doctor, future date, time slot and visit type.' });
  }
  req.body.date = new Date(Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate())); next();
};
