# Prestige Cargo Logistics

Website and shipment-tracking system for **[prestigecargologistics.com](https://prestigecargologistics.com)**.

- **Frontend:** React 19, TypeScript, Tailwind CSS v4 (Vite)
- **Backend:** Node.js + Express API in `server/`, deployed as a Vercel serverless function (`api/index.js`)
- **Database:** PostgreSQL (any provider, set via `DATABASE_URL`)

## Run locally

```bash
npm install
cp .env.example .env              # then fill in the admin values (see below)
npm run dev                       # website http://localhost:5173, API http://localhost:4000
```

Without `DATABASE_URL`, local development uses a built-in embedded Postgres
saved in `.data/` so you can work without installing a database.

## Admin login

The admin portal lives at the private path set by `ADMIN_PATH` in
`src/lib/config.ts`. It is not linked from the public site.

There is one admin account, configured on the server only:

```bash
npm run admin:set -- <username>             # generates a strong password
npm run admin:set -- <username> "<password>" # or choose one (12+ characters)
```

Copy the printed `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH` and `SESSION_SECRET`
into `.env` and into Vercel. The password itself is never stored, only its
scrypt hash. Sessions are signed HttpOnly cookies that last 12 hours. After 5
wrong passwords from one IP address, login is locked for 15 minutes.

**Changing the password:** sign in and open **Security** in the admin sidebar.
Enter the current password and the new one (10+ characters). The new password
is stored hashed in the database and takes effect immediately; every other
signed-in device is signed out. No redeploy is needed.

**Forgot the password?** Put the live `DATABASE_URL` in `.env` and run
`npm run admin:reset-password`. Login then falls back to the password behind
`ADMIN_PASSWORD_HASH` in Vercel (create a new one with `npm run admin:set`).
Changing `SESSION_SECRET` signs everyone out.

## Deploy on Vercel

1. Import the GitHub repository in Vercel. Framework preset: **Vite** (read from `vercel.json`).
2. Create a database: Vercel → **Storage** → **Neon (Postgres)** → connect it to the
   project. This adds `DATABASE_URL` automatically. Any other PostgreSQL works too.
3. Add the environment variables `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, `SESSION_SECRET`,
   `VITE_WEB3FORMS_KEY`, `VITE_GOOGLE_MAPS_KEY` and `VITE_ADMIN_PATH`
   (see `.env.example`). No keys are stored in the repository.
4. Deploy, then add the domain `prestigecargologistics.com` under **Settings → Domains**.

Tables are created automatically on the first request. Check the API with
`https://prestigecargologistics.com/api/health`.

## Company email

All email is sent from the company mailbox over SMTP by the Node.js server:
shipment confirmations, updates and reminders go to customers, and contact-form
messages arrive in the mailbox with Reply-To set to the visitor.

Set these in Vercel (Settings → Environment Variables), then redeploy:

| Variable    | Value                                          |
| ----------- | ---------------------------------------------- |
| `SMTP_USER` | `info@prestigecargologistics.com`              |
| `SMTP_PASS` | the mailbox password                           |
| `SMTP_HOST` | optional, default `smtp.hostinger.com`         |
| `SMTP_PORT` | optional, default `465` (use `587` for STARTTLS) |

Check it in the admin under **Settings → Company email → Send test email**.
Until `SMTP_USER`/`SMTP_PASS` are set, the site falls back to Web3Forms.

## Moving old shipments

Export the old `shipments` table to CSV (or JSON), then with the new
`DATABASE_URL` in `.env`:

```bash
npm run db:import -- shipments.csv
```

Old tracking IDs keep working, as do the map positions, invoices and payments.

## API

| Method | Path                    | Access | Purpose                       |
| ------ | ----------------------- | ------ | ----------------------------- |
| GET    | `/api/track/:id`        | public | Tracking lookup               |
| POST   | `/api/customer/signup`  | public | Create a customer account      |
| POST   | `/api/customer/login`   | public | Customer sign in               |
| POST   | `/api/customer/logout`  | public | Customer sign out               |
| GET    | `/api/customer/session` | public | Check the customer session     |
| POST   | `/api/auth/login`       | public | Admin sign in                 |
| POST   | `/api/auth/logout`      | admin  | Sign out                      |
| GET    | `/api/auth/session`     | public | Is the admin signed in?       |
| POST   | `/api/auth/password`    | admin  | Change the admin password     |
| POST   | `/api/contact`          | public | Contact form → company inbox  |
| POST   | `/api/email/send`       | admin  | Shipment emails               |
| GET    | `/api/email/status`     | admin  | Is the mailbox connected?     |
| POST   | `/api/email/test`       | admin  | Send a test to the mailbox    |
| GET    | `/api/shipments`        | admin  | All shipments                 |
| GET    | `/api/shipments/:id`    | admin  | One shipment                  |
| PUT    | `/api/shipments/:id`    | admin  | Create or update              |
| DELETE | `/api/shipments/:id`    | admin  | Delete                        |
| GET    | `/api/health`           | public | Database connectivity check   |

Customer passwords are stored as scrypt hashes, never as plaintext. Successful
signups and logins receive a separate signed, HttpOnly customer cookie. Insurance
information on the site is enquiry-only; online insurance payments are not
available until a payment processor and approved policy details are configured.

## Where things live

- `server/`: API (`app.js`), database (`db.js`), shipments (`shipments.js`), admin auth (`auth.js`)
- `api/index.js`: Vercel entry point for the API
- `scripts/`: dev runner, admin credential generator, data importer
- `src/lib/config.ts`: brand name, domain, admin path, contact details, public browser keys
- `src/lib/db.ts`: frontend calls to the API
- `src/lib/email.ts`: shipment and contact-form emails (Web3Forms)
- `src/data/content.ts`: services, testimonials and other site copy
- `index.html`: Smartsupp live chat snippet
