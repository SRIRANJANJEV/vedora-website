import express from 'express';
import cors from 'cors';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.VERCEL ? '/tmp/vedora-db.json' : path.join(__dirname, 'db.json');
const PORT = process.env.PORT || 4000;
const ADMIN_PASSWORD = process.env.VEDORA_ADMIN_PASSWORD || '';
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://localhost:4000')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

const app = express();
app.disable('x-powered-by');

// Global HTTP Security Headers
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

app.use(cors({
  origin(origin, cb) {
    if (!origin || ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
    return cb(new Error('Origin not allowed by CORS'));
  },
  credentials: true
}));

app.use(express.json({ limit: '2mb' }));

// Server-side session & CSRF store (HttpOnly cookies, 2-hour TTL)
const sessions = new Map();
const SESSION_TTL_MS = 2 * 60 * 60 * 1000;

// Rate limiting stores
const loginAttempts = new Map();
const publicPostLimits = new Map();
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

function rateLimitPublicPost(req, res, next) {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const recent = (publicPostLimits.get(ip) || []).filter(t => now - t < 60000);
  if (recent.length >= 10) {
    return res.status(429).json({ error: 'Rate limit exceeded. Please wait a minute.' });
  }
  recent.push(now);
  publicPostLimits.set(ip, recent);
  next();
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  header.split(';').forEach(pair => {
    const idx = pair.indexOf('=');
    if (idx > 0) {
      out[pair.slice(0, idx).trim()] = decodeURIComponent(pair.slice(idx + 1).trim());
    }
  });
  return out;
}

function getValidSession(req) {
  const cookies = parseCookies(req);
  const token = cookies.vedora_session;
  if (!token) return null;
  const sess = sessions.get(token);
  if (!sess) return null;
  if (Date.now() > sess.expiresAt) {
    sessions.delete(token);
    return null;
  }
  return { token, ...sess };
}

function requireAdmin(req, res, next) {
  if (!ADMIN_PASSWORD) {
    return res.status(503).json({ error: 'Admin password not configured on server (set VEDORA_ADMIN_PASSWORD)' });
  }
  const sess = getValidSession(req);
  if (!sess) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  // Enforce CSRF token on all state-changing admin requests
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const csrfHeader = String(req.headers['x-csrf-token'] || '');
    if (!csrfHeader || !timingSafeMatch(csrfHeader, sess.csrfToken)) {
      return res.status(403).json({ error: 'Invalid CSRF token' });
    }
  }
  next();
}

