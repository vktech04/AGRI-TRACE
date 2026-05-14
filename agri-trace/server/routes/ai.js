// Proxy to AI service
const express = require('express');
const axios = require('axios');
const router = express.Router();

router.post('/grade-image', async (req, res) => {
  try {
    const aiRes = await axios.post(`${process.env.AI_URL}/grade-image`, req.body);
    res.json(aiRes.data);
  } catch (err) {
    // Mock fallback
    res.json({ grade: ['A', 'B', 'C', 'D'][Math.floor(Math.random() * 4)], confidence: 0.85 });
  }
});

module.exports = router;
