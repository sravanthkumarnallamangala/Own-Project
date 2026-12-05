const mongoose = require('mongoose');

const ideaSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  problem: { type: String, required: true },
  description: { type: String, required: true },
  deadline: { type: Date, required: true },
  type: { type: String, required: true, enum: ['Software', 'Hardware', 'Hybrid'] },
  status: { type: String, required: true, enum: ['Drafting', 'Researching', 'Reviewing'] },
  youtube: String,
  insta: String,
  google: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Idea', ideaSchema);

