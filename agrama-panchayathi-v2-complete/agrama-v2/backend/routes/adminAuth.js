const express = require('express');
const router = express.Router();
const Admin = require('../models/Admin');
const { signToken, protectAdmin } = require('../middleware/auth');
const blockchain = require('../blockchain/chain');

// POST /api/auth/admin/register
router.post('/register', async (req, res) => {
  try {
    const { name, governmentId, panchayathNumber, villageName, panchayathArea, role } = req.body;
    if (!name || !governmentId || !panchayathNumber || !villageName || !panchayathArea)
      return res.status(400).json({ success: false, message: 'All fields required.' });

    const exists = await Admin.findOne({ governmentId: governmentId.toUpperCase() });
    if (exists) return res.status(400).json({ success: false, message: 'Government ID already registered.' });

    const count = await Admin.countDocuments();
    const adminRole = count === 0 ? 'superadmin' : (role || 'admin');

    const admin = await Admin.create({ name, governmentId: governmentId.toUpperCase(), panchayathNumber, villageName, panchayathArea, role: adminRole });
    const block = blockchain.addBlock({ action: 'ADMIN_REGISTERED', adminId: admin._id.toString(), governmentId: admin.governmentId, villageName, timestamp: new Date().toISOString() });
    admin.blockchainHash = block.hash;
    await admin.save();

    res.status(201).json({ success: true, message: 'Admin registered successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/admin/login
router.post('/login', async (req, res) => {
  try {
    const { governmentId, panchayathNumber } = req.body;
    if (!governmentId || !panchayathNumber)
      return res.status(400).json({ success: false, message: 'Government ID and Panchayath Number required.' });

    const admin = await Admin.findOne({ governmentId: governmentId.toUpperCase() });
    if (!admin || !admin.isActive)
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    if (!admin.comparePassword(panchayathNumber))
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });

    admin.lastLogin = new Date();
    await admin.save();
    const token = signToken(admin._id, 'admin');
    res.json({
      success: true, token,
      admin: { id: admin._id, name: admin.name, governmentId: admin.governmentId, villageName: admin.villageName, panchayathArea: admin.panchayathArea, role: admin.role, permissions: admin.permissions }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/auth/admin/me
router.get('/me', protectAdmin, (req, res) => res.json({ success: true, admin: req.admin }));

module.exports = router;
