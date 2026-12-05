const express = require('express');
const auth = require('../middleware/auth');
const Deployment = require('../models/Deployment');
const router = express.Router();

// GET all deployments
router.get('/', auth, async (req, res) => {
  try {
    const deployments = await Deployment.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(deployments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST new deployment
router.post('/', auth, async (req, res) => {
  try {
    const deployment = new Deployment({ ...req.body, user: req.user._id });
    await deployment.save();
    res.status(201).json(deployment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE deployment
router.delete('/:id', auth, async (req, res) => {
  try {
    const deployment = await Deployment.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deployment) return res.status(404).json({ error: 'Deployment not found' });
    res.json({ message: 'Deployment deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
