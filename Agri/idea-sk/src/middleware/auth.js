// src/middleware/auth.js
import { auth } from '../../backend/src/config/firebase.js';

/**
 * Express middleware that verifies the Firebase ID token from the
 * Authorization header and attaches the decoded user to req.user.
 */
export async function verifyToken(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or malformed Authorization header.' });
  }

  const token = header.split('Bearer ')[1];

  try {
    const decoded = await auth.verifyIdToken(token);
    req.user = decoded; // { uid, email, ... }
    next();
  } catch (err) {
    console.error('[auth] Token verification failed:', err.code);
    return res.status(403).json({ error: 'Invalid or expired token.' });
  }
}
