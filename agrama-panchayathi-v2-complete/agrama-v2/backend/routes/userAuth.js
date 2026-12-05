const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { sendOTP } = require('../utils/otp');
const { signToken, protectUser } = require('../middleware/auth');
const blockchain = require('../blockchain/chain');

// POST /api/auth/user/register - Step 1: Register & send OTP
router.post('/register', async (req, res) => {
  try {
    const { name, phone, villageName, houseNumber, panchayathArea } = req.body;
    if (!name || !phone || !villageName || !houseNumber)
      return res.status(400).json({ success: false, message: 'All fields required.' });

    let user = await User.findOne({ phone });
    if (user && user.isVerified)
      return res.status(400).json({ success: false, message: 'Phone already registered. Please login.' });

    if (!user) {
      user = new User({ name, phone, villageName, houseNumber, panchayathArea: panchayathArea || villageName });
    } else {
      user.name = name; user.villageName = villageName;
      user.houseNumber = houseNumber;
    }

    const otp = user.generateOTP();
    await user.save();
    const result = await sendOTP(phone, otp);

    res.json({
      success: true,
      message: 'OTP sent to your phone.',
      userId: user._id,
      ...(result.method === 'console' ? { devOtp: otp } : {}) // Only in dev
    });
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ success: false, message: 'Phone already registered.' });
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/user/verify-otp - Step 2: Verify OTP
router.post('/verify-otp', async (req, res) => {
  try {
    const { userId, otp } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    if (!user.verifyOTP(otp))
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP.' });

    user.isVerified = true;
    user.otp = undefined; user.otpExpiry = undefined;

    // Add to blockchain
    const block = blockchain.addBlock({
      action: 'USER_REGISTERED', userId: user._id.toString(),
      name: user.name, villageName: user.villageName, phone: user.phone,
      timestamp: new Date().toISOString()
    });
    user.blockchainHash = block.hash;
    user.lastLogin = new Date();
    await user.save();

    const token = signToken(user._id, 'user');
    res.json({
      success: true, token,
      user: { id: user._id, name: user.name, phone: user.phone, villageName: user.villageName, houseNumber: user.houseNumber, isVolunteer: user.isVolunteer }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/user/resend-otp
router.post('/resend-otp', async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    const otp = user.generateOTP();
    await user.save();
    const result = await sendOTP(user.phone, otp);
    res.json({ success: true, message: 'OTP resent.', ...(result.devOtp ? { devOtp: otp } : {}) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/user/login
router.post('/login', async (req, res) => {
  try {
    const { name, houseNumber } = req.body;
    if (!name || !houseNumber)
      return res.status(400).json({ success: false, message: 'Name and House Number required.' });

    const user = await User.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
    if (!user || !user.isVerified)
      return res.status(401).json({ success: false, message: 'User not found or not verified.' });
    if (user.isBlocked)
      return res.status(403).json({ success: false, message: 'Account blocked. Contact admin.' });
    if (!user.comparePassword(houseNumber))
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });

    user.lastLogin = new Date();
    await user.save();
    const token = signToken(user._id, 'user');
    res.json({
      success: true, token,
      user: { id: user._id, name: user.name, phone: user.phone, villageName: user.villageName, houseNumber: user.houseNumber, isVolunteer: user.isVolunteer, stats: user.stats }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/auth/user/me
router.get('/me', protectUser, (req, res) => {
  res.json({ success: true, user: req.user });
});

module.exports = router;
