// Imports shipments exported from the old database into the new one.
//   npm run db:import -- path/to/shipments.csv   (or .json)
// Accepts the old table's columns (shipper_name, events, created_at, ...).
// Existing tracking IDs are updated, new ones are added. Uses DATABASE_URL
// from .env, or the local development database when it is not set.

import '../server/env.js';
import { readFileSync } from 'node:fs';
import { upsertShipment } from '../server/shipments.js';

const file = process.argv[2];
if (!file) {
  console.error('Usage: npm run db:import -- <shipments.csv | shipments.json>');
  process.exit(1);
}

function parseCsv(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((v) => v !== '')) rows.push(row);
  const [header, ...body] = rows;
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), r[i] ?? ''])));
}

const json = (v, fallback) => {
  if (v == null || v === '') return fallback;
  if (typeof v !== 'string') return v;
  try { return JSON.parse(v); } catch { return fallback; }
};

/** Old rows kept the map position and invoice as hidden entries in `events`. */
function fromOldRow(r) {
  const events = [];
  let movement, invoiceTotal = Number(r.invoice_total ?? r.invoiceTotal ?? 0) || 0;
  let payments = json(r.payments, []);
  for (const e of json(r.events, [])) {
    if (e && typeof e === 'object' && '__movement' in e) movement = e.__movement;
    else if (e && typeof e === 'object' && '__invoice' in e) {
      invoiceTotal = Number(e.__invoice?.total) || 0;
      payments = Array.isArray(e.__invoice?.payments) ? e.__invoice.payments : [];
    } else events.push(e);
  }
  const pick = (snake, camel) => r[snake] ?? r[camel] ?? '';
  return {
    id: r.id,
    service: r.service ?? '',
    origin: r.origin ?? '',
    destination: r.destination ?? '',
    eta: r.eta ?? '',
    weight: r.weight ?? '',
    status: r.status ?? 'PENDING',
    shipperName: pick('shipper_name', 'shipperName'),
    shipperPhone: pick('shipper_phone', 'shipperPhone'),
    shipperEmail: pick('shipper_email', 'shipperEmail'),
    shipperAddress: pick('shipper_address', 'shipperAddress'),
    receiverName: pick('receiver_name', 'receiverName'),
    receiverPhone: pick('receiver_phone', 'receiverPhone'),
    receiverEmail: pick('receiver_email', 'receiverEmail'),
    receiverAddress: pick('receiver_address', 'receiverAddress'),
    shipDate: pick('ship_date', 'shipDate'),
    deliveryTime: pick('delivery_time', 'deliveryTime'),
    pieceType: pick('piece_type', 'pieceType'),
    description: r.description ?? '',
    invoiceTotal,
    payments,
    events,
    movement: movement ?? json(r.movement, undefined),
    createdAt: r.created_at ?? r.createdAt,
  };
}

const text = readFileSync(file, 'utf8').replace(/^﻿/, '');
const records = file.toLowerCase().endsWith('.json') ? JSON.parse(text) : parseCsv(text);
if (!Array.isArray(records)) throw new Error('Expected a list of shipments.');

let ok = 0, failed = 0;
for (const r of records) {
  const s = fromOldRow(r);
  try {
    await upsertShipment(s, { createdAt: s.createdAt });
    ok++;
  } catch (err) {
    failed++;
    console.error(`  skipped ${r.id || '(no id)'}: ${err.message}`);
  }
}
console.log(`Imported ${ok} shipment${ok === 1 ? '' : 's'}${failed ? `, ${failed} skipped` : ''}.`);
process.exit(failed && !ok ? 1 : 0);
