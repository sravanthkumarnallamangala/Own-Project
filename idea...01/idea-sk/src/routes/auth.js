import bcrypt from 'bcryptjs';
import 'dotenv/config';
import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';

let usersDB = new Map(); // In-memory user store (replace with Mongoose User model later)

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required.' });
  }

  // Simple mock auth - hash password check
  const hashedPw = await bcrypt.hash(password, 10);
  const uid = uuidv4();

  // Mock user creation/login
  usersDB.set(uid, { uid, email, password: hashedPw });

  const token = jwt.sign({ uid, email }, JWT_SECRET, { expiresIn: '24h' });
  res.json({ token, user: { uid, email } });
});

router.get('/me', (req, res) => {
  res.json({
    uid: req.user.uid,
    email: req.user.email,
    displayName: 'User',
  });
});

export default router;

