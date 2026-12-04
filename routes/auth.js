// Authentication: register, login, logout (FR-01/FR-02, NFR-01/NFR-02).
const express = require('express');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const { Users, Roles, Activity } = require('../models');
const { redirectIfAuthenticated } = require('../middleware/auth');

const router = express.Router();

// Rate-limit auth attempts to slow brute-force (SRS §9).
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many attempts. Please wait a few minutes and try again.',
});

// --- Register ---
router.get('/register', redirectIfAuthenticated, (req, res) => {
  res.render('auth/register', { title: 'Create an account', form: {}, errors: [] });
});

router.post(
  '/register',
  redirectIfAuthenticated,
  authLimiter,
  body('display_name').trim().isLength({ min: 2, max: 100 }).withMessage('Display name must be 2–100 characters.'),
  body('email').trim().isEmail().withMessage('Enter a valid email address.').normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
  body('confirm').custom((v, { req }) => v === req.body.password).withMessage('Passwords do not match.'),
  async (req, res, next) => {
    const errors = validationResult(req);
    const form = { display_name: req.body.display_name, email: req.body.email };
    if (!errors.isEmpty()) {
      return res.status(422).render('auth/register', {
        title: 'Create an account', form, errors: errors.array(),
      });
    }
    try {
      if (await Users.findByEmail(req.body.email)) {
        return res.status(422).render('auth/register', {
          title: 'Create an account', form,
          errors: [{ msg: 'An account with that email already exists.' }],
        });
      }
      const role = await Roles.byName('user');
      const passwordHash = await bcrypt.hash(req.body.password, 12);
      await Users.create({
        roleId: role.id,
        displayName: req.body.display_name,
        email: req.body.email,
        passwordHash,
      });
      req.flash('success', 'Account created. Please sign in.');
      res.redirect('/auth/login');
    } catch (err) {
      next(err);
    }
  }
);

// --- Login ---
router.get('/login', redirectIfAuthenticated, (req, res) => {
  res.render('auth/login', { title: 'Sign in', form: {}, errors: [] });
});

router.post(
  '/login',
  redirectIfAuthenticated,
  authLimiter,
  body('email').trim().isEmail().normalizeEmail(),
  body('password').notEmpty(),
  async (req, res, next) => {
    const form = { email: req.body.email };
    const fail = () =>
      res.status(401).render('auth/login', {
        title: 'Sign in', form,
        errors: [{ msg: 'Invalid email or password.' }],
      });
    try {
      const user = await Users.findByEmail(req.body.email);
      if (!user || !user.is_active) return fail();
      const ok = await bcrypt.compare(req.body.password, user.password_hash);
      if (!ok) return fail();

      // Minimal session payload — no sensitive fields.
      req.session.user = {
        id: user.id,
        displayName: user.display_name,
        role: user.role,
      };
      await Activity.logLogin(user.id);
      const dest = req.session.returnTo || (user.role === 'admin' ? '/admin' : '/dashboard');
      delete req.session.returnTo;
      req.flash('success', `Welcome back, ${user.display_name}.`);
      res.redirect(dest);
    } catch (err) {
      next(err);
    }
  }
);

// --- Password reset (stub — FR-02) ---
router.get('/forgot', (req, res) =>
  res.render('auth/forgot', { title: 'Reset your password' })
);
router.post('/forgot', authLimiter, (req, res) => {
  // Stub: a real implementation emails a time-limited, single-use token.
  req.flash('info', 'If that email is registered, password-reset instructions will be sent.');
  res.redirect('/auth/login');
});

// --- Logout ---
router.post('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

module.exports = router;
