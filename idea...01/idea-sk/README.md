# idea-sk 🚀 Professional Project Management SaaS

Modern full-stack app for managing projects, ideas, tasks with file uploads, deadlines, MongoDB backend.

## ✨ Features
- Dashboard overview
- Ideas brainstorming
- Tasks with priorities/deadlines
- Projects with files, languages, deadlines
- Real-time terminal chat
- JWT Auth (email/password + anon)
- Responsive dark theme

## 🛠 Tech Stack
```
Frontend: React 18 + Vite + Custom CSS (Tailwind-like)
Backend: Express + Mongoose + JWT
DB: MongoDB
Dev: concurrently + nodemon-like watch
```

## 🚀 Quick Start
```bash
# 1. Clone & Install
git clone <repo> idea-sk
cd idea-sk
npm install

# 2. Setup .env (from .env.example)
cp .env.example .env
# Edit: MONGO_URI (Atlas free tier), JWT_SECRET=your-secret

# 3. Dev Mode (Frontend:5173 + API:5000)
npm run dev

# 4. Build & Prod
npm run build
npm start
```

## 📱 Screenshots
*(Add after testing)*

## 🔧 Scripts
- `npm run dev` - Concurrent server + vite
- `npm run server` - Backend only
- `npm run frontend` - Vite dev
- `npm run build` - Frontend build
- `npm start` - Prod server

## 🌐 API Docs
```
POST /api/auth/register {email, password}
POST /api/auth/login {email, password}
GET /api/health
/api/ideas, /tasks, /projects (JWT auth)
```

## 📚 Project Structure
```
idea-sk/
├── server.js          # Express API
├── src/routes/        # API endpoints
├── src/models/        # Mongoose schemas
├── src/               # React frontend
├── .env.example
└── package.json
```

Built with ❤️ by BLACKBOXAI fixes.

**Status: Ready to run!**

