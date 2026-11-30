// Safe Space — application entry point.
require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const helmet = require('helmet');
const methodOverride = require('method-override');
const expressLayouts = require('express-ejs-layouts');

const { locals } = require('./middleware/auth');
const { csrf } = require('./middleware/security');

const app = express();
const PORT = process.env.PORT || 3000;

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

app.use(
  session({
    name: 'safespace.sid',
    secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production', // HTTPS in production (NFR-04)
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

// --- Routes ---
app.use('/', require('./routes/index'));
app.use('/auth', require('./routes/auth'));
app.use('/dashboard', require('./routes/dashboard'));
app.use('/resources', require('./routes/resources'));
app.use('/checkins', require('./routes/checkins'));
app.use('/community', require('./routes/community'));
app.use('/support', require('./routes/support'));
app.use('/contact', require('./routes/contact'));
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

app.listen(PORT, () => {
  console.log(`Safe Space running at http://localhost:${PORT}`);
});

module.exports = app;
