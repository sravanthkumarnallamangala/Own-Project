const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const { protect } = require('../middleware/auth');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET || 'agrama_secret_2024', { expiresIn: '7d' });

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ success: false, message: 'Provide username and password.' });

  const admin = await Admin.findOne({ username });
  if (!admin || !(await admin.comparePassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid credentials.' });
  }

  res.json({ success: true, token: signToken(admin._id), admin: { username: admin.username, role: admin.role, department: admin.department } });
});

// POST /api/auth/register (first-time setup only)
router.post('/register', async (req, res) => {
  try {
    const count = await Admin.countDocuments();
    if (count >= 5) return res.status(403).json({ success: false, message: 'Max admins reached.' });
    const { username, password, role, department } = req.body;
    const admin = await Admin.create({ username, password, role, department });
    res.status(201).json({ success: true, message: 'Admin created.', username: admin.username });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ success: false, message: 'Username already exists.' });
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/auth/me
router.get('/me', protect, (req, res) => {
  res.json({ success: true, admin: req.admin });
});

module.exports = router;
