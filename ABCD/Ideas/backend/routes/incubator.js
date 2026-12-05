const express = require('express');
const auth = require('../middleware/auth');
const IncubatorProject = require('../models/IncubatorProject');
const router = express.Router();

// GET all incubator projects
router.get('/', auth, async (req, res) => {
  try {
    const projects = await IncubatorProject.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST new incubator project
router.post('/', auth, async (req, res) => {
  try {
    const project = new IncubatorProject({ ...req.body, userId: req.user._id });
    await project.save();
    res.status(201).json(project);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE project
router.delete('/:id', auth, async (req, res) => {
  try {
    const project = await IncubatorProject.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json({ message: 'Project deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

