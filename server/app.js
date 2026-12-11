// Prestige Cargo Logistics API (Express). Runs as a Vercel serverless function
// through api/index.js, and as a normal Node server locally (server/dev.js).

import { randomUUID } from 'node:crypto';
import express from 'express';
import {
  clearCustomerCookie,
  changePassword,
  checkCredentials,
  clearCookie,
  clearFailures,
  createCustomerSession,
  createSession,
  customerSessionCookie,
  CUSTOMER_COOKIE_NAME,
  getCookie,
  hashPassword,
  isLocked,
  passwordProblem,
  recordFailure,
  requireAdmin,
  sessionCookie,
  validSession,
  validCustomerSession,
  verifyPassword,
  COOKIE_NAME,
} from './auth.js';
import { getDb } from './db.js';
import { escapeHtml, isEmail, mailbox, mailConfigured, sendMail } from './mail.js';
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

// ---------- customer accounts ----------

app.post('/api/customer/signup', wrap(async (req, res) => {
  const key = `customer-signup:${req.ip || 'unknown'}`;
  const lockedUntil = await isLocked(key);
  if (lockedUntil) {
    const minutes = Math.max(1, Math.ceil((lockedUntil.getTime() - Date.now()) / 60000));
    return res.status(429).json({ error: `Too many signup attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.` });
  }
  await recordFailure(key);

  const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = req.body?.password;
  if (!fullName || fullName.length > 120 || !isEmail(email)) {
    return res.status(400).json({ error: 'Enter your name and a valid email address.' });
  }
  const problem = passwordProblem(password);
  if (problem) return res.status(400).json({ error: problem.replace('The new password', 'Your password') });

  const id = randomUUID();
  const session = createCustomerSession(id);
  const passwordHash = await hashPassword(password);
  const db = await getDb();
  const { rows } = await db.query(
    `INSERT INTO customers (id, full_name, email, password_hash)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (email) DO NOTHING
     RETURNING id, full_name AS "fullName", email`,
    [id, fullName, email, passwordHash],
  );
  const customer = rows[0];
  if (!customer) return res.status(409).json({ error: 'An account with this email already exists. Please sign in instead.' });

  res.set('Set-Cookie', customerSessionCookie(session, req));
  res.status(201).json({ ok: true, user: customer });
}));

