const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;
  const parsed = new Date(date);
  const now = new Date();
  const todayUtc = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const parsedUtc = new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()));
  if (!mongoose.isValidObjectId(doctorId) || Number.isNaN(parsed.valueOf()) || parsedUtc < todayUtc || !Appointment.slots.includes(timeSlot) || !['in-person','video'].includes(visitType)) {
    return res.status(400).json({ success: false, message: 'Provide a valid doctor, future date, time slot and visit type.' });
  }
  req.body.date = parsedUtc; next();
};
