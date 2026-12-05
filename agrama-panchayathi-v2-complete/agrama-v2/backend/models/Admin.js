const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  governmentId: { type: String, required: true, unique: true, uppercase: true },
  panchayathNumber: { type: String, required: true },
  villageName: { type: String, required: true },
  panchayathArea: { type: String, required: true },
  role: { type: String, enum: ['superadmin', 'admin', 'officer'], default: 'admin' },
  isActive: { type: Boolean, default: true },
  blockchainHash: { type: String },
  lastLogin: { type: Date },
  permissions: {
    manageUsers: { type: Boolean, default: true },
    manageIssues: { type: Boolean, default: true },
    exportReports: { type: Boolean, default: true },
    manageVolunteers: { type: Boolean, default: true },
    postAlerts: { type: Boolean, default: true }
  }
}, { timestamps: true });

adminSchema.methods.comparePassword = function(panchayathNo) {
  return this.panchayathNumber === panchayathNo;
};

module.exports = mongoose.model('Admin', adminSchema);
