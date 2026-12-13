# Biruk Mehabaw — Full-Stack Developer Portfolio

Full-stack dark/light-mode portfolio built with a separate **React (Vite, JavaScript)** frontend and **Node.js / Express** backend, including a token-protected **Admin Portal (`#admin`)**.

## Structure

- `frontend/` — React + Vite UI (`public/biruk-photo.webp`, `public/logo.png`, Dark/Light mode toggle, Framer Motion typewriter & scroll animations, mobile slide-over drawer, and `#admin` portal).
- `backend/` — Node.js + Express API backed by JSON storage files in `backend/data/` (`portfolio.json`, `projects.json`, `messages.json`) plus optional Nodemailer SMTP alerts.

## Commands to Run This Project

Open two terminals from the project root:

### Terminal 1 — Start Backend (`http://localhost:5000`)

```powershell
cd backend
npm install
npm run dev
```

### Terminal 2 — Start Frontend (`http://localhost:5173`)

```powershell
cd frontend
npm install
npm run dev
```

Vite proxies `/api/*` requests to `http://localhost:5000` during development (`frontend/vite.config.js`).

## Admin Portal (`#admin`)

- Open `http://localhost:5173/#admin` (or click **Admin** in the footer / mobile drawer).
- Sign in with username & password (`ADMIN_USERNAME` / `ADMIN_PASSWORD` in `backend/.env`; dev defaults when unset: `biruk` / `brook-admin-dev`).
- `POST /api/admin/login` issues a signed HMAC-SHA256 Bearer session token verified on `GET /api/admin/verify`, `PUT /api/portfolio`, `POST/PUT/DELETE /api/projects`, and `GET/PATCH/DELETE /api/messages`.
