const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET);
const auth = require('../middleware/auth');
const Batch = require('../models/Batch');
const router = express.Router();

router.get('/history', auth, async (req, res) => {
  try {
    const history = await Batch.find({ 
      consumer: req.user.id, 
      status: { $in: ['Paid', 'COD'] }
    }).populate('consumer farmer blocks').sort({ updatedAt: -1 });
    res.json(history);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

router.post('/pay/:batchId', auth, async (req, res) => {
  if (req.user.role !== 'Consumer') return res.status(403).json({ msg: 'Access denied' });
  const { paymentMethod, address, upiId } = req.body;
  try {
    const batch = await Batch.findById(req.params.batchId).populate('farmer');
    if (!batch) return res.status(400).json({ msg: 'Invalid batch' });

    let clientSecret;
    if (paymentMethod === 'card') {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: batch.quantity * 1000, // ₹1000/kg
        currency: 'inr',
        metadata: { batchId: batch._id.toString(), consumerId: req.user.id }
      });
      clientSecret = paymentIntent.client_secret;
    } else {
      clientSecret = 'mock_success';
    }
    // Set consumer and status based on method
    batch.consumer = req.user.id;
    batch.paymentMethod = paymentMethod;
    batch.status = paymentMethod === 'cod' ? 'COD' : 'Paid';
    await batch.save();

    res.json({ clientSecret, batch });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

module.exports = router;