app.post('/api/customer/login', wrap(async (req, res) => {
  const key = `customer-login:${req.ip || 'unknown'}`;
  const lockedUntil = await isLocked(key);
  if (lockedUntil) {
    const minutes = Math.max(1, Math.ceil((lockedUntil.getTime() - Date.now()) / 60000));
    return res.status(429).json({ error: `Too many failed attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.` });
  }

  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const db = await getDb();
  const { rows } = await db.query(
    'SELECT id, full_name AS "fullName", email, password_hash FROM customers WHERE email = $1',
    [email],
  );
  const customer = rows[0];
  if (password.length > 200) {
    await recordFailure(key);
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  let passOk = false;
  if (customer) passOk = await verifyPassword(password, customer.password_hash);
  else await hashPassword(password || 'invalid-password');
  if (!customer || !passOk) {
    await recordFailure(key);
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  await clearFailures(key);
  res.set('Set-Cookie', customerSessionCookie(createCustomerSession(customer.id), req));
  res.json({ ok: true, user: { id: customer.id, fullName: customer.fullName, email: customer.email } });
}));

app.post('/api/customer/logout', (req, res) => {
  res.set('Set-Cookie', clearCustomerCookie());
  res.json({ ok: true });
});

app.get('/api/customer/session', wrap(async (req, res) => {
  const user = await validCustomerSession(getCookie(req, CUSTOMER_COOKIE_NAME));
  res.json({ authenticated: Boolean(user), user });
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

// ---------- email (company mailbox over SMTP) ----------

const notConfigured = (res) =>
  res.status(503).json({ error: 'Company email is not set up yet.', code: 'mail_not_configured' });

app.get('/api/email/status', requireAdmin, (_req, res) => {
  res.json({ configured: mailConfigured(), mailbox: mailConfigured() ? mailbox() : null });
});

/** Admin: send shipment notifications (up to 5 recipients per request). */
app.post('/api/email/send', requireAdmin, wrap(async (req, res) => {
  if (!mailConfigured()) return notConfigured(res);
  const messages = Array.isArray(req.body?.messages) ? req.body.messages.slice(0, 5) : [];
  if (!messages.length) return res.status(400).json({ error: 'No messages to send.' });
  const results = [];
  for (const m of messages) {
    const to = String(m?.to || '').trim();
    if (!isEmail(to)) {
      results.push({ to, success: false, reason: 'Invalid email address' });
      continue;
    }
    try {
      await sendMail({
        to,
        toName: String(m.toName || '').slice(0, 120),
        subject: String(m.subject || '').slice(0, 200),
        html: String(m.html || '').slice(0, 200_000),
      });
      results.push({ to, success: true });
    } catch (err) {
      results.push({ to, success: false, reason: err.message });
    }
  }
  res.json({ results });
}));

/** Admin: send a test message to the company mailbox itself. */
app.post('/api/email/test', requireAdmin, wrap(async (_req, res) => {
  if (!mailConfigured()) return notConfigured(res);
  try {
    await sendMail({
      to: mailbox(),
      subject: 'Test email from your website',
      html: '<p>This is a test from the Prestige Cargo Logistics admin dashboard.</p><p>Your website can send email from this mailbox.</p>',
    });
    res.json({ ok: true, mailbox: mailbox() });
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
}));

/** Public: contact form. Delivered to the company mailbox; replying answers the visitor. */
app.post('/api/contact', wrap(async (req, res) => {
  const b = req.body || {};
  if (b.botcheck) return res.json({ ok: true }); // spam bot filled the hidden field
  if (!mailConfigured()) return notConfigured(res);

  const key = `contact:${req.ip || 'unknown'}`;
  if (await isLocked(key)) return res.status(429).json({ error: 'Too many messages from your connection. Please try again later.' });

  const field = (v, max) => String(v ?? '').trim().slice(0, max);
  const first = field(b.first_name, 80);
  const last = field(b.last_name, 80);
  const email = field(b.email, 254);
  const phone = field(b.phone, 40);
  const topic = field(b.inquiry_type, 80);
  const message = field(b.message, 5000);
  if (!first || !isEmail(email) || !message) {
    return res.status(400).json({ error: 'Please fill in your name, a valid email address and a message.' });
  }
  await recordFailure(key); // counts submissions: 5 per 15 minutes per connection

  const row = (k, v) =>
    `<tr><td style="padding:8px 12px;color:#6b7893;font-weight:600;width:140px;">${k}</td><td style="padding:8px 12px;color:#0c1322;">${escapeHtml(v || '--')}</td></tr>`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:600px;">
    <h2 style="color:#0c1322;margin:0 0 12px;">New message from the website</h2>
    <table style="border-collapse:collapse;width:100%;background:#faf8f4;border-radius:10px;">
      ${row('Name', `${first} ${last}`.trim())}${row('Email', email)}${row('Phone', phone)}${row('Topic', topic)}
    </table>
    <p style="white-space:pre-wrap;color:#1c2740;line-height:1.6;margin-top:16px;">${escapeHtml(message)}</p>
    <p style="color:#98a3b8;font-size:12px;margin-top:20px;">Reply to this email to answer ${escapeHtml(first)} directly.</p>
  </div>`;

  try {
    await sendMail({
      to: mailbox(),
      subject: `Website enquiry${topic ? ` (${topic})` : ''}: ${first} ${last}`.trim(),
      html,
      replyTo: { name: `${first} ${last}`.trim(), address: email },
    });
    res.json({ ok: true });
  } catch (err) {
    console.error('[contact]', err.message);
    res.status(502).json({ error: 'Your message could not be sent. Please email us directly or use the live chat.' });
  }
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
