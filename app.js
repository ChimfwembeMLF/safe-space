// Safe Space — application entry point.
require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const flash = require('connect-flash');
const helmet = require('helmet');
const methodOverride = require('method-override');
const expressLayouts = require('express-ejs-layouts');

const { locals } = require('./middleware/auth');
const { csrf } = require('./middleware/security');
const pool = require('./config/db');
const { migrate } = require('./db/migrate');
const { trackPageViews, messageBadges } = require('./middleware/analytics');

const app = express();
const PORT = process.env.PORT || 3000;
const isProd = process.env.NODE_ENV === 'production';

if (isProd && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32)) {
  console.error('SESSION_SECRET must be set to a random string of 32+ characters in production.');
  process.exit(1);
}

// Behind a reverse proxy (Traefik on Dokploy) TLS ends at the proxy. Trusting
// the first hop lets Express see HTTPS (required for `secure` cookies) and the
// real client IP (used by the auth rate limiter).
app.set('trust proxy', Number(process.env.TRUST_PROXY ?? 1));

// --- View engine ---
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layouts/main');

// --- Core middleware ---
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:'],
      },
    },
  })
);
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

// Liveness/readiness probe for the container platform.
app.get('/healthz', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok' });
  } catch {
    res.status(503).json({ status: 'db_unavailable' });
  }
});

app.use(
  session({
    name: 'safespace.sid',
    secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
    // Sessions live in MySQL so they survive restarts/redeploys. The store
    // creates its own `sessions` table on first run.
    store: new MySQLStore({ createDatabaseTable: true }, pool),
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProd, // HTTPS in production (NFR-04)
      maxAge: 1000 * 60 * 60 * 8, // 8 hours
    },
  })
);

app.use(flash());
app.use(locals);

// Expose flash messages + current path to all views. Must run before `csrf`
// so that a CSRF rejection can still render the error view with full locals.
app.use((req, res, next) => {
  res.locals.flash = {
    success: req.flash('success'),
    error: req.flash('error'),
    info: req.flash('info'),
  };
  res.locals.currentPath = req.path;
  next();
});

app.use(csrf);
app.use(trackPageViews);
app.use(messageBadges);

// --- Routes ---
app.use('/', require('./routes/index'));
app.use('/auth', require('./routes/auth'));
app.use('/dashboard', require('./routes/dashboard'));
app.use('/resources', require('./routes/resources'));
app.use('/checkins', require('./routes/checkins'));
app.use('/community', require('./routes/community'));
app.use('/support', require('./routes/support'));
app.use('/contact', require('./routes/contact'));
app.use('/messages', require('./routes/messages'));
app.use('/moderation', require('./routes/moderation'));
app.use('/admin', require('./routes/admin'));

// --- 404 ---
app.use((req, res) => {
  res.status(404).render('404', { title: 'Page not found' });
});

// --- Error handler (NFR-09: no sensitive details leaked) ---
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('500', { title: 'Something went wrong' });
});

// Apply additive schema migrations, then start listening. If the database is
// not reachable yet, start anyway so /healthz can report it; the migration is
// retried on the next start.
migrate()
  .then(() => console.log('✓ Database migrations applied'))
  .catch((err) => console.error('✗ Database migrations failed:', err.message))
  .finally(() => {
    app.listen(PORT, () => {
      console.log(`Safe Space running at http://localhost:${PORT}`);
    });
  });

module.exports = app;
