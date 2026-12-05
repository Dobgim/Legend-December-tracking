// Prestige Cargo Logistics API (Express). Runs as a Vercel serverless function
// through api/index.js, and as a normal Node server locally (server/dev.js).

import express from 'express';
import {
  changePassword,
  checkCredentials,
  clearCookie,
  clearFailures,
  createSession,
  getCookie,
  isLocked,
  passwordProblem,
  recordFailure,
  requireAdmin,
  sessionCookie,
  validSession,
  COOKIE_NAME,
} from './auth.js';
import { getDb } from './db.js';
import { findShipment, listShipments, removeShipment, upsertShipment, ValidationError } from './shipments.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', true);
app.use(express.json({ limit: '1mb' }));

app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  res.set('X-Content-Type-Options', 'nosniff');
  next();
});

// Block cross-site requests that change data (defence in depth next to SameSite cookies).
app.use('/api', (req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.headers.origin;
  if (origin) {
    const host = req.headers['x-forwarded-host'] || req.headers.host;
    try {
      if (new URL(origin).host !== host) return res.status(403).json({ error: 'Cross-site request blocked.' });
    } catch {
      return res.status(403).json({ error: 'Cross-site request blocked.' });
    }
  }
  if (req.method !== 'DELETE' && !req.is('application/json')) {
    return res.status(415).json({ error: 'Expected JSON.' });
  }
  next();
});

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// ---------- public ----------

app.get('/api/health', wrap(async (_req, res) => {
  await getDb();
  res.json({ ok: true });
}));

app.get('/api/track/:id', wrap(async (req, res) => {
  const shipment = await findShipment(req.params.id);
  if (!shipment) return res.status(404).json({ error: 'Shipment not found.' });
  delete shipment.createdAt;
  delete shipment.updatedAt;
  res.json({ shipment });
}));

// ---------- admin auth ----------

app.post('/api/auth/login', wrap(async (req, res) => {
  const key = `ip:${req.ip || 'unknown'}`;
  const lockedUntil = await isLocked(key);
  if (lockedUntil) {
    const minutes = Math.max(1, Math.ceil((lockedUntil.getTime() - Date.now()) / 60000));
    return res.status(429).json({ error: `Too many failed attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.` });
  }
  const { username, password } = req.body || {};
  const ok = await checkCredentials(username, password);
  if (!ok) {
    await recordFailure(key);
    return res.status(401).json({ error: 'Invalid username or password.' });
  }
  await clearFailures(key);
  const user = String(username).trim().toLowerCase();
  res.set('Set-Cookie', sessionCookie(createSession(user), req));
  res.json({ ok: true, user });
}));

app.post('/api/auth/logout', (req, res) => {
  res.set('Set-Cookie', clearCookie());
  res.json({ ok: true });
});

app.get('/api/auth/session', wrap(async (req, res) => {
  const session = await validSession(getCookie(req, COOKIE_NAME));
  res.json({ authenticated: Boolean(session), user: session?.sub ?? null });
}));

app.post('/api/auth/password', requireAdmin, wrap(async (req, res) => {
  const key = `pw:${req.ip || 'unknown'}`;
  const lockedUntil = await isLocked(key);
  if (lockedUntil) {
    const minutes = Math.max(1, Math.ceil((lockedUntil.getTime() - Date.now()) / 60000));
    return res.status(429).json({ error: `Too many wrong attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.` });
  }
  const { currentPassword, newPassword } = req.body || {};
  if (!(await checkCredentials(req.admin.sub, currentPassword))) {
    await recordFailure(key);
    return res.status(400).json({ error: 'Your current password is incorrect.' });
  }
  await clearFailures(key);
  const problem = passwordProblem(newPassword);
  if (problem) return res.status(400).json({ error: problem });
  if (newPassword === currentPassword) return res.status(400).json({ error: 'The new password must be different from the current one.' });

  await changePassword(newPassword);
  // Other devices are signed out; this one gets a fresh session.
  res.set('Set-Cookie', sessionCookie(createSession(req.admin.sub), req));
  res.json({ ok: true });
}));

// ---------- admin shipments ----------

app.get('/api/shipments', requireAdmin, wrap(async (_req, res) => {
  res.json({ shipments: await listShipments() });
}));

app.get('/api/shipments/:id', requireAdmin, wrap(async (req, res) => {
  const shipment = await findShipment(req.params.id);
  if (!shipment) return res.status(404).json({ error: 'Shipment not found.' });
  res.json({ shipment });
}));

app.post('/api/shipments', requireAdmin, wrap(async (req, res) => {
  if (await findShipment(req.body?.id)) return res.status(409).json({ error: 'A shipment with this tracking ID already exists.' });
  res.status(201).json({ shipment: await upsertShipment(req.body) });
}));

app.put('/api/shipments/:id', requireAdmin, wrap(async (req, res) => {
  const body = { ...req.body, id: req.params.id };
  res.json({ shipment: await upsertShipment(body) });
}));

app.delete('/api/shipments/:id', requireAdmin, wrap(async (req, res) => {
  const removed = await removeShipment(req.params.id);
  if (!removed) return res.status(404).json({ error: 'Shipment not found.' });
  res.json({ ok: true });
}));

// ---------- errors ----------

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found.' }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err instanceof ValidationError) return res.status(400).json({ error: err.message });
  if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' });
  if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'Request is too large.' });
  console.error('[api]', err);
  const configError = /DATABASE_URL|SESSION_SECRET|ADMIN_/.test(err?.message || '');
  res.status(500).json({ error: configError ? err.message : 'Server error. Please try again.' });
});

export default app;
