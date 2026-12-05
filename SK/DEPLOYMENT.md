# Influencer HUB Deployment Guide

This is a full-stack app with Node.js/Express backend (MongoDB) and React/Vite frontend.

## Prerequisites
- Node.js 18+
- MongoDB Atlas account (free tier)
- Render.com account (for backend)
- Netlify/Vercel account (for frontend)
- GitHub repo with this code

## Step 1: Fix Local Issues
- Run `backend/fix-passwords.js` to fix user passwords (requires local MongoDB or Atlas)
- Address items in backend/TODO-fix-mongo.md

## Step 2: Environment Variables
1. Backend: Copy `backend/.env.template` (created) to `backend/.env.local` and fill values.
2. Frontend: Copy `frontend/.env.example` (created) to `frontend/.env` 
   - For prod deploy, set VITE_API_URL to your backend URL
```
MONGODB_URI=your_atlas_connection_string
PORT=5001 (optional, platform sets)
JWT_SECRET=your_strong_secret
EMAIL_USER=your_nodemailer_user
EMAIL_PASS=your_nodemailer_pass
```
Frontend may need VITE_API_URL=your_backend_url in vite.config or .env

## Step 3: MongoDB Atlas Setup
1. Create free cluster at mongodb.com/atlas
2. Get connection string, whitelist IP 0.0.0.0/0 for deployment
3. Create DB user, update MONGODB_URI

## Step 4: Deploy Backend to Render.com (Free)
1. Fork/push code to GitHub
2. New Web Service on render.com, connect GitHub repo, root dir `./backend`
3. Build Command: `npm install`
4. Start Command: `npm start` (ensure package.json has \"start\": \"node server.js\")
5. Set env vars from Step 2
6. Deploy - get API_URL e.g. https://your-app.onrender.com

## Step 5: Update Frontend API URL
In frontend/src/ components or App.jsx, set API base:
```
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
```
Add to frontend/.env:
```
VITE_API_URL=https://your-backend.onrender.com
```
Commit/push.

## Step 6: Deploy Frontend to Netlify (Free)
1. New site from Git, select frontend dir if monorepo
2. Build command: `npm run build`
3. Publish dir: `dist`
4. Deploy

## Step 7: Test
- Register/Login via frontend
- Check backend logs on Render
- Verify MongoDB data

## Alternative Platforms
- Backend: Railway, Heroku (paid), DigitalOcean App Platform
- Frontend: Vercel (auto detects Vite), GitHub Pages

## Local Run (for testing)
```
cd backend && npm i && npm start
# New terminal
cd frontend && npm i && npm run dev
```

## Troubleshooting
- CORS: Backend uses cors(), but set origins if needed
- Mongo connection fails: Check Atlas network access
- Frontend API calls 404: Verify VITE_API_URL

Deployment complete! Your app is live.
