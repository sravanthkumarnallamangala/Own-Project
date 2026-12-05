require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const app = express();

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100, message: 'Too many requests.' }));

// Routes
app.use('/api/complaints', require('./routes/complaints'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/village', require('./routes/village'));
app.use('/api/village', require('./routes/village'));
app.use('/api/upload', require('./routes/upload'));


app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'Agrama Panchayathi API' }));

// Connect DB & Start (IMPROVED)
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/agrama_panchayathi';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected (local or Atlas)');
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error('❌ MongoDB Connection Error:', err.message);
    console.log('💡 QUICK FIXES:');
    console.log('1. Local: Install MongoDB Community → run "mongod.exe"');
    console.log('2. Atlas: cloud.mongodb.com → create free cluster → update .env MONGO_URI');
    console.log('3. Test seed: "node seed.js" first');
    process.exit(1);
  });

module.exports = app;

