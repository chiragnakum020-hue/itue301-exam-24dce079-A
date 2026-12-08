const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true, minlength: [2, 'Name must be at least 2 characters'] },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: { type: String, required: [true, 'Password is required'], select: false },
    phone: { type: String, match: [/^\d{10}$/, 'Phone number must be exactly 10 digits'] },
    role: {
      type: String,
      enum: { values: ['patient', 'doctor', 'admin'], message: 'Role must be patient, doctor or admin' },
      default: 'patient',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
