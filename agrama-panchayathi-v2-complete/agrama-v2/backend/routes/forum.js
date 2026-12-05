const express = require('express');
const router = express.Router();
const { ForumPost } = require('../models/Extra');
const { protectUser } = require('../middleware/auth');

router.get('/', protectUser, async (req, res) => {
  try {
    const posts = await ForumPost.find({ villageName: req.user.villageName }).sort({ isPinned: -1, createdAt: -1 }).limit(30);
    res.json({ success: true, posts });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/', protectUser, async (req, res) => {
  try {
    const { title, content, category } = req.body;
    const post = await ForumPost.create({ title, content, category: category || 'General', authorId: req.user._id, authorName: req.user.name, villageName: req.user.villageName });
    res.status(201).json({ success: true, post });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/:id/reply', protectUser, async (req, res) => {
  try {
    const post = await ForumPost.findByIdAndUpdate(req.params.id, { $push: { replies: { content: req.body.content, authorName: req.user.name, authorId: req.user._id } } }, { new: true });
    res.json({ success: true, post });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/:id/like', protectUser, async (req, res) => {
  try {
    await ForumPost.findByIdAndUpdate(req.params.id, { $inc: { likes: 1 } });
    res.json({ success: true });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
