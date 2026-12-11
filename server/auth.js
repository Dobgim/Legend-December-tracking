// Admin authentication: one administrator account defined in environment
// variables, password stored only as a scrypt hash, session kept in a signed
// HttpOnly cookie. Failed logins are throttled per IP address in the database.

import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { query } from './db.js';

const scrypt = promisify(scryptCb);

export const COOKIE_NAME = 'pcl_admin_session';
export const CUSTOMER_COOKIE_NAME = 'pcl_customer_session';
const SESSION_HOURS = 12;
const MAX_FAILURES = 5;
const WINDOW_MINUTES = 15;
const LOCK_MINUTES = 15;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error('SESSION_SECRET must be set to a random string of at least 32 characters.');
  return s;
}

// ---------- password hashing ----------

/** Creates a hash string: scrypt$N$r$p$salt$hash (base64url). */
export async function hashPassword(password) {
  const N = 16384, r = 8, p = 1;
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 64, { N, r, p });
  return ['scrypt', N, r, p, salt.toString('base64url'), Buffer.from(key).toString('base64url')].join('$');
}

export async function verifyPassword(password, stored) {
  const parts = String(stored || '').split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const [, N, r, p, saltB64, hashB64] = parts;
  const expected = Buffer.from(hashB64, 'base64url');
  const key = await scrypt(password, Buffer.from(saltB64, 'base64url'), expected.length, {
    N: Number(N),
    r: Number(r),
    p: Number(p),
  });
  return timingSafeEqual(Buffer.from(key), expected);
}

function safeEqual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}

// ---------- stored admin password ----------
//
// The password set from the admin dashboard is stored (hashed) in the
// admin_settings table. Until it is changed there, ADMIN_PASSWORD_HASH from the
// environment is used. `npm run admin:reset-password` removes the stored one.

export const MIN_PASSWORD_LENGTH = 10;

async function getSetting(key) {
  const { rows } = await query('SELECT value FROM admin_settings WHERE key = $1', [key]);
  return rows[0]?.value ?? null;
}

