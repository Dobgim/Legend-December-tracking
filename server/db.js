// Database access for the Prestige Cargo Logistics API.
//
// Production (Vercel): set DATABASE_URL to any PostgreSQL connection string
// (Neon via the Vercel Marketplace, Railway, Render, your own server, etc.).
// Local development without DATABASE_URL: an embedded PostgreSQL (PGlite)
// stores data in ./.data/pglite so the site works out of the box.

import pg from 'pg';

const SCHEMA = `
CREATE TABLE IF NOT EXISTS shipments (
  id               TEXT PRIMARY KEY,
  service          TEXT NOT NULL DEFAULT '',
  origin           TEXT NOT NULL DEFAULT '',
  destination      TEXT NOT NULL DEFAULT '',
  eta              TEXT NOT NULL DEFAULT '',
  weight           TEXT NOT NULL DEFAULT '',
  status           TEXT NOT NULL DEFAULT 'PENDING',
  shipper_name     TEXT NOT NULL DEFAULT '',
  shipper_phone    TEXT NOT NULL DEFAULT '',
  shipper_email    TEXT NOT NULL DEFAULT '',
  shipper_address  TEXT NOT NULL DEFAULT '',
  receiver_name    TEXT NOT NULL DEFAULT '',
  receiver_phone   TEXT NOT NULL DEFAULT '',
  receiver_email   TEXT NOT NULL DEFAULT '',
  receiver_address TEXT NOT NULL DEFAULT '',
  ship_date        TEXT NOT NULL DEFAULT '',
  delivery_time    TEXT NOT NULL DEFAULT '',
  piece_type       TEXT NOT NULL DEFAULT '',
  description      TEXT NOT NULL DEFAULT '',
  invoice_total    NUMERIC(14,2) NOT NULL DEFAULT 0,
  payments         JSONB NOT NULL DEFAULT '[]'::jsonb,
  events           JSONB NOT NULL DEFAULT '[]'::jsonb,
  movement         JSONB,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE shipments ADD COLUMN IF NOT EXISTS hold_note TEXT NOT NULL DEFAULT '';
CREATE UNIQUE INDEX IF NOT EXISTS shipments_id_lower_idx ON shipments (lower(id));
CREATE INDEX IF NOT EXISTS shipments_created_at_idx ON shipments (created_at DESC);

CREATE TABLE IF NOT EXISTS admin_settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS login_attempts (
  key          TEXT PRIMARY KEY,
  failures     INTEGER NOT NULL DEFAULT 0,
  window_start TIMESTAMPTZ NOT NULL DEFAULT now(),
  locked_until TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS customers (
  id            TEXT PRIMARY KEY,
  full_name     TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
`;

/** @type {Promise<{ query: (text: string, params?: unknown[]) => Promise<{ rows: any[] }> }> | null} */
let clientPromise = null;

function sslOption(url) {
  if (/sslmode=disable/i.test(url) || /@(localhost|127\.0\.0\.1)[:/]/.test(url)) return false;
  return { rejectUnauthorized: false };
}

const isPostgresUrl = (v) => typeof v === 'string' && /^postgres(ql)?:\/\//i.test(v.trim());

/**
 * Finds the database connection string. Vercel's Neon/Postgres integrations
 * may name it DATABASE_URL, POSTGRES_URL, or add a custom prefix such as
 * STORAGE_DATABASE_URL, so all of those are accepted.
 */
export function findDatabaseUrl(env = process.env) {
  const preferred = ['DATABASE_URL', 'POSTGRES_URL', 'NEON_DATABASE_URL', 'POSTGRES_PRISMA_URL', 'DATABASE_URL_UNPOOLED', 'POSTGRES_URL_NON_POOLING'];
  for (const key of preferred) if (isPostgresUrl(env[key])) return env[key].trim();
  for (const [key, value] of Object.entries(env)) {
    if (/(DATABASE_URL|POSTGRES_URL)(_UNPOOLED|_NON_POOLING)?$/.test(key) && isPostgresUrl(value)) return value.trim();
  }
  return null;
}

/** pg handles TLS through the `ssl` option; drop URL flags that would override it. */
function cleanUrl(url) {
  try {
    const u = new URL(url);
    u.searchParams.delete('sslmode');
    u.searchParams.delete('channel_binding');
    return u.toString();
  } catch {
    return url;
  }
}

async function connect() {
  const url = findDatabaseUrl();
  if (url) {
    const pool = new pg.Pool({
      connectionString: cleanUrl(url),
      ssl: sslOption(url),
      max: 3,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 8_000,
    });
    await pool.query(SCHEMA);
    return pool;
  }

  if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
    throw new Error(
      'DATABASE_URL is not set. In Vercel, open Storage, connect a Neon Postgres database to this project (Production), then redeploy.',
    );
  }

  // Local development fallback: embedded Postgres saved on disk.
  const { PGlite } = await import('@electric-sql/pglite');
  const { mkdirSync } = await import('node:fs');
  const dir = process.env.PGLITE_DIR || './.data/pglite';
  mkdirSync(dir, { recursive: true });
  const db = new PGlite(dir);
  await db.exec(SCHEMA);
  console.log(`[db] DATABASE_URL not set, using local embedded database in ${dir}`);
  return { query: (text, params) => db.query(text, params) };
}

export function getDb() {
  if (!clientPromise) {
    clientPromise = connect().catch((err) => {
      clientPromise = null; // retry on the next request
      throw err;
    });
  }
  return clientPromise;
}

export async function query(text, params = []) {
  const db = await getDb();
  return db.query(text, params);
}
