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
```

### 3. Create the database

Choose **one** of the following.

**Option A — import the ready-made SQL file (simplest).** Creates the database,
all tables, seed data and the admin account in one step. No Node needed for this.

- **phpMyAdmin (XAMPP):** open the Import tab, choose [`db/safe_space.sql`](db/safe_space.sql), click **Go**.
- **Command line:**

  ```bash
  mysql -u root -p < db/safe_space.sql
  ```

**Option B — use the Node initialiser.** Reads your `.env`, creates the database,
applies the schema + seed, and hashes the admin password from `SEED_ADMIN_*`.

```bash
npm run db:init
```

### 4. Run the app

```bash
npm run dev        # auto-reload (node --watch)
# or
npm start
```

Visit <http://localhost:3000>.

## Admin login

After the database is created, sign in as the administrator:

| | |
| --- | --- |
| Email | `admin@safespace.local` |
| Password | `ChangeMe123!` |

**Change this password after the first sign-in.** (With Option B, the credentials come
from `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` in your `.env` instead.)

## Deploying with Dokploy (Docker)

The repo ships a `Dockerfile` and a `docker-compose.yml` that runs the app plus a
MySQL 8.4 container with a persistent volume.

1. In Dokploy, create a **Compose** service pointing at this repository
   (compose path: `./docker-compose.yml`).
2. Under **Environment**, set (generate each with `openssl rand -base64 32`):

   ```env
   SESSION_SECRET=<32+ random characters>
   DB_PASSWORD=<random>
   DB_ROOT_PASSWORD=<random>
   SEED_ADMIN_EMAIL=admin@yourdomain.org
   SEED_ADMIN_PASSWORD=<strong password>
   ```

3. Under **Domains**, add your domain → service `app`, port `3000`, HTTPS on.
4. Deploy.

What happens:

- **First deploy:** MySQL imports `db/safe_space.sql` (schema + seed). This only runs
  while the `db-data` volume is empty; redeploys keep your data.
- **Every start:** `db/ensure-admin.js` creates the `SEED_ADMIN_EMAIL` admin if it is
  missing, and replaces the admin password only while it is still the public default.
  It never overwrites a password changed in the app, and never drops tables.
- **Every start:** `db/migrate.js` creates any missing tables (messages, sign-in and
  page-view statistics). It only adds tables, so it is safe on a live database.
- Sessions are stored in MySQL (`sessions` table), so users stay signed in across redeploys.
- `GET /healthz` reports app + database health.

**Loading content:** once deployed, open the **app** container's terminal in Dokploy
(or `docker exec -it <app-container> sh`) and run:

```bash
node db/seed-content.js          # 12 articles + Zambian support contacts
node db/seed-content.js --demo   # also demo users, posts, comments, check-ins, reports
```

It only adds what is missing and is safe to re-run. Support contacts are added
**unpublished** — confirm each number, set "last verified" and publish them in
Admin → Support. Demo community posts look like real users' posts, so only use
`--demo` on a staging or demo site, not where real people will be reading.

> **Never run `npm run db:init` against production.** It drops and recreates every table.

**Backups:** add a scheduled job in Dokploy (or on the host) such as
`docker compose exec db sh -c 'mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" safe_space' > backup.sql`.

## Project structure

```
app.js                 Express bootstrap (middleware, routes, error handling)
config/db.js           MySQL connection pool
db/
  safe_space.sql       One-file importable database (schema + seed + admin)
  schema.sql           All 9 entities from the SRS (§7)
  seed.sql             Roles, sample resources, sample support contacts
  init.js              Local only: (re)creates DB, applies schema+seed — destructive
  ensure-admin.js      Non-destructive admin bootstrap, run on container start
  migrate.js           Additive migrations, run on app start (npm run db:migrate)
  seed-content.js      Idempotent content seeder (npm run db:seed / db:seed:demo)
  seed-data.js         Articles, support contacts and demo community content
middleware/
  auth.js              requireAuth / requireAdmin / view locals
  security.js          CSRF protection
models/index.js        Parameterised data-access helpers per entity
routes/                One router per feature area
views/                 EJS templates (layout, partials, pages)
public/                CSS + client JS
Dockerfile             Production image (node:20-alpine)
docker-compose.yml     App + MySQL for Dokploy / local Docker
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
| FR-13 Contact + admin replies | `routes/contact.js`, `routes/messages.js`, `routes/admin.js` |
| Admin activity dashboard (anonymous page views, sign-ins, check-ins) | `routes/admin.js`, `middleware/analytics.js` |
| FR-15/16 Accounts, privacy/guidelines pages | `routes/admin.js`, `routes/index.js` |
| NFR-01/02/04/09 hashing, RBAC, HTTPS cookie, safe errors | `app.js`, middleware |

## Known stubs (next phases)

- Password-reset email delivery (token flow is stubbed).
- Email delivery for replies to visitors without an account (admins reply by email for now).
- Pagination, search, and richer admin dashboards.
- Support-personnel role screens (role exists; screens are admin-only for now).

Replace all placeholder support contacts with **verified** local details before any real use.
