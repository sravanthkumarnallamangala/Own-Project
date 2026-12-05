const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, unique: true },
  villageName: { type: String, required: true, trim: true },
  houseNumber: { type: String, required: true },
  panchayathArea: { type: String, default: '' },
  isVerified: { type: Boolean, default: false },
  isBlocked: { type: Boolean, default: false },
  isVolunteer: { type: Boolean, default: false },
  volunteerSkills: [String],
  otp: { type: String },
  otpExpiry: { type: Date },
  blockchainHash: { type: String },
  avatar: { type: String, default: '' },
  fcmToken: { type: String, default: '' },
  lastLogin: { type: Date },
  stats: {
    totalReported: { type: Number, default: 0 },
    totalResolved: { type: Number, default: 0 },
    totalPending: { type: Number, default: 0 }
  }
}, { timestamps: true });

userSchema.methods.comparePassword = function(houseNo) {
  return this.houseNumber === houseNo;
};

userSchema.methods.generateOTP = function() {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  this.otp = otp;
  this.otpExpiry = new Date(Date.now() + (parseInt(process.env.OTP_EXPIRY_MINUTES || 10)) * 60 * 1000);
  return otp;
};

userSchema.methods.verifyOTP = function(inputOtp) {
  return this.otp === inputOtp && this.otpExpiry > new Date();
};

module.exports = mongoose.model('User', userSchema);
