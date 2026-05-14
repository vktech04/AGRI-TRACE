const express = require('express');
const Batch = require('../models/Batch');
const Block = require('../models/Block');
const auth = require('../middleware/auth');
const QRCode = require('qrcode');
const { computeHash } = require('../utils/hash');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../client/public/assets/images/uploads');
    fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => cb(null, Date.now() + '-' + Math.random().toString(36).substr(2, 9) + path.extname(file.originalname))
});
const upload = multer({ storage });

const router = express.Router();

// @route GET /api/batches (role-based visibility)
router.get('/', auth, async (req, res) => {
  let query = {};
  if (req.user.role === 'Consumer') {
    query = { $or: [{ status: 'Graded' }, { status: 'Delivered' }, { status: 'Paid' }, { status: 'COD' }] };
  }
  const batches = await Batch.find(query).populate('blocks');
  res.json(batches);
});

// @route POST /api/batches (Farmer create)
router.post('/', auth, upload.single('image'), async (req, res) => {
  if (req.user.role !== 'Farmer') return res.status(403).json({ msg: 'Access denied' });
  const { productId, productName, quantity, rate } = req.body;
  const imageFile = req.file;
  if (!productId) return res.status(400).json({ msg: 'Product ID required' });
  try {
    const grade = ['A', 'B', 'C', 'D'][Math.floor(Math.random() * 4)];

    const existing = await Batch.findOne({ productId });
    if (existing) {
      return res.status(400).json({ msg: 'Product already exists! Cannot create duplicate.' });
    }

    const qrId = `batch_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const qrSvg = await QRCode.toDataURL(qrId);

    let imageUrl;
    if (imageFile) {
      imageUrl = `/assets/images/uploads/${imageFile.filename}`;
    } else {
      const productMap = {
        'apple': 'apple.jpg',
        'orange': 'orange.jpg',
        'oranges': 'orange.jpg',
        'strawberry': 'strawberry.jpg',
        'spinach': 'spinach.jpg',
        'beetroot': 'beetroot.webp',
        'wheat': 'dashboard/wheat.avif',
        'grapes': 'grapes.jpg'
      };
      const lowerName = productName.toLowerCase();
      const imgKey = Object.keys(productMap).find(key => lowerName.includes(key));
      imageUrl = imgKey ? `/assets/images/${productMap[imgKey]}` : '/assets/fake_product.jpg';
    }

    const genesisData = { action: 'Created', farmer: req.user.id, grade, imageUrl, productId };
    const prevHash = '0';
    const dataHash = computeHash(prevHash, genesisData);
    const block = new Block({ prevHash, dataHash, data: genesisData });
    await block.save();

    const batch = new Batch({ qrId, productId, farmer: req.user.id, productName, quantity, rate, imageUrl, grade, status: 'Created', blocks: [block._id] });
    await batch.save();

    res.json({ batch, qrSvg, genesisBlock: block });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Grade batch - Distributor
router.post('/:qrId/grade', auth, async (req, res) => {
  if (req.user.role !== 'Distributor') return res.status(403).json({ msg: 'Access denied' });
  const { grade, consumerEmail } = req.body;
  const batch = await Batch.findOne({ qrId: req.params.qrId }).populate('farmer consumer distributor blocks');
  if (!batch) return res.status(404).json({ msg: 'Batch not found' });

  if (!batch.blocks || batch.blocks.length === 0) {
    return res.status(400).json({ msg: 'Batch has no blocks' });
  }
  const prevHash = batch.blocks[batch.blocks.length - 1].dataHash;
  const data = { action: 'Graded', distributor: req.user.id, grade };
  const dataHash = computeHash(prevHash, data);
  const block = new Block({ prevHash, dataHash, data });
  await block.save();

  batch.grade = grade;
  batch.status = 'Graded';
  batch.distributor = req.user.id;
  if (consumerEmail) batch.consumer = consumerEmail;
  batch.blocks.push(block._id);
  await batch.save();

  // Send notifications to all three
  const { sendOrderReceivedEmail } = require('../utils/email');
  const farmerEmail = batch.farmer ? batch.farmer.email : 'unknown@agritrace.com';
  const distributorEmail = req.user.email;
  const emails = [farmerEmail, distributorEmail, consumerEmail || 'test@example.com'];
  try {
    await sendOrderReceivedEmail(emails, batch);
  } catch (emailErr) {
    console.error('Email error:', emailErr);
  }

  res.json({ msg: 'Batch graded successfully!', batch });
});

// Update location
router.post('/:qrId/location', auth, async (req, res) => {
  if (req.user.role !== 'Distributor') return res.status(403).json({ msg: 'Access denied' });
  const { location } = req.body;
  const batch = await Batch.findOne({ qrId: req.params.qrId }).populate('blocks');
  if (!batch) return res.status(404).json({ msg: 'Batch not found' });

  const prevHash = batch.blocks[batch.blocks.length - 1].dataHash;
  const data = { action: 'LocationUpdate', distributor: req.user.id, location };
  const dataHash = computeHash(prevHash, data);
  const block = new Block({ prevHash, dataHash, data });
  await block.save();

  batch.currentLocation = location;
  batch.blocks = batch.blocks || [];
  batch.blocks.push(block._id);
  await batch.save();

  res.json(batch);
});

// Mark delivered
router.post('/:qrId/status', auth, async (req, res) => {
  if (req.user.role !== 'Distributor') return res.status(403).json({ msg: 'Access denied' });
  const { status } = req.body;
  const batch = await Batch.findOne({ qrId: req.params.qrId }).populate('blocks farmer');
  if (!batch) return res.status(404).json({ msg: 'Batch not found' });

  const prevHash = batch.blocks[batch.blocks.length - 1].dataHash;
  const data = { action: 'StatusUpdate', distributor: req.user.id, status };
  const dataHash = computeHash(prevHash, data);
  const block = new Block({ prevHash, dataHash, data });
  await block.save();

  batch.status = status;
  batch.blocks = batch.blocks || [];
  batch.blocks.push(block._id);
  await batch.save();

  // If delivered, notify all three
  if (status === 'Delivered') {
    const { sendDeliveryNotification } = require('../utils/email');
    const farmerEmail = batch.farmer ? batch.farmer.email : 'unknown@agritrace.com';
    const distributorEmail = req.user.email;
    const consumerEmail = batch.consumer || 'test@example.com';
    const emails = [farmerEmail, distributorEmail, consumerEmail];
    try {
      await sendDeliveryNotification(emails, batch);
    } catch (emailErr) {
      console.error('Email error:', emailErr);
    }
  }

  res.json({ msg: 'Status updated!', batch });
});

module.exports = router;
