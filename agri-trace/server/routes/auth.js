const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const auth = require('../middleware/auth');
const router = express.Router();

// @route POST /api/auth/register
router.post('/register', async (req, res) => {
  const { email, password, role, name } = req.body;
  const normalizedEmail = email.toLowerCase().trim();
  try {
    let user = await User.findOne({ email: normalizedEmail });
    if (user) return res.status(400).json({ msg: 'User exists' });
    user = new User({ email: normalizedEmail, password: await bcrypt.hash(password, 10), role, name });
    await user.save();
    
    // Send welcome email
    const { sendRegistrationEmail } = require('../utils/email');
    sendRegistrationEmail(email, name);
    
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ token, user: { id: user._id, email, role, name } });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// @route POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();
  try {
    const user = await User.findOne({ email: normalizedEmail });
    if (!user || !await bcrypt.compare(password, user.password)) {
      return res.status(400).json({ msg: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
res.json({ token, user: { id: user._id, email: normalizedEmail, role: user.role, name: user.name } });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.get('/profile', auth, (req, res) => res.json(req.user));

// Forgot Password routes
router.post('/forgot/send-otp', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ msg: 'Email is required' });
  
  try {
    let user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Return success to prevent email enumeration
      return res.json({ msg: 'If email exists, OTP will be sent' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.tempOtp = otp;
    user.tempOtpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 min
    await user.save();

    const { sendForgotOtpEmail } = require('../utils/email');
    await sendForgotOtpEmail(email, otp).catch(err => console.error('Email failed:', err));

    res.json({ msg: 'OTP sent to your email' });
  } catch (err) {
    console.error('Send OTP error:', err);
    res.status(500).json({ msg: 'Server error. Please try again.' });
  }
});

router.post('/forgot/verify-otp', async (req, res) => {
  const { email, otp } = req.body;
  const normalizedEmail = email.toLowerCase().trim();
  try {
    const user = await User.findOne({ email: normalizedEmail });
    if (!user || user.tempOtp !== otp || !user.tempOtpExpiry || user.tempOtpExpiry < new Date()) {
      return res.status(400).json({ msg: 'Invalid or expired OTP' });
    }
    res.json({ valid: true });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.post('/forgot/reset-password', async (req, res) => {
  const { email, newPassword } = req.body;
  const normalizedEmail = email.toLowerCase().trim();
  try {
    const user = await User.findOne({ email: normalizedEmail });
    if (!user || !user.tempOtpExpiry || user.tempOtpExpiry < new Date()) {
      return res.status(400).json({ msg: 'OTP expired or invalid. Resend.' });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.tempOtp = undefined;
    user.tempOtpExpiry = undefined;
    await user.save();

    res.json({ msg: 'Password reset successfully' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

// @route POST /api/auth/forgot/send-reset-link
router.post('/forgot/send-reset-link', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ msg: 'Email is required' });
  
  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Return success to prevent email enumeration
      return res.json({ msg: 'If email exists, reset link will be sent' });
    }

    // Generate secure reset token (expires in 30 min)
    const resetToken = crypto.randomBytes(32).toString('hex');
    user.tempOtp = resetToken;
    user.tempOtpExpiry = new Date(Date.now() + 30 * 60 * 1000); // 30 min
    await user.save();

    const { sendPasswordResetEmail } = require('../utils/email');
    await sendPasswordResetEmail(email, resetToken).catch(err => console.error('Email failed:', err));

    res.json({ msg: 'Reset link sent to your email' });
  } catch (err) {
    console.error('Send reset link error:', err);
    res.status(500).json({ msg: 'Server error. Please try again.' });
  }
});

// @route POST /api/auth/forgot/reset-with-token
router.post('/forgot/reset-with-token', async (req, res) => {
  const { email, token, newPassword } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user || user.tempOtp !== token || !user.tempOtpExpiry || user.tempOtpExpiry < new Date()) {
      return res.status(400).json({ msg: 'Invalid or expired reset link. Request a new one.' });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.tempOtp = undefined;
    user.tempOtpExpiry = undefined;
    await user.save();

    res.json({ msg: 'Password reset successfully' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