function timingSafeMatch(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function sanitizeSafeUrl(url) {
  if (!url) return '';
  const trimmed = String(url).trim();
  if (trimmed.startsWith('/assets/') || trimmed === '/logo.png') return trimmed;
  try {
    const parsed = new URL(trimmed);
    return (parsed.protocol === 'https:' || parsed.protocol === 'http:') ? parsed.href : '';
  } catch {
    return '';
  }
}

function readDB() {
  if (!fs.existsSync(DB_PATH)) {
    const initial = { projects: [], inquiries: [], reviews: [], settings: { bannerEnabled: false, bannerText: '' } };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

app.get('/admin', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com; style-src 'self' 'unsafe-inline';");
  if (getValidSession(req)) {
    return res.sendFile(path.join(__dirname, 'admin-studio.html'));
  }
  return res.sendFile(path.join(__dirname, 'admin-login.html'));
});

app.get('/api/admin/csrf', requireAdmin, (req, res) => {
  const sess = getValidSession(req);
  res.json({ csrfToken: sess.csrfToken });
});

app.post('/api/admin/login', (req, res) => {
  if (!ADMIN_PASSWORD) {
    return res.status(503).json({ error: 'Set VEDORA_ADMIN_PASSWORD in your environment before logging in.' });
  }
  const ip = req.ip || 'unknown';
  const record = loginAttempts.get(ip) || { count: 0, lockedUntil: 0 };
  if (Date.now() < record.lockedUntil) {
    return res.status(429).json({ error: 'Too many failed attempts. Try again in 15 minutes.' });
  }

  const submitted = String((req.body && req.body.password) || '');
  if (!timingSafeMatch(submitted, ADMIN_PASSWORD)) {
    record.count += 1;
    if (record.count >= MAX_LOGIN_ATTEMPTS) {
      record.lockedUntil = Date.now() + LOCKOUT_MS;
    }
    loginAttempts.set(ip, record);
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  loginAttempts.delete(ip);
  const token = crypto.randomBytes(32).toString('hex');
  const csrfToken = crypto.randomBytes(24).toString('hex');
  sessions.set(token, { csrfToken, expiresAt: Date.now() + SESSION_TTL_MS });

  const secureFlag = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `vedora_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=7200${secureFlag}`);
  return res.json({ authenticated: true });
});

app.post('/api/admin/logout', (req, res) => {
  const sess = getValidSession(req);
  if (sess) sessions.delete(sess.token);
  res.setHeader('Set-Cookie', 'vedora_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');
  res.json({ authenticated: false });
});

// Public read endpoints
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.get('/api/projects', (_req, res) => res.json(readDB().projects));
app.get('/api/reviews', (_req, res) => res.json(readDB().reviews.filter(r => r.status === 'approved')));
app.get('/api/settings', (_req, res) => res.json(readDB().settings));

// Public submission endpoints (Rate Limited)
app.post('/api/inquiries', rateLimitPublicPost, (req, res) => {
  const db = readDB();
  const inquiry = {
    id: 'inq-' + Date.now(),
    name: String(req.body.name || '').slice(0, 120),
    email: String(req.body.email || '').slice(0, 160),
    phone: String(req.body.phone || '').slice(0, 40),
    company: String(req.body.company || '').slice(0, 120),
    details: String(req.body.details || '').slice(0, 2000),
    status: 'New',
    createdAt: new Date().toISOString()
  };
  db.inquiries.unshift(inquiry);
  writeDB(db);
  res.status(201).json({ received: true });
});

app.post('/api/reviews', rateLimitPublicPost, (req, res) => {
  const db = readDB();
  const review = {
    id: 'rev-' + Date.now(),
    name: String(req.body.name || '').slice(0, 120),
    relation: String(req.body.relation || '').slice(0, 100),
    rating: Math.min(5, Math.max(1, Number(req.body.rating) || 5)),
    title: String(req.body.title || '').slice(0, 100),
    body: String(req.body.body || '').slice(0, 1000),
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  db.reviews.unshift(review);
  writeDB(db);
  res.status(201).json({ received: true, status: 'pending' });
});

// Protected Admin-Only Endpoints (Session + CSRF verified)
app.post('/api/projects', requireAdmin, (req, res) => {
  const db = readDB();
  const project = {
    id: 'proj-' + Date.now(),
    title: String(req.body.title || '').slice(0, 160),
    category: String(req.body.category || 'WEB DEVELOPMENT').slice(0, 60),
    description: String(req.body.description || '').slice(0, 2000),
    tech: Array.isArray(req.body.tech) ? req.body.tech.slice(0, 12).map(t => String(t).slice(0, 40)) : [],
    typeLabel: String(req.body.typeLabel || 'Custom Build').slice(0, 60),
    url: sanitizeSafeUrl(req.body.url),
    image: sanitizeSafeUrl(req.body.image) || '/assets/software-web-studio.jpg',
    createdAt: new Date().toISOString()
  };
  db.projects.unshift(project);
  writeDB(db);
  res.status(201).json(project);
});

app.delete('/api/projects/:id', requireAdmin, (req, res) => {
  const db = readDB();
  db.projects = db.projects.filter(p => p.id !== req.params.id);
  writeDB(db);
  res.json({ deleted: req.params.id });
});

app.get('/api/inquiries', requireAdmin, (_req, res) => res.json(readDB().inquiries));
app.get('/api/admin/reviews', requireAdmin, (_req, res) => res.json(readDB().reviews));

app.patch('/api/reviews/:id/status', requireAdmin, (req, res) => {
  const db = readDB();
  const rev = db.reviews.find(r => r.id === req.params.id);
  if (!rev) return res.status(404).json({ error: 'Not found' });
  rev.status = req.body.status === 'approved' ? 'approved' : 'rejected';
  writeDB(db);
  res.json(rev);
});

app.put('/api/settings', requireAdmin, (req, res) => {
  const db = readDB();
  db.settings = {
    bannerEnabled: Boolean(req.body.bannerEnabled),
    bannerText: String(req.body.bannerText || '').slice(0, 240)
  };
  writeDB(db);
  res.json(db.settings);
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => console.log(`VEDORA Hardened Backend running on http://localhost:${PORT}`));
}
export default app;
