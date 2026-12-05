// backend/src/routes/ideas.js
import { Router } from 'express';
import { db } from '../config/firebase.js';
import { verifyToken } from '../middleware/auth.js';

const router = Router();
const APP_ID = process.env.APP_ID || "sk-01-957c6-app";

const ideasCol = () =>
  db.collection("artifacts").doc(APP_ID).collection("public").doc("data").collection("ideas");

/**
 * GET /api/ideas
 */
router.get('/', async (req, res) => {
  try {
    const snapshot = await ideasCol().orderBy('createdAt', 'desc').limit(50).get();
    const ideas = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, data: ideas });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch ideas." });
  }
});

/**
 * POST /api/ideas
 */
router.post('/', verifyToken, async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!title) return res.status(400).json({ error: 'Title is required.' });

    const payload = {
      title: title.trim(),
      description: (description || "").trim(),
      authorUid: req.user.uid,
      authorEmail: req.user.email || 'anonymous',
      status: 'open',
      createdAt: new Date().toISOString(),
    };

    const docRef = await ideasCol().add(payload);
    res.status(201).json({ success: true, data: { id: docRef.id, ...payload } });
  } catch (err) {
    res.status(500).json({ error: "Failed to create idea." });
  }
});

export default router;