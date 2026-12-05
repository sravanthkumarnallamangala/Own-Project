const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const villageSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  wardNumber: { type: String, required: true },
  role: { type: String, enum: ['village-head', 'staff'], default: 'village-head' },
  department: { type: String }
}, { timestamps: true });

villageSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

villageSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Village', villageSchema);
