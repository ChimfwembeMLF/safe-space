# Safe Space

A web-based mental health support system: educational resources, private well-being check-ins,
moderated peer support, and verified crisis/support information. Built to the
[Requirements Specification](Requirements%20Specification.md).

> **Safe Space is not an emergency service.** It provides educational information and moderated peer
> support — not diagnosis, treatment or crisis response. Verified help information is always reachable
> without an account.

## Tech stack

| Layer | Choice |
| --- | --- |
| Runtime | Node.js (Express) |
| Views | EJS + express-ejs-layouts (server-rendered) |
| Database | MySQL / MariaDB (`mysql2`) |
| Auth | express-session + bcryptjs, role-based access |
| Security | helmet, per-session CSRF tokens, express-validator, rate-limited auth |

## Prerequisites

- Node.js 18+ (tested on 20)
- MySQL or MariaDB running locally

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
#    …then edit .env with your DB credentials and a session secret.

# 3. Create the database, schema, seed data and admin account
npm run db:init

# 4. Run the app
npm run dev        # auto-reload (node --watch)
# or
npm start
```

Visit <http://localhost:3000>. Sign in as the seed administrator using the
`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` values from your `.env`.

## Project structure

```
app.js                 Express bootstrap (middleware, routes, error handling)
config/db.js           MySQL connection pool
db/
  schema.sql           All 9 entities from the SRS (§7)
  seed.sql             Roles, sample resources, sample support contacts
  init.js              Creates DB, applies schema+seed, hashes admin password
middleware/
  auth.js              requireAuth / requireAdmin / view locals
  security.js          CSRF protection
models/index.js        Parameterised data-access helpers per entity
routes/                One router per feature area
views/                 EJS templates (layout, partials, pages)
public/                CSS + client JS
```

## Requirements coverage (first scaffold)

| SRS | Where |
| --- | --- |
| FR-01/02 Register, login, logout, reset (stub) | `routes/auth.js` |
| FR-03 Dashboard | `routes/dashboard.js` |
| FR-04/14 Resources (public + admin CRUD) | `routes/resources.js`, `routes/admin.js` |
| FR-05/06 Private check-ins | `routes/checkins.js` |
| FR-07/08 Community posts + comments (anon) | `routes/community.js` |
| FR-09/10 Reporting + moderation | `routes/community.js`, `routes/moderation.js` |
| FR-11 Crisis info (no login) | `routes/support.js` + persistent banner |
| FR-12 Support directory + verify dates | `routes/support.js`, `routes/admin.js` |
| FR-13 Contact (stub) | `routes/contact.js` |
| FR-15/16 Accounts, privacy/guidelines pages | `routes/admin.js`, `routes/index.js` |
| NFR-01/02/04/09 hashing, RBAC, HTTPS cookie, safe errors | `app.js`, middleware |

## Known stubs (next phases)

- Password-reset email delivery (token flow is stubbed).
- Contact-form message storage/delivery.
- Pagination, search, and richer admin dashboards.
- Support-personnel role screens (role exists; screens are admin-only for now).

Replace all placeholder support contacts with **verified** local details before any real use.
