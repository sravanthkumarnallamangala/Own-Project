// src/routes/tasks.js
import { Router } from 'express';
import { Task } from '../../backend/src/config/Task.js';
import { verifyToken } from '../middleware/auth.js';
import { sanitize } from '../utils/sanitize.js';

const router = Router();

// All task routes require authentication to access req.user.uid
router.use(verifyToken);

/**
 * GET /api/tasks
 * Returns only tasks belonging to the authenticated user.
 */
router.get('/', async (req, res, next) => {
  try {
    const tasks = await Task.find({ ownerUid: req.user.uid })
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/tasks
 * Create a task for the authenticated user.
 */
router.post('/', async (req, res, next) => {
  try {
    const { title, dueDate = null, priority = 'medium', linkedIdeaId = null } = req.body;

    if (!title) return res.status(400).json({ error: 'title is required.' });

    const task = new Task({
      ownerUid:     req.user.uid,
      title:        sanitize(title).slice(0, 200),
      dueDate,
      priority:     ['low','medium','high'].includes(priority) ? priority : 'medium',
      linkedIdeaId,
      done:         false,
    });

    await task.save();
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/tasks/:id
 * Toggle done or update a task field.
 */
router.patch('/:id', async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, ownerUid: req.user.uid });

    if (!task) return res.status(404).json({ error: 'Task not found.' });

    const updates = { ...req.body };
    delete updates.ownerUid; // Security guard

    Object.assign(task, updates);
    await task.save();
    res.json(task);
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/tasks/:id
 */
router.delete('/:id', async (req, res, next) => {
  try {
    await Task.deleteOne({ _id: req.params.id, ownerUid: req.user.uid });
    res.json({ message: 'Task deleted.' });
  } catch (err) {
    next(err);
  }
});

export default router;
