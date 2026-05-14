const mongoose = require('mongoose');

const batchSchema = new mongoose.Schema({
  qrId: { type: String, unique: true, required: true },
  productId: { type: String, unique: true, reqired: true },
  farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  productName: String,
  quantity: Number,
  rate: Number,
  imageUrl: String,
  grade: String,
  blocks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Block' }],
  status: { type: String, enum: ['Created', 'Graded', 'Verified', 'InTransit', 'Delivered', 'Paid', 'COD'], default: 'Created' },
  currentLocation: String,
  otp: String, // For delivery
  consumer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },  distributor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },  paymentMethod: String
}, { timestamps: true });


module.exports = mongoose.model('Batch', batchSchema);
