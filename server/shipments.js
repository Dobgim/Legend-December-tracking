// Shipment storage: maps between database rows and the API's JSON shape,
// and validates everything the admin sends before it reaches the database.

import { query } from './db.js';

const TEXT_FIELDS = {
  service: 'service',
  origin: 'origin',
  destination: 'destination',
  eta: 'eta',
  weight: 'weight',
  status: 'status',
  shipperName: 'shipper_name',
  shipperPhone: 'shipper_phone',
  shipperEmail: 'shipper_email',
  shipperAddress: 'shipper_address',
  receiverName: 'receiver_name',
  receiverPhone: 'receiver_phone',
  receiverEmail: 'receiver_email',
  receiverAddress: 'receiver_address',
  shipDate: 'ship_date',
  deliveryTime: 'delivery_time',
  pieceType: 'piece_type',
  description: 'description',
  holdNote: 'hold_note',
};

const MAX_TEXT = 2000;
const MAX_EVENTS = 200;
const MAX_PAYMENTS = 200;
export const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{2,63}$/;

export class ValidationError extends Error {}

const str = (v, max = MAX_TEXT) => String(v ?? '').trim().slice(0, max);
const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

function cleanEvents(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, MAX_EVENTS).map((e) => ({
    time: str(e?.time, 100),
    title: str(e?.title, 300),
    loc: str(e?.loc, 300),
  }));
}

function cleanPayments(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, MAX_PAYMENTS).map((p) => ({
    id: str(p?.id, 64),
    date: str(p?.date, 40),
    amount: Math.max(0, num(p?.amount)),
    method: str(p?.method, 100),
    note: str(p?.note, 500),
  }));
}

function cleanMovement(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const since = raw.since ? str(raw.since, 40) : null;
  return {
    km: Math.max(0, num(raw.km)),
    since: since && !Number.isNaN(Date.parse(since)) ? since : null,
    kmh: Math.max(0, num(raw.kmh)),
  };
}

/** Validates an incoming shipment and returns database column values. */
export function toRow(input) {
  if (!input || typeof input !== 'object') throw new ValidationError('Shipment data is missing.');
  const id = str(input.id, 64);
  if (!ID_PATTERN.test(id)) throw new ValidationError('Tracking ID must be 3–64 letters, numbers, dashes or underscores.');
  const row = { id };
  for (const [key, column] of Object.entries(TEXT_FIELDS)) row[column] = str(input[key]);
  row.status = row.status.toUpperCase() || 'PENDING';
  // The hold note only applies while the shipment is on hold.
  row.hold_note = row.status === 'ON HOLD' ? str(input.holdNote, 300) : '';
  row.invoice_total = Math.max(0, num(input.invoiceTotal));
  row.payments = JSON.stringify(cleanPayments(input.payments));
  row.events = JSON.stringify(cleanEvents(input.events));
  const movement = cleanMovement(input.movement);
  row.movement = movement ? JSON.stringify(movement) : null;
  return row;
}

const parseJson = (v, fallback) => {
  if (v == null) return fallback;
  if (typeof v !== 'string') return v;
  try {
    return JSON.parse(v);
  } catch {
    return fallback;
  }
};

/** Converts a database row into the shape the website uses. */
export function fromRow(r) {
  const out = { id: r.id };
  for (const [key, column] of Object.entries(TEXT_FIELDS)) out[key] = r[column] ?? '';
  out.invoiceTotal = num(r.invoice_total);
  out.payments = parseJson(r.payments, []);
  out.events = parseJson(r.events, []);
  const movement = parseJson(r.movement, null);
  if (movement) out.movement = movement;
  out.createdAt = r.created_at ? new Date(r.created_at).toISOString() : null;
  out.updatedAt = r.updated_at ? new Date(r.updated_at).toISOString() : null;
  return out;
}

export async function listShipments() {
  const { rows } = await query('SELECT * FROM shipments ORDER BY created_at DESC');
  return rows.map(fromRow);
}

export async function findShipment(id) {
  const clean = str(id, 64);
  if (!clean) return null;
  const { rows } = await query('SELECT * FROM shipments WHERE lower(id) = lower($1) LIMIT 1', [clean]);
  return rows[0] ? fromRow(rows[0]) : null;
}

const COLUMNS = ['id', ...Object.values(TEXT_FIELDS), 'invoice_total', 'payments', 'events', 'movement'];

/** Inserts or updates a shipment. Returns the stored shipment. */
export async function upsertShipment(input, { createdAt } = {}) {
  const row = toRow(input);
  // Keep the original spelling of an existing ID when it is edited.
  const existing = await findShipment(row.id);
  if (existing) row.id = existing.id;

  const cols = [...COLUMNS];
  const values = cols.map((c) => row[c]);
  if (createdAt && !Number.isNaN(Date.parse(createdAt))) {
    cols.push('created_at');
    values.push(new Date(createdAt).toISOString());
  }
  const placeholders = cols.map((c, i) => (['payments', 'events', 'movement'].includes(c) ? `$${i + 1}::jsonb` : `$${i + 1}`));
  const updates = cols.filter((c) => c !== 'id' && c !== 'created_at').map((c) => `${c} = EXCLUDED.${c}`);

  const { rows } = await query(
    `INSERT INTO shipments (${cols.join(', ')}) VALUES (${placeholders.join(', ')})
     ON CONFLICT (id) DO UPDATE SET ${updates.join(', ')}, updated_at = now()
     RETURNING *`,
    values,
  );
  return fromRow(rows[0]);
}

export async function removeShipment(id) {
  const { rows } = await query('DELETE FROM shipments WHERE lower(id) = lower($1) RETURNING id', [str(id, 64)]);
  return rows.length > 0;
}
