// Forgotten admin password? This removes the password set from the dashboard,
// so the login falls back to ADMIN_PASSWORD_HASH from the environment
// (create a new one with `npm run admin:set -- <username> "<password>"`).
//   npm run admin:reset-password
// Uses DATABASE_URL from .env, so put the live database URL there first.

import '../server/env.js';
import { query } from '../server/db.js';

await query("DELETE FROM admin_settings WHERE key = 'password_hash'");
await query("INSERT INTO admin_settings (key, value) VALUES ('sessions_valid_from', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()", [
  String(Date.now()),
]);
console.log('Dashboard password removed. Sign in with the password that matches ADMIN_PASSWORD_HASH.');
process.exit(0);
