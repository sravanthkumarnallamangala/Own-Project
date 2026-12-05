// src/routes/tasks.js
import { Router } from 'express';
import Task from '../models/Task.js';
import { sanitize } from '../utils/sanitize.js';

const router = Router();

/**
 * GET /api/tasks
 * Returns only tasks belonging to the authenticated user.
 */
router.get('/', async (req, res, next) => {
  try {
    const tasks = await Task.find({ userId: req.user.uid })
      .sort({ createdAt: -1 })
      .lean();
    res.json(tasks.map(t => ({ ...t, id: t._id })));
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
      userId:       req.user.uid,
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
    const task = await Task.findOne({ _id: req.params.id, userId: req.user.uid });

    if (!task) return res.status(404).json({ error: 'Task not found.' });

    const updates = { ...req.body };
    delete updates.userId; // Security: don't allow changing owner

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
    const result = await Task.deleteOne({ _id: req.params.id, userId: req.user.uid });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Task not found.' });
    }
    res.json({ message: 'Task deleted.' });
  } catch (err) {
    next(err);
  }
});

export default router;
