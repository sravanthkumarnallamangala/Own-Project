# ideask — Full-Stack Idea Management App

> Node.js + Express backend · React + Vite frontend · Firebase (Auth + Firestore + Storage)

---

## ⚠️ Security First

**Rotate your Firebase credentials immediately if they were ever committed or shared.**
1. Firebase Console → Project Settings → Service Accounts → Generate new private key
2. Firebase Console → Project Settings → General → Delete old API key, create new one

---

## Stack

| Layer      | Technology                                    |
|------------|-----------------------------------------------|
| Frontend   | React 18, Vite, DM Sans + Space Mono fonts    |
| Backend    | Node.js (ESM), Express 4                      |
| Auth       | Firebase Authentication (email + anonymous)   |
| Database   | Firestore (real-time listeners + REST)        |
| Storage    | Firebase Cloud Storage                        |
| Security   | Helmet, CORS, Rate limiting, Firebase Admin JWT verify |

---

## Project Structure

```
idea-sk/
├── server.js                  # Express entry point
├── firestore.rules            # Firestore security rules
├── vite.config.js             # Vite + dev proxy config
├── .env.example               # Environment variable template
│
├── src/
│   ├── config/
│   │   ├── firebase.js        # Client SDK (VITE_ env vars)
│   │   └── firebaseAdmin.js   # Admin SDK (server-only)
│   │
│   ├── middleware/
│   │   ├── auth.js            # JWT token verification
│   │   └── errorHandler.js    # Centralized error responses
│   │
│   ├── routes/
│   │   ├── auth.js            # GET /api/auth/me
│   │   ├── ideas.js           # CRUD /api/ideas
│   │   └── tasks.js           # CRUD /api/tasks
│   │
│   ├── utils/
│   │   └── sanitize.js        # Input sanitization
│   │
│   ├── hooks/
│   │   ├── useAuth.js         # Firebase auth state hook
│   │   ├── useFirestore.js    # Real-time Firestore listener hook
│   │   └── useApi.js          # Authenticated fetch wrapper
│   │
│   ├── context/
│   │   └── AuthContext.jsx    # Auth state provider
│   │
│   ├── components/
│   │   ├── AuthGate.jsx       # Login / register screen
│   │   ├── Sidebar.jsx        # Navigation
│   │   ├── Dashboard.jsx      # Overview with stats
│   │   ├── IdeasPage.jsx      # Ideas CRUD UI
│   │   ├── TasksPage.jsx      # Per-user tasks UI
│   │   ├── Terminal.jsx       # Contact portal
│   │   └── ui/Spinner.jsx     # Loading spinner
│   │
│   ├── App.jsx                # Root + routing
│   ├── main.jsx               # React DOM entry
│   └── index.css              # Global styles + design tokens
```

---

## Setup

### 1. Clone and install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Fill in `.env` with your Firebase credentials:

- **Client keys** (`VITE_` prefix) → Firebase Console → Project Settings → Your apps
- **Admin credentials** → Firebase Console → Project Settings → Service Accounts → Generate new private key

### 3. Deploy Firestore security rules

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only firestore:rules
```

### 4. Enable Firebase Authentication

Firebase Console → Authentication → Sign-in method → Enable:
- Email/Password
- Anonymous

### 5. Run in development

```bash
npm run dev             # Starts Frontend (Vite) and Backend (Express) concurrently
```

### 6. Build for production

```bash
npm run build           # Outputs to dist/
node server.js          # Serve dist/ statically + API
```

---

## API Reference

All `/api/ideas` and `/api/tasks` routes require:
```
Authorization: Bearer <Firebase ID Token>
```

| Method | Endpoint        | Description                  |
|--------|----------------|------------------------------|
| GET    | /api/health    | Health check                 |
| GET    | /api/auth/me   | Current user profile         |
| GET    | /api/ideas     | List all ideas               |
| POST   | /api/ideas     | Create idea                  |
| PATCH  | /api/ideas/:id | Update idea (author only)    |
| DELETE | /api/ideas/:id | Delete idea (author only)    |
| GET    | /api/tasks     | List my tasks                |
| POST   | /api/tasks     | Create task                  |
| PATCH  | /api/tasks/:id | Update task                  |
| DELETE | /api/tasks/:id | Delete task                  |

---

## Firestore Data Model

```
artifacts/{projectId}/
  public/
    data/
      ideas/{ideaId}         ← readable by all auth users
      messages/{msgId}       ← contact terminal submissions
  users/{userId}/
    tasks/{taskId}           ← private, owner-only
```

---

## Security Architecture

1. **JWT Verification** — Every protected API call verifies the Firebase ID token server-side using the Admin SDK. Tokens are short-lived (1 hour).
2. **Input Sanitization** — All user input is stripped of HTML tags and Firestore operators before writing to the database.
3. **Firestore Rules** — Client SDK direct writes to ideas/tasks are blocked; only the Admin SDK (server) can write to public collections.
4. **Rate Limiting** — 100 requests per 15 minutes per IP on all `/api/*` routes.
5. **Helmet** — Sets secure HTTP headers (CSP, HSTS, X-Frame-Options, etc.).
6. **CORS** — Only allows requests from `CLIENT_ORIGIN` (your frontend URL).
7. **Environment Variables** — No secrets in source code. Admin private key stays server-side only.
