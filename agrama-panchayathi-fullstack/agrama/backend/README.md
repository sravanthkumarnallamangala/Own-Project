# Agrama Panchayathi Backend Setup

## Quick Start (Fix DB Issue)
1. Install MongoDB Local (Windows): Download from mongodb.com, run `mongod`.
2. Or MongoDB Atlas:
   - Sign up free at cloud.mongodb.com
   - Create cluster, add IP whitelist 0.0.0.0/0
   - Get URI, replace in .env: `MONGO_URI=mongodb+srv://USER:PASS@cluster0.xxxxx.mongodb.net/agrama?retryWrites=true&w=majority`
3. Update `.env`:
   ```
   MONGO_URI=your_real_uri_here
   JWT_SECRET=your_secret_key
   ADMIN_PASSWORD=your_admin_password
   ```
4. `node seed.js` (create superadmin)
5. `npm run dev`

## Run
- Backend: `npm run dev`
- Frontend (new terminal): `cd ../frontend && npm run dev`

Admin Login: http://localhost:5173/admin/login (username `superadmin`; use the `ADMIN_PASSWORD` value set before seeding)
