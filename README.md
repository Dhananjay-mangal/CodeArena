# CodeArena

> **Code. Compete. Conquer.**

CodeArena is a full-stack, LeetCode-style online coding judge built with **Node.js / Express / MongoDB** on the backend, **Dockerized isolated execution pools** for multi-language judging, and **React 19 / Vite / Tailwind CSS v4 / shadcn/ui / Monaco Editor** on the frontend.

---

## Features

- **Cookie-Based JWT Authentication & Roles**
  - `httpOnly` access (`15m`) and refresh (`10d`) cookies with automatic `401` refresh-and-retry on the client.
  - Three roles: `user` (Challenger), `setter` (Problem setter), and `admin` (Admin). Self-registration always assigns `user`; admins promote users via the Challengers panel.
- **Arena (Problem List & Discovery)**
  - Search problems (debounced), filter by difficulty (`Easy`, `Medium`, `Hard`), sort by difficulty or acceptance rate, and track personal progress with a solved ring and recent submissions feed.
- **Split-Pane Problem Workspace**
  - Resizable horizontal and vertical panes (`react-resizable-panels`) with independent pane scrolling, mobile `Description` / `Code` tabs, Monaco Editor (`JetBrains Mono`, light/dark theme sync, `Ctrl/Cmd + Enter` to submit), `localStorage` code persistence per problem and language, accepted solutions accordion, and per-problem submission history.
- **Dockerized Code Judge**
  - Pooled, network-isolated Docker worker containers (`--network none`, dropped Linux capabilities, memory/CPU/PID limits, and per-worker sandbox mounts) supporting **C**, **C++**, **Java**, **Python**, and **JavaScript**.
  - Reports verdicts (`Accepted`, `Wrong Answer`, `Compilation Error`, `Runtime/Compilation error`, `Time Limit Exceeded`, `Memory Limit Exceeded`, `System Error`), wall/CPU time, memory usage, `stderr`, and per-case failed diffs.
- **User Profiles & Activity Heatmap**
  - Public and private profile views, difficulty breakdown rings, 52-week submission activity heatmap, and account settings (update details, change password, upload avatar via Cloudinary).
- **Challenge Authoring & Admin Moderation**
  - Setters and admins can upload new challenges with `.txt` testcases and expected output files (`/submit-problem`).
  - Setter submissions enter a pending review queue (`/review-problem`) where admins can inspect statements/test files and accept or reject them; admin submissions publish immediately.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 8, React Router v7, Tailwind CSS v4, shadcn/ui (`new-york`, `zinc`), Axios, React Hook Form, Monaco Editor (`@monaco-editor/react`), Lucide Icons, Sonner |
| **Backend** | Node.js (ESM), Express 5, Mongoose 9, MongoDB, JWT (`jsonwebtoken`), `bcrypt`, Multer, Cloudinary |
| **Judge Sandbox** | Docker (`cp-gcc:latest`, `cp-java:17`, `cp-python:3.11`, `cp-node:22`), `/usr/bin/time`, `timeout` |

---

## Project Structure

```text
CodeArena/
├── backend/
│   ├── public/images/          # Dockerfiles for C/C++, Java, Node.js, Python runners
│   ├── sandbox/                # Per-worker sandbox directories mounted into containers
│   └── src/
│       ├── controllers/        # Auth/user, problem, submission/judge, admin, system
│       ├── db/                 # MongoDB connection setup
│       ├── middlewares/        # JWT auth, admin/setter guards, Multer upload config
│       ├── models/             # User, Problem, Code Mongoose schemas
│       ├── routes/             # Express routers mounted under /api
│       ├── utils/              # Container pools, image builder, Cloudinary, error/response helpers
│       ├── app.js              # Express app, CORS, cookies, global JSON error handler
│       └── index.js            # Server entrypoint, DB connect, Docker pool init
└── frontend/
    ├── index.html              # App title, inline SVG favicon, pre-paint theme script
    ├── vercel.json             # SPA rewrite rules for client-side routing
    └── src/
        ├── components/         # Layout, Navbar, Logo, VerdictBadge, DifficultyText, problem & profile widgets, ui/
        ├── context/            # AuthContext, ThemeContext
        ├── hooks/              # One hook per API call + page title hook
        ├── lib/                # Axios client + refresh interceptor, styles, language templates, time formatting
        └── pages/              # Home, Login, Register, Problem, Submission, Profile, Users, SubmitProblem, ReviewProblems
```

