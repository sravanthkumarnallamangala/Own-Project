const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Admin = require('../models/Admin');

const JWT_SECRET = process.env.JWT_SECRET || 'agrama_secret';

const protectUser = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, message: 'Not authorized' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).select('-otp -otpExpiry');
    if (!user || !user.isVerified || user.isBlocked)
      return res.status(401).json({ success: false, message: 'Access denied' });
    req.user = user;
    next();
  } catch { res.status(401).json({ success: false, message: 'Token invalid' }); }
};

const protectAdmin = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, message: 'Not authorized' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const admin = await Admin.findById(decoded.id);
    if (!admin || !admin.isActive)
      return res.status(401).json({ success: false, message: 'Admin access denied' });
    req.admin = admin;
    next();
  } catch { res.status(401).json({ success: false, message: 'Token invalid' }); }
};

const signToken = (id, role = 'user') =>
  jwt.sign({ id, role }, JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

module.exports = { protectUser, protectAdmin, signToken };
