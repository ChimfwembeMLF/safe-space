// Public home page. Crisis + support info is reachable without an account (SRS §8.1).
const express = require('express');
const router = express.Router();
const { Resources, SupportContacts } = require('../models');

router.get('/', async (req, res, next) => {
  try {
    const [resources, emergency] = await Promise.all([
      Resources.published(),
      SupportContacts.emergency(),
    ]);
    res.render('index', {
      title: 'Safe Space — Mental health support',
      resources: resources.slice(0, 3),
      emergency,
    });
  } catch (err) {
    next(err);
  }
});

// Static informational pages.
router.get('/privacy', (req, res) =>
  res.render('privacy', { title: 'Privacy notice' })
);
router.get('/guidelines', (req, res) =>
  res.render('guidelines', { title: 'Community guidelines' })
);

module.exports = router;
