// Run with: npm run seed
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const doctors = [
  { name: 'Dr. Anita Shah', specialization: 'Cardiology', consultationFee: 800, isAvailable: true },
  { name: 'Dr. Rahul Mehta', specialization: 'General Physician', consultationFee: 500, isAvailable: true },
  { name: 'Dr. Priya Patel', specialization: 'Dermatology', consultationFee: 650, isAvailable: true },
  { name: 'Dr. Vikram Desai', specialization: 'Orthopaedics', consultationFee: 900, isAvailable: false }, // unavailable on purpose
];

const users = [
  { name: 'Dr. Demo Login', email: 'doctor@medislot.com', password: 'Doctor@123', phone: '9000000001', role: 'doctor' },
  { name: 'Demo Patient', email: 'patient@medislot.com', password: 'Patient@123', phone: '9000000002', role: 'patient' },
  { name: 'Clinic Admin', email: 'admin@medislot.com', password: 'Admin@123', phone: '9000000003', role: 'admin' },
];

(async () => {
  try {
    await connectDB();

    for (const d of doctors) {
      await Doctor.updateOne({ name: d.name }, { $setOnInsert: d }, { upsert: true });
    }
    for (const u of users) {
      const exists = await User.findOne({ email: u.email });
      if (!exists) await User.create({ ...u, password: await bcrypt.hash(u.password, 10) });
    }

    console.log(`Seeded: ${await Doctor.countDocuments()} doctors, ${await User.countDocuments()} users`);
    console.log('Logins -> doctor@medislot.com / Doctor@123 | patient@medislot.com / Patient@123');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
