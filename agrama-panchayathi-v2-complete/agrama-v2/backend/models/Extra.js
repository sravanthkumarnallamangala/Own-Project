const mongoose = require('mongoose');

// Alert Model
const alertSchema = new mongoose.Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['emergency', 'info', 'warning', 'update'], default: 'info' },
  targetVillage: String,
  postedBy: String,
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  isActive: { type: Boolean, default: true },
  expiresAt: Date
}, { timestamps: true });

// Forum Post Model
const forumSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  category: { type: String, enum: ['General', 'Problem', 'Solution', 'Announcement'], default: 'General' },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  authorName: String,
  villageName: String,
  likes: { type: Number, default: 0 },
  replies: [{
    content: String,
    authorName: String,
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    date: { type: Date, default: Date.now }
  }],
  isPinned: { type: Boolean, default: false }
}, { timestamps: true });

// Volunteer Model
const volunteerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true },
  name: String,
  phone: String,
  villageName: String,
  skills: [String],
  availability: { type: String, enum: ['Available', 'Busy', 'Offline'], default: 'Available' },
  tasksCompleted: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  assignedIssues: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Issue' }]
}, { timestamps: true });

// Resource Model
const resourceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['Government', 'NGO', 'Healthcare', 'Education', 'Emergency'], default: 'Government' },
  description: String,
  contactPhone: String,
  contactEmail: String,
  website: String,
  address: String,
  villageName: String,
  isActive: { type: Boolean, default: true },
  addedBy: String
}, { timestamps: true });

// Feedback Model
const feedbackSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  issueId: { type: mongoose.Schema.Types.ObjectId, ref: 'Issue' },
  rating: { type: Number, min: 1, max: 5 },
  comment: String,
  category: { type: String, enum: ['Resolution', 'Service', 'App', 'General'], default: 'General' }
}, { timestamps: true });

module.exports = {
  Alert: mongoose.model('Alert', alertSchema),
  ForumPost: mongoose.model('ForumPost', forumSchema),
  Volunteer: mongoose.model('Volunteer', volunteerSchema),
  Resource: mongoose.model('Resource', resourceSchema),
  Feedback: mongoose.model('Feedback', feedbackSchema)
};
