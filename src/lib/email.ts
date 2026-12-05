// Shipment notifications and contact-form messages.
// Sent from the company mailbox through the site's API (/api/email, /api/contact).
// Until the mailbox login (SMTP_USER / SMTP_PASS) is set on the server, the
// previous Web3Forms service is used as a fallback so nothing is lost.
import { ADMIN_EMAIL, SITE_DOMAIN, WEB3FORMS_ACCESS_KEY } from './config';
import type { Shipment } from './types';

export interface EmailResult {
  role: string;
  email: string;
  success: boolean;
  reason?: string;
}

export interface FieldChange {
  field: string;
  from: string;
  to: string;
}

const esc = (v: unknown) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

type SendResult = { success: boolean; reason?: string };

async function postJson(url: string, body: unknown, timeoutMs = 20000): Promise<{ status: number; data: Record<string, unknown> }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'POST',
      signal: controller.signal,
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    });
    return { status: res.status, data: (await res.json().catch(() => ({}))) as Record<string, unknown> };
  } finally {
    clearTimeout(timer);
  }
}

/** Fallback used only while the company mailbox is not connected on the server. */
async function sendViaWeb3Forms(toEmail: string, toName: string, subject: string, html: string): Promise<SendResult> {
  if (!WEB3FORMS_ACCESS_KEY) return { success: false, reason: 'Company email is not set up yet' };
  try {
    const { data } = await postJson('https://api.web3forms.com/submit', {
      access_key: WEB3FORMS_ACCESS_KEY,
      email: toEmail,
      to: toEmail,
      name: toName,
      subject,
      message: html,
      from_name: 'Prestige Cargo Logistics',
      replyto: ADMIN_EMAIL,
    });
    return data.success ? { success: true } : { success: false, reason: String(data.message || 'Email failed') };
  } catch (err) {
    const e = err as Error;
    return { success: false, reason: e.name === 'AbortError' ? 'Email request timed out' : e.message || 'Network request failed' };
  }
}

async function send(toEmail: string, toName: string, subject: string, html: string): Promise<SendResult> {
  try {
    const { status, data } = await postJson('/api/email/send', { messages: [{ to: toEmail, toName, subject, html }] });
    if (status === 503 && data.code === 'mail_not_configured') return sendViaWeb3Forms(toEmail, toName, subject, html);
    if (status !== 200) return { success: false, reason: String(data.error || `Email failed (${status})`) };
    const r = (data.results as SendResult[] | undefined)?.[0];
    return r ? { success: r.success, reason: r.reason } : { success: false, reason: 'No response from the email server' };
  } catch (err) {
    const e = err as Error;
    return { success: false, reason: e.name === 'AbortError' ? 'Email request timed out' : e.message || 'Network request failed' };
  }
}

const trackingUrl = (id: string) => `${SITE_DOMAIN}/track?id=${encodeURIComponent(id)}`;

function row(label: string, value: string, last = false) {
  const b = last ? '' : 'border-bottom:1px solid #eef1f5;';
  return `<tr><td style="padding:9px 0;${b}font-weight:600;width:170px;color:#45536f;">${label}</td><td style="padding:9px 0;${b}color:#0c1322;">${value}</td></tr>`;
}

function pill(text: string, bg: string, color: string) {
  return `<span style="background:${bg};color:${color};padding:3px 12px;border-radius:20px;font-weight:700;font-size:12px;letter-spacing:.04em;">${esc(text)}</span>`;
}

function shell(kicker: string, inner: string, cta: string, url: string) {
  return `<div style="font-family:'Helvetica Neue',Arial,sans-serif;max-width:600px;margin:0 auto;background:#faf8f4;border-radius:18px;overflow:hidden;border:1px solid #e7e0d2;">
  <div style="background:#070b14;padding:34px 40px;">
    <div style="font-size:12px;letter-spacing:.24em;text-transform:uppercase;color:#ff8a3d;font-weight:700;margin-bottom:6px;">${kicker}</div>
    <div style="font-size:24px;font-weight:800;color:#ffffff;">PRESTIGE CARGO LOGISTICS</div>
    <div style="height:3px;width:56px;background:#ff6a13;border-radius:3px;margin-top:14px;"></div>
  </div>
  <div style="padding:34px 40px;">${inner}
    <div style="text-align:center;margin:28px 0;">
      <a href="${url}" style="display:inline-block;background:#ff6a13;color:#ffffff;font-weight:700;font-size:15px;padding:14px 34px;border-radius:999px;text-decoration:none;">${cta} &rarr;</a>
    </div>
    <p style="font-size:13px;color:#6b7893;text-align:center;margin:0;">Questions? Contact us at <a href="mailto:${ADMIN_EMAIL}" style="color:#e5520a;">${ADMIN_EMAIL}</a></p>
  </div>
  <div style="background:#0c1322;padding:16px 40px;text-align:center;">
    <p style="font-size:12px;color:#6b7893;margin:0;">&copy; ${new Date().getFullYear()} Prestige Cargo Logistics. All rights reserved.</p>
  </div>
</div>`;
}

