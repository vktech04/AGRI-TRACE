const express = require('express');
const Batch = require('../models/Batch');
const auth = require('../middleware/auth');
const { sendDeliveryOtpEmail } = require('../utils/email');
const router = express.Router();

// @route POST /api/otp/send/:batchId (Retailer send OTP for handover)
router.post('/send/:batchId', auth, async (req, res) => {
  if (req.user.role !== 'Retailer') return res.status(403).json({ msg: 'Access denied' });
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  try {
    const batch = await Batch.findById(req.params.batchId).populate('consumer');
    batch.otp = otp;
    await batch.save();

// Send OTP to consumer's email from batch
    const consumerEmail = batch.consumer?.email || req.body.consumerEmail;
    if (consumerEmail) {
      await sendDeliveryOtpEmail(consumerEmail, batch.qrId, otp);
      res.json({ msg: 'OTP sent to consumer email' });
    } else {
      res.status(400).json({ msg: 'Consumer email not found' });
    }
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// @route POST /api/otp/verify/:batchId
router.post('/verify/:batchId', auth, async (req, res) => {
  const { otp } = req.body;
  try {
    const batch = await Batch.findById(req.params.batchId);
    if (batch.otp !== otp) return res.status(400).json({ msg: 'Invalid OTP' });
    batch.status = 'Delivered';
    batch.otp = undefined;
    await batch.save();
    res.json({ msg: 'Delivery verified', batch });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

module.exports = router;
