// Authenticated user dashboard (FR-03).
const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const { Checkins } = require('../models');

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const checkins = await Checkins.forUser(req.session.user.id);
    res.render('dashboard/index', {
      title: 'Your dashboard',
      recentCheckins: checkins.slice(0, 5),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
