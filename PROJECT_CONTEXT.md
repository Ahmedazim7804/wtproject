# NagarSeva Project Context (For AI Agents)

## 1. Project Purpose

NagarSeva is a civic issue reporting platform where citizens can:

- register and login
- report civic issues with a photo
- browse and filter issues
- upvote and flag issues
- comment on issues
- track status updates

Admins can:

- view all issues
- update issue status
- view users and points leaderboard data

## 2. Repository Layout

- `nagarseva-backend/` -> Node.js + Express + MongoDB API
- `nagarseva-frontend/` -> React + Vite SPA
- `docker-compose.yml` -> optional dev container orchestration (mongo + backend + frontend)

## 3. Tech Stack

### Backend

- Node.js (CommonJS)
- Express
- Mongoose
- JWT auth (`jsonwebtoken`)
- Password hashing (`bcryptjs`)
- File upload (`multer`)

### Frontend

- React 19
- React Router
- Vite
- Shared app styling in root `styles.css`

### Data

- MongoDB Atlas or local MongoDB

## 4. Current Runtime Mode

Primary local workflow is non-Docker:

1. Run backend with `npm run dev` in `nagarseva-backend/`
2. Run frontend with `npm run dev` in `nagarseva-frontend/`

Frontend expects backend at:

- `http://localhost:5000/api`

Configured in:

- `nagarseva-frontend/src/lib/api.js`

## 5. Backend Entry and Middleware

### Entry file

- `nagarseva-backend/server.js`

### Startup sequence

1. load env (`dotenv`)
2. connect DB (`config/db.js`)
3. setup CORS + JSON parsing
4. serve uploads statically at `/uploads`
5. mount route modules

### Mounted route prefixes

- `/api/auth`
- `/api/issues`
- `/api/comments`
- `/api/admin`

## 6. Environment Variables (Backend)

Defined in `nagarseva-backend/.env`:

- `PORT`
- `MONGO_URI`
- `JWT_SECRET`

Important:

- never hardcode secrets
- never commit real credentials

## 7. Data Models

### User (`models/User.js`)

- name
- email (unique)
- password (hashed)
- city
- area
- points
- trustScore
- role (`citizen` or `admin`)

### Issue (`models/Issue.js`)

- title
- description
- category
- urgency
- photo (filename)
- area
- city
- status
- reportedBy (User ref)
- upvotes (User refs)
- flags (User refs)
- adminNote

### Comment (`models/Comment.js`)

- issue (Issue ref)
- user (User ref)
- text

## 8. API Surface

### Auth routes (`routes/auth.js`)

- `POST /api/auth/register`
- `POST /api/auth/login`

### Issue routes (`routes/issues.js`)

- `GET /api/issues`
- `GET /api/issues/:id`
- `POST /api/issues` (auth + photo upload)
- `PUT /api/issues/:id/upvote` (auth)
- `PUT /api/issues/:id/flag` (auth)

### Comment routes (`routes/comments.js`)

- `GET /api/comments/:issueId`
- `POST /api/comments/:issueId` (auth)

### Admin routes (`routes/admin.js`)

- `GET /api/admin/issues` (auth + admin)
- `PUT /api/admin/issues/:id` (auth + admin)
- `GET /api/admin/users` (auth + admin)

## 9. Auth and Authorization

Implemented in `middleware/auth.js`:

- `protect`: verifies bearer token, loads user from DB
- `adminOnly`: allows only users with role `admin`

Frontend token handling in `src/lib/api.js`:

- token key: `ns_token`
- user key: `ns_user`
- stored in `localStorage`

## 10. Frontend Routing

Main router:

- `nagarseva-frontend/src/App.jsx`

Page components:

- HomePage
- LoginPage
- RegisterPage
- DashboardPage
- FeedPage
- IssueDetailPage
- ReportPage
- AdminPage
- ProfilePage
- LeaderboardPage
- MapPage
- NotFoundPage

Guards:

- `ProtectedRoute`
- `AdminRoute`

## 11. Frontend API Layer

All API calls are centralized in:

- `nagarseva-frontend/src/lib/api.js`

Key exported modules:

- auth methods: register, login, logout helpers
- issue methods: list, detail, create, upvote, flag
- comment methods: list, create
- admin methods: list issues/users, update status
- UI helpers: `timeAgo`, status/category labels

## 12. Legacy Cleanup Status

Legacy static HTML frontend files were removed.
Current frontend is React-only under `nagarseva-frontend/src/`.

## 13. Known Operational Notes

- Backend must have a valid `MONGO_URI` or server exits on startup.
- Frontend network errors usually indicate backend not reachable.
- Uploaded files are stored in backend `uploads/` and served from `/uploads`.

## 14. Agent Editing Guidelines (Project-Specific)

- Keep API response shapes backward-compatible unless explicitly requested.
- Prefer modifying `src/lib/api.js` for network logic changes.
- For auth flow changes, update both middleware and frontend storage flow.
- Avoid introducing a second source of truth for API base URL.
- Keep style updates compatible with existing global `styles.css` tokens.

## 15. Quick Start (Local)

### Backend

```bash
cd nagarseva-backend
npm install
npm run dev
```

### Frontend

```bash
cd nagarseva-frontend
npm install
npm run dev
```

Open:

- frontend: `http://localhost:5173`
- backend health: `http://localhost:5000/`

## 16. Optional Docker Dev

If Docker is used, see:

- `docker-compose.yml`
- `DOCKER.md`

Current compose mode is development-oriented (npm scripts), not production deployment.
