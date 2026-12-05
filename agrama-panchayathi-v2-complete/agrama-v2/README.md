# 🏛️ Agrama Panchayathi — Smart Village Portal v2.0

A complete full-stack civic complaint management system built as a **mobile-first progressive web app**.

---

## 🧱 Complete Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 18 + Vite | SPA, mobile-first UI |
| Styling | Tailwind CSS v3 | Utility-first, dark theme |
| Routing | React Router v6 | Client-side navigation |
| Charts | Chart.js + react-chartjs-2 | Analytics dashboards |
| Maps | Leaflet + react-leaflet | Geo issue mapping |
| Backend | Node.js + Express.js | REST API server |
| Database | MongoDB Atlas | Cloud NoSQL database |
| Blockchain | SHA-256 Custom Chain | Tamper-proof records |
| Auth | JWT (JSON Web Tokens) | Stateless authentication |
| File Upload | Cloudinary + Multer | Photo storage & CDN |
| SMS/OTP | Twilio | Phone verification |
| Security | Helmet + Rate Limiter | API protection |

---

## 📁 Project Structure

```
agrama-v2/
├── backend/
│   ├── blockchain/chain.js       ← Custom SHA-256 blockchain
│   ├── config/cloudinary.js      ← File upload config
│   ├── middleware/auth.js         ← JWT protection
│   ├── models/
│   │   ├── User.js               ← Citizen model + OTP
│   │   ├── Admin.js              ← Panchayath officer model
│   │   ├── Issue.js              ← Complaint with geo + photos
│   │   └── Extra.js              ← Alert, Forum, Volunteer, Resource
│   ├── routes/
│   │   ├── userAuth.js           ← Register/OTP/Login
│   │   ├── adminAuth.js          ← Admin register/login
│   │   ├── issues.js             ← Complaint CRUD + blockchain
│   │   ├── admin.js              ← Admin management APIs
│   │   └── forum.js              ← Community forum
│   ├── utils/otp.js              ← OTP sender (Twilio + dev fallback)
│   ├── server.js                 ← Express entry point
│   └── .env                      ← Environment config
│
└── frontend/
    └── src/
        ├── components/
        │   ├── common/UI.jsx     ← Shared UI components
        │   └── layout/
        │       ├── UserLayout.jsx    ← Bottom nav layout
        │       ├── AdminLayout.jsx   ← Sidebar layout
        │       └── BottomNav.jsx     ← Mobile bottom navigation
        ├── context/AuthContext.jsx   ← Auth state management
        ├── pages/
        │   ├── user/
        │   │   ├── LandingPage.jsx   ← Public landing
        │   │   ├── LoginPage.jsx     ← Name + House No login
        │   │   ├── RegisterPage.jsx  ← Register + OTP verify
        │   │   ├── DashboardPage.jsx ← User home
        │   │   ├── ReportPage.jsx    ← Submit issue + photo + geo
        │   │   ├── MyIssuesPage.jsx  ← Track own issues
        │   │   ├── MapPage.jsx       ← Leaflet map view
        │   │   └── MorePages.jsx     ← Forum, Alerts, Services, etc.
        │   └── admin/
        │       ├── AdminLoginPage.jsx    ← Govt ID login
        │       ├── AdminDashboard.jsx    ← Stats + charts
        │       ├── AdminIssuesPage.jsx   ← Manage complaints
        │       ├── AdminChartsPage.jsx   ← Analytics
        │       └── AdminOtherPages.jsx   ← Users, Volunteers, Alerts, Resources, Reports
        └── services/api.js       ← All Axios API calls
```

---

## ⚡ Setup Instructions

