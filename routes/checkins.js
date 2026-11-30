// Emotional well-being check-ins — private to the owning user (FR-05/FR-06).
const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const { Checkins } = require('../models');

const MOODS = ['very_low', 'low', 'okay', 'good', 'great'];

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const checkins = await Checkins.forUser(req.session.user.id);
    res.render('checkins/index', { title: 'Your check-ins', checkins, moods: MOODS });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/',
  requireAuth,
  body('mood').isIn(MOODS).withMessage('Please choose a mood.'),
  body('reflection').optional({ values: 'falsy' }).trim().isLength({ max: 1000 }),
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.flash('error', errors.array()[0].msg);
      return res.redirect('/checkins');
    }
    try {
      await Checkins.create({
        userId: req.session.user.id,
        mood: req.body.mood,
        reflection: req.body.reflection,
      });
      req.flash('success', 'Check-in saved. It is private to you.');
      res.redirect('/checkins');
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    await Checkins.remove(req.params.id, req.session.user.id);
    req.flash('success', 'Check-in deleted.');
    res.redirect('/checkins');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
