const mongoose = require('mongoose');
const { SLOTS, VISIT_TYPES, STATUSES } = require('../config/constants');

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: { type: String, required: [true, 'appointmentNo is required'], unique: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: [true, 'patientId is required'] },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: [true, 'doctorId is required'] },
    date: { type: Date, required: [true, 'Date is required'] },
    timeSlot: {
      type: String,
      required: [true, 'Time slot is required'],
      enum: { values: SLOTS, message: `Time slot must be one of: ${SLOTS.join(', ')}` },
    },
    visitType: {
      type: String,
      enum: { values: VISIT_TYPES, message: 'Visit type must be in-person or video' },
      default: 'in-person',
    },
    fee: { type: Number, min: [0, 'Fee cannot be negative'] },
    status: {
      type: String,
      enum: { values: STATUSES, message: 'Invalid appointment status' },
      default: 'booked',
    },
  },
  { timestamps: true }
);

// Speeds up the slot-clash check and the "my appointments" query
appointmentSchema.index({ doctorId: 1, date: 1, timeSlot: 1 });
appointmentSchema.index({ patientId: 1, date: -1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
