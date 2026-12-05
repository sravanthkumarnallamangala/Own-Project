// src/routes/auth.js
import { Router } from 'express';
import { auth } from '../config/firebaseAdmin.js';
import { verifyToken } from '../middleware/auth.js';

const router = Router();

/**
 * GET /api/auth/me
 * Returns the authenticated user's profile.
 */
router.get('/me', verifyToken, async (req, res, next) => {
  try {
    const user = await auth.getUser(req.user.uid);
    res.json({
      uid:         user.uid,
      email:       user.email || null,
      displayName: user.displayName || 'Anonymous',
      photoURL:    user.photoURL || null,
      createdAt:   user.metadata.creationTime,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