### Step 1: MongoDB Atlas
1. Go to [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a free cluster → Create database user → Whitelist IP
3. Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/agrama_v2`

### Step 2: Cloudinary (for photo uploads)
1. Go to [cloudinary.com](https://cloudinary.com) → Free account
2. Get: Cloud Name, API Key, API Secret from dashboard

### Step 3: Twilio OTP (optional for production)
1. Go to [twilio.com](https://twilio.com) → Trial account
2. Get: Account SID, Auth Token, Phone Number
3. **In development**, OTP is shown in console & API response (no Twilio needed)

### Step 4: Backend Setup
```bash
cd agrama-v2/backend
npm install

# Edit .env:
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/agrama_v2
JWT_SECRET=your_super_secret_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
TWILIO_ACCOUNT_SID=your_sid        # optional in dev
TWILIO_AUTH_TOKEN=your_token       # optional in dev
TWILIO_PHONE_NUMBER=+1234567890    # optional in dev
CLIENT_URL=http://localhost:5173

npm run dev
# → Server at http://localhost:5000
```

### Step 5: Register First Admin
```bash
curl -X POST http://localhost:5000/api/auth/admin/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin Officer",
    "governmentId": "GOV001",
    "panchayathNumber": "PANCH2024",
    "villageName": "Srivilliputhur",
    "panchayathArea": "Ward 1-5"
  }'
```

### Step 6: Frontend Setup
```bash
cd agrama-v2/frontend
npm install
npm run dev
# → App at http://localhost:5173
```

---

## 🔐 Authentication Flow

### Citizen (User)
| Field | Purpose |
|-------|---------|
| Name | Username |
| House Number | Password |
| Phone | OTP verification on registration |

**Registration:**
1. Fill name, phone, village, house number
2. Receive 6-digit OTP on phone
3. Verify OTP → Account created
4. Login with Name + House Number

**Development:** OTP is returned in API response (`devOtp`) and logged in console

### Admin (Panchayath Officer)
| Field | Purpose |
|-------|---------|
| Government ID | Username |
| Panchayath Number | Password |

---

## 🗺️ All Pages & Routes

### Public Routes
| Route | Page |
|-------|------|
| `/` | Landing page |
| `/login` | Citizen login |
| `/register` | Citizen registration + OTP |
| `/admin-login` | Admin login/register |

### User Routes (requires login)
| Route | Page |
|-------|------|
| `/dashboard` | Home with stats + quick actions |
| `/report` | Submit issue with photo + GPS |
| `/my-issues` | Track own issues + blockchain verify |
| `/map` | Leaflet map of village issues |
| `/alerts` | Village alerts |
| `/forum` | Community discussion |
| `/services` | Govt/NGO services |
| `/volunteer` | Register as volunteer |
| `/info` | FAQs and guides |
| `/feedback` | Rate service |
| `/more` | All features hub |

### Admin Routes (requires admin login)
| Route | Page |
|-------|------|
| `/admin/dashboard` | Stats, charts, blockchain status |
| `/admin/issues` | View/update all complaints |
| `/admin/charts` | Analytics & data visualization |
| `/admin/users` | Manage citizens, block/unblock |
| `/admin/volunteers` | View volunteer roster |
| `/admin/alerts` | Post/delete village alerts |
| `/admin/resources` | Manage govt services |
| `/admin/reports` | Export CSV/JSON data |

---

## ⛓️ Blockchain Feature

Every action is recorded as an immutable SHA-256 block:
- `USER_REGISTERED` — on OTP verification
- `ADMIN_REGISTERED` — on admin creation
- `ISSUE_SUBMITTED` — on complaint submission
- `STATUS_UPDATE` — on admin status change

View full chain at `/admin/dashboard` → Blockchain status panel

---

## 🚀 Deployment

### Backend → Railway / Render
1. Push to GitHub
2. Connect to Railway: [railway.app](https://railway.app)
3. Set all env variables in dashboard
4. Deploy

### Frontend → Vercel
1. Push frontend folder to GitHub
2. Import to [vercel.com](https://vercel.com)
3. Set `VITE_API_URL` if backend is on different domain
4. Update `vite.config.js` proxy to production URL

---

## 📱 Mobile App Notes

This is a **Progressive Web App (PWA)**:
- Mobile-first design with bottom navigation
- Floating action button for quick reporting
- Native camera access for photos (`capture="environment"`)
- Geolocation API for live GPS coordinates
- Leaflet maps for issue visualization
- Works on all mobile browsers

To convert to a native app: use **Capacitor** or **React Native** with this same API.

---

## 🔑 Key Security Features

- JWT-based stateless auth
- OTP phone verification for all citizens
- Users can ONLY see their own issues
- Admins see ONLY their village's issues
- Blockchain records cannot be altered
- Rate limiting (200 req/15 min)
- Helmet.js security headers
- Input validation on all routes
