const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { Alert, Volunteer, Resource, ForumPost, Feedback } = require('../models/Extra');
const { protectAdmin } = require('../middleware/auth');

// ── Users ──
router.get('/users', protectAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20, search, isBlocked } = req.query;
    const filter = { villageName: req.admin.villageName, isVerified: true };
    if (isBlocked !== undefined) filter.isBlocked = isBlocked === 'true';
    if (search) filter.$or = [{ name: { $regex: search, $options: 'i' } }, { phone: { $regex: search } }];
    const users = await User.find(filter).select('-otp -otpExpiry -blockchainHash').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit));
    const total = await User.countDocuments(filter);
    res.json({ success: true, users, total });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.patch('/users/:id/block', protectAdmin, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isBlocked: req.body.block }, { new: true });
    res.json({ success: true, message: `User ${req.body.block ? 'blocked' : 'unblocked'}.` });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// ── Volunteers ──
router.get('/volunteers', protectAdmin, async (req, res) => {
  try {
    const vols = await Volunteer.find({ villageName: req.admin.villageName }).populate('userId', 'name phone');
    res.json({ success: true, volunteers: vols });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// ── Alerts ──
router.get('/alerts', protectAdmin, async (req, res) => {
  try {
    const alerts = await Alert.find({ targetVillage: req.admin.villageName }).sort({ createdAt: -1 });
    res.json({ success: true, alerts });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/alerts', protectAdmin, async (req, res) => {
  try {
    const { title, message, type, expiresAt } = req.body;
    const alert = await Alert.create({ title, message, type: type || 'info', targetVillage: req.admin.villageName, postedBy: req.admin.name, adminId: req.admin._id, expiresAt });
    res.status(201).json({ success: true, alert });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.delete('/alerts/:id', protectAdmin, async (req, res) => {
  try {
    await Alert.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'Alert deactivated.' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// ── Resources ──
router.get('/resources', protectAdmin, async (req, res) => {
  try {
    const resources = await Resource.find({ villageName: req.admin.villageName, isActive: true });
    res.json({ success: true, resources });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/resources', protectAdmin, async (req, res) => {
  try {
    const resource = await Resource.create({ ...req.body, villageName: req.admin.villageName, addedBy: req.admin.name });
    res.status(201).json({ success: true, resource });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/resources/:id', protectAdmin, async (req, res) => {
  try {
    const resource = await Resource.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, resource });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.delete('/resources/:id', protectAdmin, async (req, res) => {
  try {
    await Resource.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'Resource removed.' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// User-facing: public alerts & resources
router.get('/public/alerts/:village', async (req, res) => {
  try {
    const alerts = await Alert.find({ targetVillage: req.params.village, isActive: true }).sort({ createdAt: -1 }).limit(10);
    res.json({ success: true, alerts });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/public/resources/:village', async (req, res) => {
  try {
    const resources = await Resource.find({ villageName: req.params.village, isActive: true });
    res.json({ success: true, resources });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// ── Volunteer Registration (User) ──
router.post('/volunteer/register', async (req, res) => {
  try {
    const { userId, name, phone, villageName, skills } = req.body;
    const existing = await Volunteer.findOne({ userId });
    if (existing) return res.status(400).json({ success: false, message: 'Already registered as volunteer.' });
    const vol = await Volunteer.create({ userId, name, phone, villageName, skills: skills || [] });
    await User.findByIdAndUpdate(userId, { isVolunteer: true, volunteerSkills: skills || [] });
    res.status(201).json({ success: true, volunteer: vol });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
