const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Village = require('../models/Village');

const signToken = (id) => jwt.sign({ id, type: 'village' }, process.env.JWT_SECRET || 'agrama_secret_2024', { expiresIn: '7d' });

// POST /api/village/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ success: false, message: 'Provide username and password.' });

  const village = await Village.findOne({ username });
  if (!village || !(await village.comparePassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid credentials.' });
  }

  res.json({ success: true, token: signToken(village._id), village: { username: village.username, role: village.role, wardNumber: village.wardNumber } });
});

// POST /api/village/register
router.post('/register', async (req, res) => {
  try {
    const { username, password, wardNumber, role, department } = req.body;
    const village = await Village.create({ username, password, wardNumber, role, department });
    res.status(201).json({ success: true, message: 'Village head created.', username: village.username });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ success: false, message: 'Username already exists.' });
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
