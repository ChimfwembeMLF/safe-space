// Administration: content management, accounts, support directory (FR-14/FR-15).
const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const { requireAdmin } = require('../middleware/auth');
const { Resources, Users, SupportContacts, Messages, Stats, Reports } = require('../models');

router.use(requireAdmin);

// --- Admin dashboard: platform activity at a glance (aggregates only) ---
const PERIODS = [7, 30, 90];

router.get('/', async (req, res, next) => {
  try {
    const days = PERIODS.includes(Number(req.query.days)) ? Number(req.query.days) : 30;
    const [overview, daily, topPages, moods, inbox, reports] = await Promise.all([
      Stats.overview(),
      Stats.daily(14),
      Stats.topPages(days),
      Stats.moodBreakdown(days),
      Messages.list('open'),
      Reports.open(),
    ]);
    res.render('admin/index', {
      title: 'Admin dashboard',
      overview, daily, topPages, moods, days, periods: PERIODS,
      inbox: inbox.slice(0, 5),
      reportCount: reports.length,
    });
  } catch (err) { next(err); }
});

// --- Resource management (FR-14) ---
router.get('/resources', async (req, res, next) => {
  try {
    res.render('admin/resources', { title: 'Manage resources', resources: await Resources.all() });
  } catch (err) { next(err); }
});

router.get('/resources/new', (req, res) =>
  res.render('admin/resource-form', { title: 'New resource', resource: {}, errors: [], action: '/admin/resources' })
);

router.post(
  '/resources',
  body('title').trim().isLength({ min: 3 }),
  body('category').trim().isLength({ min: 2 }),
  body('body').trim().isLength({ min: 1 }),
  body('status').isIn(['draft', 'published', 'archived']),
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).render('admin/resource-form', {
        title: 'New resource', resource: req.body, errors: errors.array(), action: '/admin/resources',
      });
    }
    try {
      await Resources.create({ ...req.body, authorId: req.session.user.id });
      req.flash('success', 'Resource created.');
      res.redirect('/admin/resources');
    } catch (err) { next(err); }
  }
);

router.get('/resources/:id/edit', async (req, res, next) => {
  try {
    const resource = await Resources.find(req.params.id);
    if (!resource) return res.status(404).render('404', { title: 'Not found' });
    res.render('admin/resource-form', {
      title: 'Edit resource', resource, errors: [], action: `/admin/resources/${resource.id}?_method=PUT`,
    });
  } catch (err) { next(err); }
});

router.put('/resources/:id', async (req, res, next) => {
  try {
    await Resources.update(req.params.id, req.body);
    req.flash('success', 'Resource updated.');
    res.redirect('/admin/resources');
  } catch (err) { next(err); }
});

router.delete('/resources/:id', async (req, res, next) => {
  try {
    await Resources.remove(req.params.id);
    req.flash('success', 'Resource deleted.');
    res.redirect('/admin/resources');
  } catch (err) { next(err); }
});

// --- Account administration (FR-15) ---
router.get('/users', async (req, res, next) => {
  try {
    const users = await Stats.users();
    const q = (req.query.q || '').trim().toLowerCase();
    const role = ['user', 'support', 'admin'].includes(req.query.role) ? req.query.role : '';
    const shown = users.filter((u) =>
      (!role || u.role === role) &&
      (!q || u.display_name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)));
    const summary = {
      total: users.length,
      active: users.filter((u) => u.is_active).length,
      restricted: users.filter((u) => !u.is_active).length,
      signedIn30: users.filter((u) => Number(u.logins30) > 0).length,
      neverSignedIn: users.filter((u) => !u.last_login).length,
    };
    res.render('admin/users', { title: 'Manage accounts', users: shown, summary, q, role });
  } catch (err) { next(err); }
});

router.post('/users/:id/active', async (req, res, next) => {
  try {
    await Users.setActive(req.params.id, req.body.active === '1');
    req.flash('success', 'Account updated.');
    res.redirect('/admin/users');
  } catch (err) { next(err); }
});

// --- Messages from users (FR-13) ---
const MESSAGE_STATUSES = ['open', 'answered', 'closed'];

