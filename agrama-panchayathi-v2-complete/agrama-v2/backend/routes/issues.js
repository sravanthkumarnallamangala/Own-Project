const express = require('express');
const router = express.Router();
const Issue = require('../models/Issue');
const User = require('../models/User');
const { protectUser, protectAdmin } = require('../middleware/auth');
const blockchain = require('../blockchain/chain');
const { upload } = require('../config/cloudinary');

const genTrackingId = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  return 'AGP-' + Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
};

const DEPT_MAP = {
  Water: 'Water Authority', Electricity: 'Electricity Board',
  Roads: 'PWD (Roads)', Health: 'Health Department',
  Agriculture: 'Agriculture Department', Sanitation: 'Health & Sanitation',
  Education: 'Education Department', Other: 'Panchayath Office'
};

// POST /api/issues - Submit issue (user)
router.post('/', protectUser, upload.array('photos', 5), async (req, res) => {
  try {
    const { category, title, description, priority, latitude, longitude, address, landmark } = req.body;
    if (!category || !title || !description)
      return res.status(400).json({ success: false, message: 'Category, title, description required.' });

    let trackingId;
    let unique = false;
    while (!unique) {
      trackingId = genTrackingId();
      if (!await Issue.findOne({ trackingId })) unique = true;
    }

    const photos = req.files?.map(f => ({ url: f.path, publicId: f.filename })) || [];
    const block = blockchain.addBlock({
      action: 'ISSUE_SUBMITTED', trackingId, userId: req.user._id.toString(),
      category, villageName: req.user.villageName, timestamp: new Date().toISOString()
    });

    const issue = await Issue.create({
      trackingId, userId: req.user._id,
      userName: req.user.name, userPhone: req.user.phone,
      villageName: req.user.villageName, houseNumber: req.user.houseNumber,
      panchayathArea: req.user.panchayathArea,
      category, title, description,
      priority: priority || 'Medium',
      department: DEPT_MAP[category] || 'Panchayath Office',
      photos,
      location: {
        type: 'Point',
        coordinates: [parseFloat(longitude) || 0, parseFloat(latitude) || 0],
        address: address || '', landmark: landmark || ''
      },
      blockchainHash: block.hash, blockchainIndex: block.index,
      updates: [{ text: 'Issue submitted and recorded on blockchain.', status: 'Pending', updatedBy: 'System', updatedByRole: 'system' }]
    });

    // Update user stats
    await User.findByIdAndUpdate(req.user._id, { $inc: { 'stats.totalReported': 1, 'stats.totalPending': 1 } });

    res.status(201).json({
      success: true, trackingId: issue.trackingId,
      department: issue.department, blockchainHash: block.hash,
      message: 'Issue submitted and blockchain-secured.'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/issues/my - User: own issues only
router.get('/my', protectUser, async (req, res) => {
  try {
    const { status, category, page = 1, limit = 10 } = req.query;
    const filter = { userId: req.user._id };
    if (status) filter.status = status;
    if (category) filter.category = category;

    const issues = await Issue.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit)).select('-updates');
    const total = await Issue.countDocuments(filter);
    res.json({ success: true, issues, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/issues/track/:id - Public track (own only with user token)
router.get('/track/:id', protectUser, async (req, res) => {
  try {
    const issue = await Issue.findOne({ trackingId: req.params.id.toUpperCase(), userId: req.user._id });
    if (!issue) return res.status(404).json({ success: false, message: 'Issue not found or not yours.' });
    const blockRecord = blockchain.findByKey('trackingId', issue.trackingId);
    res.json({ success: true, issue, blockchainVerified: !!blockRecord });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/issues/map - Public geo data for map (anonymous, filtered)
router.get('/map', protectUser, async (req, res) => {
  try {
    const { villageName } = req.user;
    const issues = await Issue.find({ villageName, status: { $ne: 'Rejected' } })
      .select('trackingId category status location title priority createdAt').limit(200);
    res.json({ success: true, issues });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── ADMIN ROUTES ───────────────────────────────────────────────

// GET /api/issues/admin/all - Admin: all village issues
router.get('/admin/all', protectAdmin, async (req, res) => {
  try {
    const { status, category, page = 1, limit = 20, search } = req.query;
    const filter = { villageName: req.admin.villageName };
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (search) filter.$or = [
      { trackingId: { $regex: search, $options: 'i' } },
      { title: { $regex: search, $options: 'i' } },
      { userName: { $regex: search, $options: 'i' } }
    ];

    const issues = await Issue.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit));
    const total = await Issue.countDocuments(filter);
    res.json({ success: true, issues, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/issues/admin/:id/status - Admin: update status
router.patch('/admin/:id/status', protectAdmin, async (req, res) => {
  try {
    const { status, note, adminNotes } = req.body;
    const issue = await Issue.findOne({ trackingId: req.params.id.toUpperCase(), villageName: req.admin.villageName });
    if (!issue) return res.status(404).json({ success: false, message: 'Issue not found.' });

    const prevStatus = issue.status;
    issue.status = status;
    if (adminNotes) issue.adminNotes = adminNotes;
    if (status === 'Resolved') issue.resolvedAt = new Date();
    issue.updates.unshift({ text: note || `Status updated to ${status}.`, status, updatedBy: req.admin.name, updatedByRole: 'admin' });

    // Blockchain record
    const block = blockchain.addBlock({ action: 'STATUS_UPDATE', trackingId: issue.trackingId, from: prevStatus, to: status, adminId: req.admin._id.toString(), timestamp: new Date().toISOString() });

    await issue.save();

    // Update user stats if resolved
    if (status === 'Resolved') {
      await User.findByIdAndUpdate(issue.userId, { $inc: { 'stats.totalResolved': 1, 'stats.totalPending': -1 } });
    }

    res.json({ success: true, message: 'Status updated.', blockchainHash: block.hash });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/issues/admin/stats - Dashboard analytics
router.get('/admin/stats', protectAdmin, async (req, res) => {
  try {
    const village = req.admin.villageName;
    const [total, pending, inProgress, resolved, byCategory, byStatus, recent] = await Promise.all([
      Issue.countDocuments({ villageName: village }),
      Issue.countDocuments({ villageName: village, status: 'Pending' }),
      Issue.countDocuments({ villageName: village, status: 'In Progress' }),
      Issue.countDocuments({ villageName: village, status: 'Resolved' }),
      Issue.aggregate([{ $match: { villageName: village } }, { $group: { _id: '$category', count: { $sum: 1 } } }]),
      Issue.aggregate([{ $match: { villageName: village } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
      Issue.find({ villageName: village }).sort({ createdAt: -1 }).limit(5).select('trackingId category status title createdAt userName')
    ]);

    // Last 7 days trend
    const trend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const start = new Date(d.setHours(0,0,0,0));
      const end = new Date(d.setHours(23,59,59,999));
      const count = await Issue.countDocuments({ villageName: village, createdAt: { $gte: start, $lte: end } });
      trend.push({ date: start.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }), count });
    }

    res.json({
      success: true,
      stats: { total, pending, inProgress, resolved },
      byCategory, byStatus, recent, trend,
      blockchain: blockchain.getStats()
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/issues/admin/blockchain
router.get('/admin/blockchain', protectAdmin, (req, res) => {
  res.json({ success: true, chain: blockchain.getChain(), ...blockchain.getStats() });
});

module.exports = router;
