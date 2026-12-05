// src/routes/tasks.js
// Private tasks stored at: /artifacts/{appId}/users/{uid}/tasks

import { Router } from "express";
import { db } from "../config/firebase.js";
import { verifyToken } from "../middleware/auth.js";

const router = Router();
const APP_ID = process.env.APP_ID || process.env.FIREBASE_PROJECT_ID || "sk-01-957c6-app";
const tasksCol = (uid) =>
  db.collection("artifacts").doc(APP_ID).collection("users").doc(uid).collection("tasks");

// All task routes require authentication
router.use(verifyToken);

// ── GET /api/tasks ─────────────────────────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const snapshot = await tasksCol(req.user.uid).orderBy("createdAt", "desc").get();
    const tasks = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    res.json({ success: true, data: tasks });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch tasks." });
  }
});

// ── POST /api/tasks ────────────────────────────────────────────────────────
router.post("/", async (req, res) => {
  const { title, priority, dueDate } = req.body;
  if (!title || title.trim().length < 2)
    return res.status(400).json({ error: "Task title is required." });

  try {
    const payload = {
      title: title.trim(),
      priority: ["low", "medium", "high"].includes(priority) ? priority : "medium",
      dueDate: dueDate || null,
      completed: false,
      authorId: req.user.uid,
      createdAt: new Date().toISOString(),
    };
    const ref = await tasksCol(req.user.uid).add(payload);
    res.status(201).json({ success: true, data: { id: ref.id, ...payload } });
  } catch (err) {
    res.status(500).json({ error: "Failed to create task." });
  }
});

// ── PATCH /api/tasks/:id  — toggle or update ───────────────────────────────
router.patch("/:id", async (req, res) => {
  try {
    const ref = tasksCol(req.user.uid).doc(req.params.id);
    const existing = await ref.get();
    if (!existing.exists) return res.status(404).json({ error: "Task not found." });

    const updates = {};
    if (req.body.completed !== undefined) updates.completed = Boolean(req.body.completed);
    if (req.body.title) updates.title = req.body.title.trim();
    if (req.body.priority) updates.priority = req.body.priority;
    updates.updatedAt = new Date().toISOString();

    await ref.update(updates);
    res.json({ success: true, data: { id: req.params.id, ...updates } });
  } catch (err) {
    res.status(500).json({ error: "Failed to update task." });
  }
});

// ── DELETE /api/tasks/:id ──────────────────────────────────────────────────
router.delete("/:id", async (req, res) => {
  try {
    await tasksCol(req.user.uid).doc(req.params.id).delete();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete task." });
  }
});

export default router;
