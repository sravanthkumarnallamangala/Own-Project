// src/routes/contact.js
// Sanitised contact form — stores in MongoDB.

import { Router } from "express";
import { Contact } from "../config/Contact.js";

const router = Router();

// Basic sanitiser — strips HTML tags and trims
function sanitise(str = "") {
  return String(str).replace(/<[^>]*>/g, "").trim().slice(0, 2000);
}

// ── POST /api/contact ──────────────────────────────────────────────────────
router.post("/", async (req, res) => {
  const { name, email, message, subject } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: "name, email, and message are required." });
  }

  const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRx.test(email)) {
    return res.status(400).json({ error: "Invalid email address." });
  }

  try {
    const contact = new Contact({
      name: sanitise(name),
      email: sanitise(email),
      subject: sanitise(subject),
      body: sanitise(message),
    });

    await contact.save();

    res.status(201).json({ success: true, message: "Message received. Thank you!" });
  } catch (err) {
    console.error("POST /contact error:", err);
    res.status(500).json({ error: "Failed to save message." });
  }
});

export default router;
