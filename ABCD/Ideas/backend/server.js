const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const auth = require('./middleware/auth');
const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// MongoDB Connection Logic
const uri = process.env.MONGODB_URI;

mongoose.connect(uri)
  .then(() => {
    console.log("-----------------------------------------");
    console.log("✅ Successfully connected to MongoDB Atlas");
    console.log("-----------------------------------------");
  })
  .catch(err => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  });

// Models
const User = require('./models/User');
const Idea = require('./models/Idea');
const Incubator = require('./models/Incubator');
const Deployment = require('./models/Deployment');
const Task = require('./models/Task');

// --- VALIDATION HELPERS ---
const isValidEmail = (email) => {
  return /\S+@\S+\.\S+/.test(email);
};

const isStrongPassword = (password) => {
  if (password.length < 8) return false;
  if (!/[A-Z]/.test(password)) return false; // At least one uppercase
  if (!/[a-z]/.test(password)) return false; // At least one lowercase
  if (!/[0-9]/.test(password)) return false; // At least one number
  if (!/[^A-Za-z0-9]/.test(password)) return false; // At least one special character
  return true;
};

// --- AUTH ROUTES ---
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, displayName } = req.body;

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Invalid email address format.' });
    }
    if (!isStrongPassword(password)) {
      return res.status(400).json({ error: 'Password must be at least 8 characters, include uppercase, lowercase, number, and special character.' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ email, password: hashedPassword, displayName });
    await user.save();
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
    res.json({ token, user: { id: user._id, email, displayName } });
  } catch (err) {
    res.status(400).json({ error: "Registration failed. Email might already exist." });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid identity credentials. Access denied." });
    }
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
    res.json({ token, user: { id: user._id, email: user.email, displayName: user.displayName, photoURL: user.photoURL } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/user/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ error: "User profile not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- FORGOT/RESET PASSWORD ---
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: "Identity not found in database." });

    const token = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = token;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour expiration
    await user.save();

    // LOGGING SIMULATION: In production, send this via email
    console.log("-----------------------------------------");
    console.log(`RESET PROTOCOL INITIATED FOR: ${email}`);
    console.log(`Reset Token: ${token}`);
    console.log("-----------------------------------------");
    
    res.json({ message: "Recovery sequence initiated. Consult system logs for token." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/reset-password/:token', async (req, res) => {
  try {
    const user = await User.findOne({
      resetPasswordToken: req.params.token,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) return res.status(400).json({ error: "Token expired or invalid." });

    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    res.json({ message: "Identity credentials synchronized successfully." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- IDEAS ROUTES ---
app.get('/api/ideas', auth, async (req, res) => {
  try {
    const ideas = await Idea.find({ userId: req.user.id });
    res.json(ideas);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/ideas', auth, async (req, res) => {
  try {
    const newIdea = new Idea({
      ...req.body,
      userId: req.user.id
    });

    const savedIdea = await newIdea.save();
    res.status(201).json(savedIdea);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/ideas/:id', auth, async (req, res) => {
  try {
    const idea = await Idea.findById(req.params.id);
    if (!idea) return res.status(404).json({ error: 'Idea not found' });
    if (idea.userId.toString() !== req.user.id) {
      return res.status(401).json({ error: 'User not authorized to delete this idea' });
    }
    await idea.deleteOne();
    res.json({ message: 'Idea successfully removed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- INCUBATOR ROUTES ---
app.get('/api/incubator', auth, async (req, res) => {
  try {
    const data = await Incubator.find({ userId: req.user.id });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/incubator', auth, async (req, res) => {
  try {
    const newItem = new Incubator({ ...req.body, userId: req.user.id });
    await newItem.save();
    res.json(newItem);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/incubator/:id', auth, async (req, res) => {
  try {
    const item = await Incubator.findOne({ _id: req.params.id, userId: req.user.id });
    if (!item) return res.status(404).json({ error: 'Project not found' });
    
    Object.assign(item, req.body);
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/incubator/:id', auth, async (req, res) => {
  try {
    await Incubator.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- DEPLOYMENT ROUTES ---
app.get('/api/deployments', auth, async (req, res) => {
  try {
    const data = await Deployment.find({ userId: req.user.id });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/deployments', auth, async (req, res) => {
  try {
    const newItem = new Deployment({ ...req.body, userId: req.user.id });
    await newItem.save();
    res.json(newItem);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/deployments/:id', auth, async (req, res) => {
  try {
    await Deployment.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- TASKS ROUTES ---
app.get('/api/tasks', auth, async (req, res) => {
  try {
    const data = await Task.find({ userId: req.user.id });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/tasks', auth, async (req, res) => {
  try {
    const newItem = new Task({ ...req.body, userId: req.user.id });
    await newItem.save();
    res.json(newItem);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/tasks/:id', auth, async (req, res) => {
  try {
    await Task.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));