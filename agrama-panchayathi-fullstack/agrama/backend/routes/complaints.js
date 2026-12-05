const express = require('express');
const router = express.Router();
const Complaint = require('../models/Complaint');
const blockchain = require('../blockchain/chain');
const { protect } = require('../middleware/auth');

// Department routing logic
const getDepartment = (category) => {
  const map = {
    'Road Damage': 'PWD (Roads)',
    'Water Leak': 'Water Authority',
    'Garbage': 'Health & Sanitation',
    'Street Light': 'Electricity Board',
    'Other': 'Panchayath Office'
  };
  return map[category] || 'Panchayath Office';
};

const generateTrackingId = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let id = 'AGP-';
  for (let i = 0; i < 6; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
};

// POST /api/complaints - Submit new complaint
router.post('/', async (req, res) => {
  try {
    const { name, phone, email, category, location, wardNumber, description } = req.body;

    if (!name || !phone || !category || !location || !description) {
      return res.status(400).json({ success: false, message: 'All required fields must be filled.' });
    }

    const department = getDepartment(category);
    let trackingId;
    let isUnique = false;
    while (!isUnique) {
      trackingId = generateTrackingId();
      const existing = await Complaint.findOne({ trackingId });
      if (!existing) isUnique = true;
    }

    // Add to blockchain
    const blockData = { trackingId, category, department, location, name, timestamp: new Date().toISOString() };
    const block = blockchain.addBlock(blockData);

    const complaint = await Complaint.create({
      trackingId,
      name, phone, email,
      category, location, wardNumber, description,
      department,
      blockchainHash: block.hash,
      blockchainIndex: block.index,
      updates: [{ text: 'Complaint filed and recorded on blockchain.', updatedBy: 'System' }]
    });

    res.status(201).json({
      success: true,
      trackingId: complaint.trackingId,
      department: complaint.department,
      blockchainHash: block.hash,
      message: 'Complaint submitted and secured on blockchain.'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
});

// GET /api/complaints/track/:id - Public tracking
router.get('/track/:id', async (req, res) => {
  try {
    const complaint = await Complaint.findOne({ trackingId: req.params.id.toUpperCase() });
    if (!complaint) return res.status(404).json({ success: false, message: 'No complaint found with this ID.' });

    const blockRecord = blockchain.getBlockByTrackingId(complaint.trackingId);

    res.json({
      success: true,
      complaint: {
        trackingId: complaint.trackingId,
        category: complaint.category,
        department: complaint.department,
        location: complaint.location,
        status: complaint.status,
        priority: complaint.priority,
        description: complaint.description,
        updates: complaint.updates,
        createdAt: complaint.createdAt,
        resolvedAt: complaint.resolvedAt,
        blockchainVerified: !!blockRecord,
        blockchainHash: complaint.blockchainHash
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/complaints - Admin: Get all complaints
router.get('/', protect, async (req, res) => {
  try {
    const { status, category, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;

    const complaints = await Complaint.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Complaint.countDocuments(filter);

    res.json({ success: true, complaints, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// PATCH /api/complaints/:id/status - Admin: Update status
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const { status, note } = req.body;
    const complaint = await Complaint.findOne({ trackingId: req.params.id.toUpperCase() });
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found.' });

    complaint.status = status;
    complaint.updates.unshift({
      text: note || `Status updated to ${status}.`,
      updatedBy: req.admin.username
    });

    // Record status change on blockchain
    const block = blockchain.addBlock({
      action: 'STATUS_UPDATE',
      trackingId: complaint.trackingId,
      newStatus: status,
      updatedBy: req.admin.username,
      timestamp: new Date().toISOString()
    });

    await complaint.save();
    res.json({ success: true, message: 'Status updated.', blockchainHash: block.hash });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/complaints/stats - Admin: Dashboard stats
router.get('/admin/stats', protect, async (req, res) => {
  try {
    const [total, pending, processing, resolved, byCategoryRaw] = await Promise.all([
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: 'Pending' }),
      Complaint.countDocuments({ status: 'Processing' }),
      Complaint.countDocuments({ status: 'Resolved' }),
      Complaint.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }])
    ]);

    res.json({
      success: true,
      stats: { total, pending, processing, resolved },
      byCategory: byCategoryRaw,
      blockchainLength: blockchain.getChain().length,
      blockchainValid: blockchain.isChainValid()
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/complaints/blockchain - View blockchain
router.get('/admin/blockchain', protect, async (req, res) => {
  res.json({
    success: true,
    chain: blockchain.getChain(),
    isValid: blockchain.isChainValid(),
    length: blockchain.getChain().length
  });
});

module.exports = router;
