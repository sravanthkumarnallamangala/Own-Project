const mongoose = require('mongoose');

const updateSchema = new mongoose.Schema({
  text: { type: String, required: true },
  date: { type: Date, default: Date.now },
  updatedBy: { type: String, default: 'System' }
});

const complaintSchema = new mongoose.Schema({
  trackingId: {
    type: String,
    unique: true,
    required: true,
    uppercase: true
  },
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true },
  email: { type: String, trim: true, lowercase: true },
  category: {
    type: String,
    required: true,
    enum: ['Road Damage', 'Water Leak', 'Garbage', 'Street Light', 'Other']
  },
  location: { type: String, required: true },
  wardNumber: { type: String },
  description: { type: String, required: true },
  department: { type: String, required: true },
  status: {
    type: String,
    enum: ['Pending', 'Processing', 'Resolved', 'Rejected'],
    default: 'Pending'
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium'
  },
  blockchainHash: { type: String },
  blockchainIndex: { type: Number },
  updates: [updateSchema],
  resolvedAt: { type: Date },
  imageUrl: { type: String }
}, { timestamps: true });

// Auto-set resolvedAt
complaintSchema.pre('save', function(next) {
  if (this.isModified('status') && this.status === 'Resolved') {
    this.resolvedAt = new Date();
  }
  next();
});

module.exports = mongoose.model('Complaint', complaintSchema);
