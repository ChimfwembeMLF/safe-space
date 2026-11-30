// Administration: content management, accounts, support directory (FR-14/FR-15).
const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const { requireAdmin } = require('../middleware/auth');
const { Resources, Users, SupportContacts } = require('../models');

router.use(requireAdmin);

// --- Admin home ---
router.get('/', (req, res) => res.render('admin/index', { title: 'Administration' }));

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
    res.render('admin/users', { title: 'Manage accounts', users: await Users.all() });
  } catch (err) { next(err); }
});

router.post('/users/:id/active', async (req, res, next) => {
  try {
    await Users.setActive(req.params.id, req.body.active === '1');
    req.flash('success', 'Account updated.');
    res.redirect('/admin/users');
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
