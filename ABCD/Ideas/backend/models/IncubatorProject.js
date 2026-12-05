const mongoose = require('mongoose');

const incubatorSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  pptName: String,
  docName: String,
  srcName: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('IncubatorProject', incubatorSchema);