router.get('/messages', async (req, res, next) => {
  try {
    const status = MESSAGE_STATUSES.includes(req.query.status) ? req.query.status : '';
    res.render('admin/messages', {
      title: 'Messages', messages: await Messages.list(status), status, statuses: MESSAGE_STATUSES,
    });
  } catch (err) { next(err); }
});

router.get('/messages/:id', async (req, res, next) => {
  try {
    const message = await Messages.find(req.params.id);
    if (!message) return next();
    await Messages.markRead(message.id, 'admin');
    res.render('admin/message', {
      title: message.subject, message, replies: await Messages.replies(message.id), errors: [],
    });
  } catch (err) { next(err); }
});

router.post(
  '/messages/:id/reply',
  body('body').trim().isLength({ min: 2, max: 5000 }).withMessage('Write a reply (2–5000 characters).'),
  async (req, res, next) => {
    try {
      const message = await Messages.find(req.params.id);
      if (!message) return next();
      if (!message.user_id) {
        req.flash('error', 'This visitor has no account — reply to them by email.');
        return res.redirect(`/admin/messages/${message.id}`);
      }
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(422).render('admin/message', {
          title: message.subject, message, replies: await Messages.replies(message.id),
          errors: errors.array(), draft: req.body.body,
        });
      }
      await Messages.reply({
        messageId: message.id, authorId: req.session.user.id, fromAdmin: true, body: req.body.body,
      });
      req.flash('success', 'Reply sent. The user will see it under Messages.');
      res.redirect(`/admin/messages/${message.id}`);
    } catch (err) { next(err); }
  }
);

router.post('/messages/:id/status', body('status').isIn(MESSAGE_STATUSES), async (req, res, next) => {
  try {
    if (!validationResult(req).isEmpty()) return res.redirect(`/admin/messages/${req.params.id}`);
    await Messages.setStatus(req.params.id, req.body.status);
    req.flash('success', `Message marked ${req.body.status}.`);
    res.redirect(`/admin/messages/${req.params.id}`);
  } catch (err) { next(err); }
});

// --- Support directory management (FR-12) ---
function contactFromBody(b) {
  return {
    name: b.name,
    description: b.description || null,
    phone: b.phone || null,
    email: b.email || null,
    website: b.website || null,
    isEmergency: b.is_emergency ? 1 : 0,
    lastVerified: b.last_verified || null,
    isPublished: b.is_published ? 1 : 0,
  };
}

router.get('/support', async (req, res, next) => {
  try {
    res.render('admin/support', { title: 'Manage support directory', contacts: await SupportContacts.all() });
  } catch (err) { next(err); }
});

router.get('/support/new', (req, res) =>
  res.render('admin/support-form', { title: 'New support contact', contact: {}, errors: [], action: '/admin/support' })
);

router.post(
  '/support',
  body('name').trim().isLength({ min: 2 }).withMessage('Name is required.'),
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).render('admin/support-form', {
        title: 'New support contact', contact: req.body, errors: errors.array(), action: '/admin/support',
      });
    }
    try {
      await SupportContacts.create(contactFromBody(req.body));
      req.flash('success', 'Support contact added. Remember to verify details before publishing.');
      res.redirect('/admin/support');
    } catch (err) { next(err); }
  }
);

router.get('/support/:id/edit', async (req, res, next) => {
  try {
    const contact = await SupportContacts.find(req.params.id);
    if (!contact) return res.status(404).render('404', { title: 'Not found' });
    res.render('admin/support-form', {
      title: 'Edit support contact', contact, errors: [], action: `/admin/support/${contact.id}?_method=PUT`,
    });
  } catch (err) { next(err); }
});

router.put('/support/:id', async (req, res, next) => {
  try {
    await SupportContacts.update(req.params.id, contactFromBody(req.body));
    req.flash('success', 'Support contact updated.');
    res.redirect('/admin/support');
  } catch (err) { next(err); }
});

router.delete('/support/:id', async (req, res, next) => {
  try {
    await SupportContacts.remove(req.params.id);
    req.flash('success', 'Support contact removed.');
    res.redirect('/admin/support');
  } catch (err) { next(err); }
});

module.exports = router;