function createdBody(name: string, role: string, s: Shipment) {
  const inner = `
    <p style="font-size:16px;color:#1c2740;margin:0 0 16px;">Dear <strong>${esc(name)}</strong>,</p>
    <p style="font-size:15px;color:#1c2740;margin:0 0 22px;">Your shipment has been <strong style="color:#16a34a;">successfully created</strong>. You are receiving this as the <em>${esc(role)}</em>.</p>
    <div style="background:#fff;border:1px solid #e4e8ef;border-radius:14px;padding:20px 24px;">
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        ${row('Tracking ID', `<strong style="font-family:monospace;">${esc(s.id)}</strong>`)}
        ${row('Service', esc(s.service || 'Standard'))}
        ${row('Origin', esc(s.origin || '--'))}
        ${row('Destination', esc(s.destination || '--'))}
        ${row('Weight', esc(s.weight || '--'))}
        ${row('ETA', esc(s.eta || 'TBD'))}
        ${row('Status', pill(s.status || 'PENDING', '#dcfce7', '#16a34a'), true)}
      </table>
    </div>
    <p style="font-size:13px;color:#6b7893;margin:18px 0 0;">You will receive updates whenever your shipment status changes.</p>`;
  return shell('Shipment Confirmation', inner, 'Track Your Shipment', trackingUrl(s.id));
}

function updatedBody(name: string, role: string, s: Shipment, oldStatus: string | null, summary: string | null) {
  const changes = summary
    ? `<div style="background:#fff4ec;border-left:4px solid #ff6a13;padding:14px 18px;border-radius:0 10px 10px 0;margin-bottom:20px;font-size:13px;color:#1c2740;white-space:pre-line;">${esc(summary)}</div>`
    : '';
  const inner = `
    <p style="font-size:16px;color:#1c2740;margin:0 0 16px;">Dear <strong>${esc(name)}</strong>,</p>
    <p style="font-size:15px;color:#1c2740;margin:0 0 18px;">Your shipment has been <strong style="color:#e5520a;">updated</strong>. You are receiving this as the <em>${esc(role)}</em>.</p>
    ${changes}
    <div style="background:#fff;border:1px solid #e4e8ef;border-radius:14px;padding:20px 24px;">
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        ${row('Tracking ID', `<strong style="font-family:monospace;">${esc(s.id)}</strong>`)}
        ${row('Origin', esc(s.origin || '--'))}
        ${row('Destination', esc(s.destination || '--'))}
        ${row('ETA', esc(s.eta || 'TBD'))}
        ${oldStatus ? row('Previous Status', pill(oldStatus, '#fee2e2', '#dc2626')) : ''}
        ${row('Current Status', pill(s.status || '--', '#dcfce7', '#16a34a'), true)}
      </table>
    </div>`;
  return shell('Shipment Update', inner, 'View Live Tracking', trackingUrl(s.id));
}

type Builder = (name: string, role: string) => string;

async function notifyAll(s: Shipment, subjects: { admin: string; shipper: string; receiver: string }, build: Builder) {
  const results: EmailResult[] = [];
  const admin = await send(ADMIN_EMAIL, 'Prestige Cargo Logistics Admin', subjects.admin, build('Admin', 'Admin'));
  results.push({ role: 'Admin', email: ADMIN_EMAIL, ...admin });

  if (s.shipperEmail.trim()) {
    const name = s.shipperName || 'Valued Client';
    const r = await send(s.shipperEmail.trim(), name, subjects.shipper, build(name, 'Shipper'));
    results.push({ role: 'Shipper', email: s.shipperEmail, ...r });
  }
  if (s.receiverEmail.trim()) {
    const name = s.receiverName || 'Valued Client';
    const r = await send(s.receiverEmail.trim(), name, subjects.receiver, build(name, 'Receiver'));
    results.push({ role: 'Receiver', email: s.receiverEmail, ...r });
  }
  return results;
}