---

## Prerequisites

- **Node.js** (v20+ recommended; tested on Node v22) and **npm**
- **MongoDB** (local instance or MongoDB Atlas connection string)
- **Docker** (required for code execution; optional if `ENABLE_RUNNER=false`)
- **Cloudinary** account (for profile photos and problem test case / expected output files)

---

## Environment Configuration

### 1. Backend (`backend/.env`)

Create `backend/.env` with the following variables:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017

ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRY=15m

REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRY=10d

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

COOKIE_SECURE=false
COOKIE_SAMESITE=lax

FRONTEND_URL=http://localhost:5173

ENABLE_RUNNER=true
POOL_SIZE=2
SANDBOX_ROOT=F:/CodeArena/backend/sandbox
```

> Use `COOKIE_SECURE=true` and `COOKIE_SAMESITE=none` when deploying frontend and backend on separate HTTPS origins.

### 2. Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env` and set your backend URL:

```env
VITE_BACKEND_URL=http://localhost:5000
```

---

## Getting Started (Local Development)

### 1. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Build Judge Docker Images (Optional Pre-build)

If `ENABLE_RUNNER` is not `"false"`, the backend automatically checks and builds missing runner images on startup via `ensureImages()`. You can also build them manually beforehand:

```bash
cd backend
npm run build
```

### 3. Run Both Servers

Open two terminals:

**Terminal 1 — Backend (`http://localhost:5000`)**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend (`http://localhost:5173`)**
```bash
cd frontend
npm run dev
```

Verify backend health at `http://localhost:5000/api/system-check`, then open `http://localhost:5173/` in your browser.

---

## Frontend Routes

| Path | Access | Description |
| --- | --- | --- |
| `/login` | Public | Sign in with email and password |
| `/register` | Public | Create a new challenger account (with optional photo) |
| `/` | Authenticated | Arena problem list, search, filter, sort, progress ring |
| `/problem/:id` | Authenticated | Split-pane problem workspace, Monaco editor, result console |
| `/submission/:id` | Owner or Admin | Detailed verdict, timings, memory, failed cases, `stderr`, read-only code |
| `/profile` | Authenticated | Own profile, stats, 52-week heatmap, submission history, settings |
| `/user/:id` | Authenticated | Public profile, solved stats, heatmap, recent submissions |
| `/all-users` | Authenticated | Challenger search; full user & role management for `admin` |
| `/submit-problem` | `setter`, `admin` | Create Challenge form with `.txt` testcase uploads |
| `/review-problem` | `admin` | Pending challenge Review Queue (accept or reject) |

---

## Test Case File Format

When creating a challenge at `/submit-problem`:

- **Test cases file (`testcases`):** Line `1` holds the number of test cases `T`, followed by `T × input_lines` lines. The entire file (including line `1`) is piped into standard input.
- **Expected output file (`expected`):** `T × output_lines` lines with **no** count line at the top.
- **Java submissions:** Must declare a `public class` (e.g. `public class Main`).

Example (`input_lines = 1`, `output_lines = 1`, `3` cases adding two integers):

`testcases.txt`
```text
3
1 2
10 20
-5 8
```

`expected.txt`
```text
3
30
3
```

---

## Available Scripts

### Backend (`backend/`)
- `npm run dev` — Start Express server with `nodemon`
- `npm start` — Start Express server with `node`
- `npm run build` — Build all 4 Docker judge images

### Frontend (`frontend/`)
- `npm run dev` — Start Vite development server
- `npm run build` — Build production bundle into `frontend/dist`
- `npm run lint` — Run `oxlint` across frontend source files
- `npm run preview` — Preview the production build locally
