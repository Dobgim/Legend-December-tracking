// Sends email from the company mailbox (info@prestigecargologistics.com) over SMTP.
//
// Environment variables (set in Vercel, never in the code):
//   SMTP_USER   the mailbox address, e.g. info@prestigecargologistics.com
//   SMTP_PASS   that mailbox's password
//   SMTP_HOST   optional, default smtp.hostinger.com
//   SMTP_PORT   optional, default 465 (SSL). Use 587 for STARTTLS.
//   MAIL_FROM_NAME  optional, default "Prestige Cargo Logistics"

import nodemailer from 'nodemailer';

let transporter = null;

export function mailConfigured() {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
}

export function mailbox() {
  return (process.env.SMTP_USER || '').trim();
}

function getTransporter() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT || 465);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.hostinger.com',
      port,
      secure: port === 465,
      auth: { user: mailbox(), pass: process.env.SMTP_PASS },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });
  }
  return transporter;
}

const fromHeader = () => ({ name: process.env.MAIL_FROM_NAME || 'Prestige Cargo Logistics', address: mailbox() });

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;
export const isEmail = (v) => typeof v === 'string' && v.length <= 254 && EMAIL_RE.test(v.trim());

/** Sends one message from the company mailbox. Throws with a readable message on failure. */
export async function sendMail({ to, toName, subject, html, text, replyTo }) {
  if (!mailConfigured()) {
    const err = new Error('Company email is not set up yet (SMTP_USER / SMTP_PASS).');
    err.code = 'MAIL_NOT_CONFIGURED';
    throw err;
  }
  try {
    const info = await getTransporter().sendMail({
      from: fromHeader(),
      to: toName ? { name: toName, address: to } : to,
      replyTo: replyTo || mailbox(),
      subject,
      html,
      text,
    });
    return { messageId: info.messageId };
  } catch (err) {
    transporter = null; // reconnect next time
    const msg =
      err.code === 'EAUTH'
        ? 'The email server rejected the mailbox login. Check SMTP_USER and SMTP_PASS.'
        : err.code === 'ETIMEDOUT' || err.code === 'ECONNECTION' || err.code === 'ESOCKET'
          ? 'Could not reach the email server. Check SMTP_HOST and SMTP_PORT.'
          : err.message || 'Email could not be sent.';
    const wrapped = new Error(msg);
    wrapped.code = err.code;
    throw wrapped;
  }
}

export const escapeHtml = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
