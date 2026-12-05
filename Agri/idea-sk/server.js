import cors from 'cors';
import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';

// Database connection
import { connectDB } from './backend/src/config/db.js';

// Routes
import authRoutes from './backend/src/routes/auth.js';
import contactRoutes from './backend/src/routes/contact.js';
import ideaRoutes from './src/routes/ideas.js';
import taskRoutes from './src/routes/tasks.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

// Initialize MongoDB Atlas Connection
connectDB();

app.use(helmet({
  contentSecurityPolicy: false, // Set to false for easier development
}));
app.use(cors());
app.use(express.json());

// API Endpoints
app.use('/api/ideas', ideaRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/auth', authRoutes);

// Health Check for MongoDB migration
app.get('/api/health', (req, res) => res.json({ status: 'online', db: 'mongodb_atlas' }));

// Serve Frontend in Production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'dist')));
  app.get('*', (req, res) => res.sendFile(path.resolve(__dirname, 'dist', 'index.html')));
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});