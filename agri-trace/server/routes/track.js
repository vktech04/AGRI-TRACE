const express = require('express');
const Batch = require('../models/Batch');
const Block = require('../models/Block');
const auth = require('../middleware/auth');
const { computeHash } = require('../utils/hash');
const router = express.Router();

// @route POST /api/track/:qrId/update (auth, verify/update)
router.post('/:qrId/update', auth, async (req, res) => {
  const { qrId } = req.params;
  const { action, location } = req.body;
  try {
    const batch = await Batch.findOne({ qrId }).populate('blocks');
    if (!batch) return res.status(404).json({ msg: 'Batch not found' });

    // Last block hash
    const lastBlock = batch.blocks[batch.blocks.length - 1];
    const prevHash = lastBlock.dataHash;
    const data = { action, user: req.user.id, location, role: req.user.role };
    const dataHash = computeHash(prevHash, data);
    const block = new Block({ prevHash, dataHash, data, batchId: batch._id });
    await block.save();

    batch.blocks.push(block._id);
    batch.status = action === 'Delivered' ? 'Delivered' : batch.status;
    batch.currentLocation = location;
    await batch.save();

    res.json({ batch, newBlock: block });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// @route GET /api/track/:qrId (public history)
router.get('/:qrId', async (req, res) => {
  const { qrId } = req.params;
  const batch = await Batch.findOne({ qrId }).populate('blocks');
  if (!batch) return res.status(404).json({ msg: 'Not found' });
  res.json(batch);
});

module.exports = router;
