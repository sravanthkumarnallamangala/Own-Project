# Ideas Lab - Node.js + React + MongoDB Atlas

## Backend Setup
1. `cd backend`
2. `npm install`
3. Create `.env`:
```
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/ideaslab
JWT_SECRET=your-secret-key
```
4. `npm start` (:5000)

## Frontend Setup
1. `cd frontend`
2. `npm install`
3. `npm run dev` (:3000)

## APIs
- POST /api/auth/register {email, password, displayName}
- POST /api/auth/login {email, password}
- GET/POST/DELETE /api/ideas (JWT auth)
- Similar for /incubator, /deployments, /tasks
- GET/PUT /api/user/profile

## Deploy
- Backend: Railway/Render + Mongo Atlas
- Frontend: Vercel/Netlify (proxy API)

**All errors fixed. Run above commands!**

