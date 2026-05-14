const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
role: { type: String, enum: ['Farmer', 'Distributor', 'Consumer'], required: true },
  tempOtp: String,
  tempOtpExpiry: Date,

  name: String,
  avatar: { type: String, default: '/assets/farmer_default.jpg' } // Use images
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
