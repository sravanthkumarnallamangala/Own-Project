// backend/src/routes/auth.js
import { Router } from 'express';
import { verifyToken } from '../../../src/middleware/auth.js';
import { auth } from '../config/firebase.js';

const router = Router();

/**
 * GET /api/auth/me
 * Returns the authenticated user's profile.
 */
router.get('/me', verifyToken, async (req, res) => {
  try {
    const user = await auth.getUser(req.user.uid);
    res.json({
      uid:         user.uid,
      email:       user.email || null,
      displayName: user.displayName || 'Anonymous',
      createdAt:   user.metadata.creationTime,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch user profile." });
  }
});

export default router;