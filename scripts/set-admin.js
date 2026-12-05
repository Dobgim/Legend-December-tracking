// Creates admin login settings.
//   npm run admin:set -- <username> [password]
// With no password a strong one is generated. Prints the values to put in
// .env (local) and in Vercel → Project → Settings → Environment Variables.

import { randomBytes } from 'node:crypto';
import { hashPassword } from '../server/auth.js';

const [username, given] = process.argv.slice(2);
if (!username) {
  console.error('Usage: npm run admin:set -- <username> [password]');
  process.exit(1);
}
if (given && given.length < 12) {
  console.error('Use a password of at least 12 characters.');
  process.exit(1);
}

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
const password = given || Array.from(randomBytes(20), (b) => alphabet[b % alphabet.length]).join('');
const hash = await hashPassword(password);

console.log(`
Admin username: ${username.toLowerCase()}
Admin password: ${password}

Environment variables:
ADMIN_USERNAME=${username.toLowerCase()}
ADMIN_PASSWORD_HASH=${hash}
SESSION_SECRET=${randomBytes(32).toString('base64url')}
`);