export function notifyShipmentCreated(s: Shipment) {
  return notifyAll(
    s,
    {
      admin: `New Shipment Created — ${s.id}`,
      shipper: `Your Shipment Has Been Created — Tracking ID: ${s.id}`,
      receiver: `A Shipment Is On Its Way To You — Tracking ID: ${s.id}`,
    },
    (name, role) => createdBody(name, role, s),
  );
}

export function notifyShipmentUpdated(s: Shipment, changes: FieldChange[]) {
  const summary = changes.map((c) => `• ${c.field}: "${c.from}" to "${c.to}"`).join('\n');
  const oldStatus = changes.find((c) => c.field === 'Shipment Status')?.from ?? null;
  return notifyAll(
    s,
    {
      admin: `Shipment Updated — ${s.id} (${changes.length} change${changes.length !== 1 ? 's' : ''})`,
      shipper: `Your Shipment Has Been Updated — ${s.id}`,
      receiver: `Shipment Update — ${s.id}`,
    },
    (name, role) => updatedBody(name, role, s, oldStatus, summary),
  );
}

function reminderBody(s: Shipment) {
  const name = s.receiverName || 'Valued Client';
  const inner = `
    <p style="font-size:16px;color:#1c2740;margin:0 0 16px;">Dear <strong>${esc(name)}</strong>,</p>
    <p style="font-size:15px;color:#1c2740;margin:0 0 22px;">This is a friendly reminder about the shipment on its way to you from <strong>${esc(s.shipperName || 'your sender')}</strong>. Please make sure someone is available to receive it at the delivery address.</p>
    <div style="background:#fff;border:1px solid #e4e8ef;border-radius:14px;padding:20px 24px;">
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        ${row('Tracking ID', `<strong style="font-family:monospace;">${esc(s.id)}</strong>`)}
        ${row('From', esc(s.origin || '--'))}
        ${row('To', esc(s.destination || '--'))}
        ${row('Delivery address', esc(s.receiverAddress || '--'))}
        ${row('Expected delivery', esc([s.eta, s.deliveryTime].filter(Boolean).join(' ') || 'TBD'))}
        ${row('Current status', pill(s.status || 'PENDING', '#fff4ec', '#e5520a'), true)}
      </table>
    </div>
    <p style="font-size:13px;color:#6b7893;margin:18px 0 0;">You can follow your package live on the map at any time with the button below.</p>`;
  return shell('Delivery Reminder', inner, 'Track Your Shipment', trackingUrl(s.id));
}

/** Sends a delivery reminder to the shipment's receiver only. */
export async function sendReceiverReminder(s: Shipment): Promise<EmailResult> {
  const to = s.receiverEmail.trim();
  if (!to) return { role: 'Receiver', email: '', success: false, reason: 'No receiver email on this shipment' };
  const r = await send(to, s.receiverName || 'Valued Client', `Reminder: Your Shipment ${s.id} Is On Its Way`, reminderBody(s));
  return { role: 'Receiver', email: to, ...r };
}

export async function sendContactMessage(form: HTMLFormElement): Promise<boolean> {
  const fields = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
  try {
    const { status, data } = await postJson('/api/contact', fields);
    if (status === 200) return true;
    if (!(status === 503 && data.code === 'mail_not_configured')) return false;
  } catch {
    return false;
  }
  // Fallback while the company mailbox is not connected yet.
  if (!WEB3FORMS_ACCESS_KEY) return false;
  const data = new FormData(form);
  data.append('access_key', WEB3FORMS_ACCESS_KEY);
  data.append('from_name', 'Prestige Cargo Logistics Website');
  data.append('subject', 'New Contact Form Submission — Prestige Cargo Logistics');
  try {
    const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: data });
    const json = (await res.json()) as { success: boolean };
    return json.success;
  } catch {
    return false;
  }
}

/** Admin: is the company mailbox connected, and which address is it? */
export async function getEmailStatus(): Promise<{ configured: boolean; mailbox: string | null }> {
  const res = await fetch('/api/email/status', { credentials: 'same-origin' });
  if (!res.ok) throw new Error(`Status check failed (${res.status})`);
  return res.json();
}

/** Admin: sends a test email to the company mailbox. Returns an error message or null. */
export async function sendTestEmail(): Promise<string | null> {
  try {
    const { status, data } = await postJson('/api/email/test', {});
    return status === 200 ? null : String(data.error || `Test failed (${status})`);
  } catch (err) {
    return (err as Error).message || 'Test failed';
  }
}