async function setSetting(key, value) {
  await query(
    `INSERT INTO admin_settings (key, value, updated_at) VALUES ($1, $2, now())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [key, value],
  );
}

function adminUser() {
  return (process.env.ADMIN_USERNAME || '').trim().toLowerCase();
}

async function currentPasswordHash() {
  return (await getSetting('password_hash')) || process.env.ADMIN_PASSWORD_HASH || '';
}

/** Checks a username/password pair against ADMIN_USERNAME and the current password. */
export async function checkCredentials(username, password) {
  const expectedUser = adminUser();
  const hash = await currentPasswordHash();
  if (!expectedUser || !hash) throw new Error('Admin login is not configured (ADMIN_USERNAME / ADMIN_PASSWORD_HASH).');
  // Always run the hash check so timing does not reveal whether the username was right.
  const passOk = await verifyPassword(String(password || ''), hash);
  const userOk = safeEqual(String(username || '').trim().toLowerCase(), expectedUser);
  return passOk && userOk;
}

/** Validates a proposed new password. Returns an error message or null. */
export function passwordProblem(password) {
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    return `The new password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  if (password.length > 200) return 'The new password is too long (200 characters at most).';
  if (password.trim() !== password) return 'The new password cannot start or end with a space.';
  return null;
}

/** Stores a new password and signs out every other session. */
export async function changePassword(newPassword) {
  await setSetting('password_hash', await hashPassword(newPassword));
  await setSetting('sessions_valid_from', String(Date.now()));
}

// ---------- sessions ----------

function sign(data) {
  return createHmac('sha256', secret()).update(data).digest('base64url');
}

export function createSession(username) {
  const now = Date.now();
  const payload = Buffer.from(
    JSON.stringify({ sub: username, iat: now, exp: now + SESSION_HOURS * 3600_000, n: randomBytes(8).toString('hex') }),
  ).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function createCustomerSession(customerId) {
  const now = Date.now();
  const payload = Buffer.from(
    JSON.stringify({ sub: customerId, iat: now, exp: now + SESSION_HOURS * 3600_000, n: randomBytes(8).toString('hex') }),
  ).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

function readCustomerSession(token) {
  if (!token || typeof token !== 'string') return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig || !safeEqual(sig, sign(payload))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (typeof data.exp !== 'number' || data.exp < Date.now() || typeof data.sub !== 'string') return null;
    return data;
  } catch {
    return null;
  }
}

export async function validCustomerSession(token) {
  const data = readCustomerSession(token);
  if (!data) return null;
  const { rows } = await query('SELECT id, full_name AS "fullName", email FROM customers WHERE id = $1', [data.sub]);
  return rows[0] ?? null;
}

/** Checks the cookie's signature, expiry and username (no database access). */
export function readSession(token) {
  if (!token || typeof token !== 'string') return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig || !safeEqual(sig, sign(payload))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (typeof data.exp !== 'number' || data.exp < Date.now()) return null;
    if (data.sub !== adminUser()) return null; // username changed: old sessions end
    return data;
  } catch {
    return null;
  }
}

/** Full check: also rejects sessions started before the last password change. */
export async function validSession(token) {
  const data = readSession(token);
  if (!data) return null;
  const validFrom = Number(await getSetting('sessions_valid_from')) || 0;
  if (typeof data.iat !== 'number' || data.iat < validFrom) return null;
  return data;
}

export function sessionCookie(token, req) {
  const secure = req.secure || req.headers['x-forwarded-proto'] === 'https' || process.env.VERCEL ? '; Secure' : '';
  return `${COOKIE_NAME}=${token}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${SESSION_HOURS * 3600}${secure}`;
}

export function clearCookie() {
  return `${COOKIE_NAME}=; Path=/api; HttpOnly; SameSite=Strict; Max-Age=0`;
}

export function customerSessionCookie(token, req) {
  const secure = req.secure || req.headers['x-forwarded-proto'] === 'https' || process.env.VERCEL ? '; Secure' : '';
  return `${CUSTOMER_COOKIE_NAME}=${token}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${SESSION_HOURS * 3600}${secure}`;
}

export function clearCustomerCookie() {
  return `${CUSTOMER_COOKIE_NAME}=; Path=/api; HttpOnly; SameSite=Strict; Max-Age=0`;
}

export function getCookie(req, name) {
  const header = req.headers.cookie || '';
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > -1 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return null;
}

/** Express middleware: only signed-in admins get past. */
export async function requireAdmin(req, res, next) {
  try {
    const session = await validSession(getCookie(req, COOKIE_NAME));
    if (!session) return res.status(401).json({ error: 'Please sign in again.' });
    req.admin = session;
    next();
  } catch (err) {
    next(err);
  }
}

// ---------- login throttling ----------

export async function isLocked(key) {
  const { rows } = await query('SELECT locked_until FROM login_attempts WHERE key = $1', [key]);
  const until = rows[0]?.locked_until ? new Date(rows[0].locked_until) : null;
  return until && until > new Date() ? until : null;
}

export async function recordFailure(key) {
  await query(
    `INSERT INTO login_attempts (key, failures, window_start) VALUES ($1, 1, now())
     ON CONFLICT (key) DO UPDATE SET
       failures = CASE WHEN login_attempts.window_start < now() - interval '${WINDOW_MINUTES} minutes' THEN 1 ELSE login_attempts.failures + 1 END,
       window_start = CASE WHEN login_attempts.window_start < now() - interval '${WINDOW_MINUTES} minutes' THEN now() ELSE login_attempts.window_start END`,
    [key],
  );
  await query(
    `UPDATE login_attempts SET locked_until = now() + interval '${LOCK_MINUTES} minutes', failures = 0, window_start = now()
     WHERE key = $1 AND failures >= ${MAX_FAILURES}`,
    [key],
  );
}

export async function clearFailures(key) {
  await query('DELETE FROM login_attempts WHERE key = $1', [key]);
}
