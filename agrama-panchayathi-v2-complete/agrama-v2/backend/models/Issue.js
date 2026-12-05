const mongoose = require('mongoose');

const updateSchema = new mongoose.Schema({
  text: String,
  status: String,
  updatedBy: String,
  updatedByRole: { type: String, enum: ['user', 'admin', 'volunteer', 'system'] },
  date: { type: Date, default: Date.now }
});

const issueSchema = new mongoose.Schema({
  trackingId: { type: String, unique: true, required: true, uppercase: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName: String,
  userPhone: String,
  villageName: String,
  houseNumber: String,
  panchayathArea: String,

  category: {
    type: String,
    required: true,
    enum: ['Water', 'Electricity', 'Roads', 'Health', 'Agriculture', 'Sanitation', 'Education', 'Other']
  },
  title: { type: String, required: true },
  description: { type: String, required: true },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },

  status: {
    type: String,
    enum: ['Pending', 'Acknowledged', 'In Progress', 'Resolved', 'Rejected', 'Closed'],
    default: 'Pending'
  },

  photos: [{
    url: String,
    publicId: String,
    takenAt: { type: Date, default: Date.now }
  }],

  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
    address: String,
    landmark: String
  },

  assignedTo: {
    volunteerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Volunteer' },
    volunteerName: String,
    assignedAt: Date
  },

  blockchainHash: String,
  blockchainIndex: Number,
  updates: [updateSchema],
  resolvedAt: Date,
  department: String,
  adminNotes: String,
  isPublic: { type: Boolean, default: false }
}, { timestamps: true });

issueSchema.index({ location: '2dsphere' });
issueSchema.index({ userId: 1, createdAt: -1 });
issueSchema.index({ villageName: 1, status: 1 });

module.exports = mongoose.model('Issue', issueSchema);
