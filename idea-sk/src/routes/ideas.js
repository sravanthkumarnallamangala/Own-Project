// src/routes/ideas.js
import { Router } from 'express';
import { Idea } from '../../backend/src/config/Idea.js';
import { verifyToken } from '../middleware/auth.js';
import { sanitize } from '../utils/sanitize.js';

const router = Router();

/**
 * GET /api/ideas
 * List all ideas (public collection).
 */
router.get('/', async (req, res, next) => {
  try {
    const ideas = await Idea.find()
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(ideas);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/ideas
 * Create a new idea. Sanitizes input before writing.
 */
router.post('/', verifyToken, async (req, res, next) => {
  try {
    const { title, description, tags = [] } = req.body;

    if (!title || typeof title !== 'string') {
      return res.status(400).json({ error: 'title is required and must be a string.' });
    }

    const idea = new Idea({
      title:       sanitize(title).slice(0, 120),
      description: sanitize(description || '').slice(0, 1000),
      tags:        tags.filter(t => typeof t === 'string').map(t => sanitize(t)).slice(0, 10),
      authorUid:   req.user.uid,
      authorEmail: req.user.email || 'anonymous',
      status:      'open',
    });

    await idea.save();
    res.status(201).json(idea);
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/ideas/:id
 * Update an idea. Only the author can update their own idea.
 */
router.patch('/:id', verifyToken, async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.id);

    if (!idea) return res.status(404).json({ error: 'Idea not found.' });
    if (idea.authorUid !== req.user.uid) {
      return res.status(403).json({ error: 'You can only edit your own ideas.' });
    }

    const { title, description, tags, status } = req.body;
    const updates = {};

    if (title)       updates.title       = sanitize(title).slice(0, 120);
    if (description) updates.description = sanitize(description).slice(0, 1000);
    if (tags)        updates.tags        = tags.map(t => sanitize(t)).slice(0, 10);
    if (status)      updates.status      = status;

    Object.assign(idea, updates);
    await idea.save();
    res.json(idea);
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/ideas/:id
 * Delete an idea. Only the author can delete.
 */
router.delete('/:id', verifyToken, async (req, res, next) => {
  try {
    const idea = await Idea.findById(req.params.id);

    if (!idea) return res.status(404).json({ error: 'Idea not found.' });
    if (idea.authorUid !== req.user.uid) {
      return res.status(403).json({ error: 'You can only delete your own ideas.' });
    }

    await idea.deleteOne();
    res.json({ message: 'Idea deleted.' });
  } catch (err) {
    next(err);
  }
});

export default router;
