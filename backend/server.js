/**
 * Portfolio backend — entry point.
 *
 * Mounts:
 *   GET  /api/health       — liveness probe
 *   POST /api/admin/login  — username & password login (issues signed session token)
 *   GET  /api/admin/verify — verify active admin session token
 *   GET/PUT /api/portfolio — profile & skills store
 *   CRUD /api/projects     — portfolio project list & management
 *   POST /api/contact      — contact form submission
 *   GET/PATCH/DELETE /api/messages — contact inbox management
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { connectDB } from './lib/db.js';
import {
  createAdminSessionToken,
  requireAdmin,
  verifyAdminCredentials,
} from './lib/adminAuth.js';
import contactRouter from './routes/contact.js';
import messagesRouter from './routes/messages.js';
import portfolioRouter from './routes/portfolio.js';
import projectsRouter from './routes/projects.js';
import uploadsRouter, { UPLOADS_DIR } from './routes/uploads.js';

dotenv.config();

connectDB();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// ── CORS ────────────────────────────────────────────────────────────────────
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const allowedOrigins = CLIENT_ORIGIN.split(',').map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow server-to-server calls (no Origin header) and listed origins
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      const corsErr = new Error('Origin not allowed by CORS');
      corsErr.status = 403;
      return callback(corsErr);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-token', 'x-file-name'],
  })
);

// ── Static Uploaded Project Images ───────────────────────────────────────────
app.use(
  '/uploads',
  express.static(UPLOADS_DIR, {
    maxAge: '7d',
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
    },
  })
);

// ── Image Upload Route (mounts before strict 64kb JSON limit) ────────────────
app.use('/api/projects/upload', uploadsRouter);
app.use('/api/uploads', uploadsRouter);

// ── Body parsing ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '64kb' }));

// ── Routes ───────────────────────────────────────────────────────────────────

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'portfolio-contact-api',
    timestamp: new Date().toISOString(),
  });
});

// Admin username & password login
app.post('/api/admin/login', (req, res) => {
  const username = typeof req.body?.username === 'string' ? req.body.username : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!username.trim() || !password) {
    return res.status(400).json({
      success: false,
      message: 'Username and password are required.',
    });
  }

  if (!verifyAdminCredentials(username, password)) {
    return res.status(401).json({
      success: false,
      message: 'Invalid username or password.',
    });
  }

  const { token, expiresAt } = createAdminSessionToken(username.trim());
  return res.status(200).json({
    success: true,
    token,
    username: username.trim(),
    expiresAt,
  });
});

// Admin session check
app.get('/api/admin/verify', requireAdmin, (req, res) => {
  res.json({
    ok: true,
    success: true,
    username: req.admin?.username || 'admin',
  });
});

// Portfolio profile & skills
app.use('/api/portfolio', portfolioRouter);

// Projects
app.use('/api/projects', projectsRouter);

// Contact form
app.use('/api/contact', contactRouter);

// Admin messages inbox
app.use('/api/messages', messagesRouter);

// ── Global error handler ─────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.too.large' || err?.status === 413) {
    return res.status(413).json({
      success: false,
      message: 'Uploaded payload is too large. Maximum image size is 15 MB.',
    });
  }
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ success: false, message: 'Invalid JSON request body.' });
  }
  if (err?.status && err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({
      success: false,
      message: err.message || 'Invalid request.',
    });
  }
  console.error('[server] Unhandled error:', err);
  return res.status(500).json({ success: false, message: err?.message || 'Internal server error.' });
});

// ── Export for testing ───────────────────────────────────────────────────────
export { app };

// ── Start server when run directly ──────────────────────────────────────────
const isMain =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isMain) {
  app.listen(PORT, () => {
    console.log(`Portfolio backend listening on http://localhost:${PORT}`);
    console.log(
      `  SMTP email delivery: ${process.env.SMTP_HOST ? 'ENABLED' : 'disabled (set SMTP_HOST/USER/PASS to enable)'}`
    );
  });
}
