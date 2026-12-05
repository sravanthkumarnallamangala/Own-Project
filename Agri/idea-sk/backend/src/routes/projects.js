// src/routes/projects.js
// CRUD for public project/idea cards stored at:
//   /artifacts/{appId}/public/data/projects

import { Router } from "express";
import { db } from "../config/firebase.js";
import { verifyToken } from "../middleware/auth.js";

const router = Router();
const APP_ID = process.env.APP_ID || process.env.FIREBASE_PROJECT_ID || "sk-01-957c6-app";
const projectsCol = () =>
  db.collection("artifacts").doc(APP_ID).collection("public").doc("data").collection("projects");

// ── GET /api/projects  — public read ───────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const snapshot = await projectsCol().orderBy("createdAt", "desc").get();
    const projects = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    res.json({ success: true, data: projects });
  } catch (err) {
    console.error("GET /projects error:", err);
    res.status(500).json({ error: "Failed to fetch projects." });
  }
});

// ── GET /api/projects/:id  ─────────────────────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const doc = await projectsCol().doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ error: "Project not found." });
    res.json({ success: true, data: { id: doc.id, ...doc.data() } });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch project." });
  }
});

// ── POST /api/projects  — auth required ────────────────────────────────────
router.post("/", verifyToken, async (req, res) => {
  const { title, description, tags } = req.body;

  if (!title || typeof title !== "string" || title.trim().length < 3) {
    return res.status(400).json({ error: "Title must be at least 3 characters." });
  }

  try {
    const payload = {
      title: title.trim(),
      description: (description || "").trim(),
      tags: Array.isArray(tags) ? tags.map(String) : [],
      authorId: req.user.uid,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const docRef = await projectsCol().add(payload);
    res.status(201).json({ success: true, data: { id: docRef.id, ...payload } });
  } catch (err) {
    console.error("POST /projects error:", err);
    res.status(500).json({ error: "Failed to create project." });
  }
});

// ── PUT /api/projects/:id  — owner only ────────────────────────────────────
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const docRef = projectsCol().doc(req.params.id);
    const existing = await docRef.get();
    if (!existing.exists) return res.status(404).json({ error: "Not found." });
    if (existing.data().authorId !== req.user.uid)
      return res.status(403).json({ error: "You do not own this project." });

    const { title, description, tags } = req.body;
    const updates = {
      ...(title && { title: title.trim() }),
      ...(description !== undefined && { description: description.trim() }),
      ...(Array.isArray(tags) && { tags }),
      updatedAt: new Date().toISOString(),
    };
    await docRef.update(updates);
    res.json({ success: true, data: { id: req.params.id, ...updates } });
  } catch (err) {
    res.status(500).json({ error: "Failed to update project." });
  }
});

// ── DELETE /api/projects/:id  — owner only ─────────────────────────────────
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const docRef = projectsCol().doc(req.params.id);
    const existing = await docRef.get();
    if (!existing.exists) return res.status(404).json({ error: "Not found." });
    if (existing.data().authorId !== req.user.uid)
      return res.status(403).json({ error: "You do not own this project." });
    await docRef.delete();
    res.json({ success: true, message: "Project deleted." });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete project." });
  }
});

export default router;
