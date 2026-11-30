// Crisis + support information — reachable without an account (FR-11/FR-12, SRS §8.1).
const express = require('express');
const router = express.Router();
const { SupportContacts } = require('../models');

// Prominent crisis page.
router.get('/crisis', async (req, res, next) => {
  try {
    const emergency = await SupportContacts.emergency();
    res.render('support/crisis', { title: 'Get help now', emergency });
  } catch (err) {
    next(err);
  }
});

// Full verified support directory, with "last checked" dates (FR-12).
router.get('/', async (req, res, next) => {
  try {
    const contacts = await SupportContacts.published();
    res.render('support/index', { title: 'Support directory', contacts });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
