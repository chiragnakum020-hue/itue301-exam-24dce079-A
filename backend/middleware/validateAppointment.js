const mongoose = require('mongoose');
const { SLOTS, VISIT_TYPES } = require('../config/constants');

// Validates the POST /appointments body BEFORE any database call.
// On success it stores the date normalised to midnight UTC in req.appointmentDate.
module.exports = function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body || {};
  const fail = (message) => res.status(400).json({ success: false, message });

  if (typeof doctorId !== 'string' || !mongoose.isValidObjectId(doctorId)) {
    return fail('doctorId must be a valid id');
  }

  if (typeof date !== 'string' || !date) return fail('date is required');
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return fail('date is not a valid date');

  // Store the day at midnight UTC so two bookings for the same day compare equal
  const day = new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()));
  const now = new Date();
  const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  if (day < today) return fail('date cannot be in the past');

  if (!SLOTS.includes(timeSlot)) return fail(`timeSlot must be one of: ${SLOTS.join(', ')}`);

  if (visitType !== undefined && !VISIT_TYPES.includes(visitType)) {
    return fail('visitType must be in-person or video');
  }

  req.appointmentDate = day;
  next();
};
