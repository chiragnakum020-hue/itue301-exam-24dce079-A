const router = require('express').Router();
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const { calculateFee, STATUS_FLOW } = require('../config/constants');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const asyncHandler = require('../middleware/asyncHandler');
const appointmentEvents = require('../events/appointmentEvents');

// POST /api/v1/appointments  (patient) - book an appointment
router.post(
  '/',
  authGuard,
  authorize('patient'),
  validateAppointment,
  asyncHandler(async (req, res) => {
    const { doctorId, timeSlot, visitType = 'in-person' } = req.body;
    const date = req.appointmentDate; // midnight UTC, set by validateAppointment

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(400).json({ success: false, message: 'Doctor does not exist' });
    if (!doctor.isAvailable) return res.status(400).json({ success: false, message: 'Doctor is not available for booking' });

    const clash = await Appointment.findOne({ doctorId, date, timeSlot, status: { $ne: 'cancelled' } });
    if (clash) {
      return res.status(409).json({ success: false, message: 'This time slot is already booked for the selected doctor' });
    }

    // Fee is always computed on the server; any fee sent by the client is ignored
    const fee = calculateFee(doctor.consultationFee, visitType);
    const appointmentNo = `MS${Date.now()}${Math.floor(100 + Math.random() * 900)}`;

    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId: doctor._id,
      date,
      timeSlot,
      visitType,
      fee,
    });
    await appointment.populate('doctorId', 'name specialization');

    // Respond first - the reminder runs in the background and is never awaited
    res.status(201).json({ success: true, message: 'Appointment booked', data: appointment });
    appointmentEvents.emit('appointment-booked', { appointmentNo, doctorName: doctor.name, date, timeSlot });
  })
);

// GET /api/v1/appointments/my  (patient) - own appointments, newest first
router.get(
  '/my',
  authGuard,
  authorize('patient'),
  asyncHandler(async (req, res) => {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .populate('doctorId', 'name specialization');
    res.json({ success: true, count: appointments.length, data: appointments });
  })
);

// PATCH /api/v1/appointments/:id/cancel  (owner only)
router.patch(
  '/:id/cancel',
  authGuard,
  asyncHandler(async (req, res) => {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only cancel your own appointments' });
    }
    if (appointment.status !== 'booked') {
      return res.status(400).json({ success: false, message: `Only booked appointments can be cancelled (current status: ${appointment.status})` });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');
    res.json({ success: true, message: 'Appointment cancelled', data: appointment });
  })
);

// PATCH /api/v1/appointments/:id/status  (doctor) - forward-only: booked -> checked-in -> in-consultation -> completed
router.patch(
  '/:id/status',
  authGuard,
  authorize('doctor'),
  asyncHandler(async (req, res) => {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    const index = STATUS_FLOW.indexOf(appointment.status);
    if (index === -1) {
      return res.status(400).json({ success: false, message: `A ${appointment.status} appointment cannot change status` });
    }
    if (index === STATUS_FLOW.length - 1) {
      return res.status(400).json({ success: false, message: 'Appointment is already completed' });
    }

    const next = STATUS_FLOW[index + 1];
    // If the client names a status it must be exactly the next one (no skipping, no going back)
    if (req.body && req.body.status !== undefined && req.body.status !== next) {
      return res.status(400).json({ success: false, message: `Invalid move: ${appointment.status} -> ${req.body.status}. Next allowed status is ${next}` });
    }

    appointment.status = next;
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');
    res.json({ success: true, message: `Status updated to ${next}`, data: appointment });
  })
);

module.exports = router;
