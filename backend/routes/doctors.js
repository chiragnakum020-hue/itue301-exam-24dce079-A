const router = require('express').Router();
const Doctor = require('../models/Doctor');
const { cache, KEYS } = require('../cache/cache');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const asyncHandler = require('../middleware/asyncHandler');

// GET /api/v1/doctors  (public) - cached for 60s, X-Cache: HIT | MISS
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const cached = cache.get(KEYS.DOCTORS_ALL);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.json(cached);
    }

    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    const body = { success: true, count: doctors.length, data: doctors };
    cache.set(KEYS.DOCTORS_ALL, body);
    res.set('X-Cache', 'MISS');
    res.json(body);
  })
);

// PATCH /api/v1/doctors/:id  (doctor) - toggles isAvailable and invalidates the cache
router.patch(
  '/:id',
  authGuard,
  authorize('doctor'),
  asyncHandler(async (req, res) => {
    const doctor = await Doctor.findById(req.params.id); // invalid id -> CastError -> 400
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();
    cache.del(KEYS.DOCTORS_ALL); // next GET /doctors is a MISS with fresh data

    res.json({ success: true, message: `Doctor is now ${doctor.isAvailable ? 'available' : 'unavailable'}`, data: doctor });
  })
);

module.exports = router;
