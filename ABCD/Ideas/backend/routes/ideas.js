const express = require('express');
const auth = require('../middleware/auth');
const Idea = require('../models/Idea');
const router = express.Router();

// GET all ideas (user's only)
router.get('/', auth, async (req, res) => {
  try {
    const ideas = await Idea.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(ideas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST new idea
router.post('/', auth, async (req, res) => {
  try {
    const idea = new Idea({ ...req.body, userId: req.user._id });
    await idea.save();
    res.status(201).json(idea);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE idea
router.delete('/:id', auth, async (req, res) => {
  try {
    const idea = await Idea.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!idea) return res.status(404).json({ error: 'Idea not found' });
    res.json({ message: 'Idea deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

