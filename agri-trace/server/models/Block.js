const mongoose = require('mongoose');

const blockSchema = new mongoose.Schema({
  prevHash: String,
  dataHash: String,
  timestamp: { type: Date, default: Date.now },
  data: mongoose.Schema.Types.Mixed, // {userId, action, location, etc}
  batchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch' }
});

module.exports = mongoose.model('Block', blockSchema);
