// A signed-in user's conversations with the administrators.
const express = require('express');
const { body, validationResult } = require('express-validator');
const { requireAuth } = require('../middleware/auth');
const { Messages } = require('../models');
const router = express.Router();

router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    res.render('messages/index', {
      title: 'Your messages', messages: await Messages.forUser(req.session.user.id),
    });
  } catch (err) { next(err); }
});

async function loadOwn(req, res, next) {
  try {
    const message = await Messages.findForUser(req.params.id, req.session.user.id);
    if (!message) return res.status(404).render('404', { title: 'Page not found' });
    req.message = message;
    next();
  } catch (err) { next(err); }
}

router.get('/:id', loadOwn, async (req, res, next) => {
  try {
    await Messages.markRead(req.message.id, 'user');
    res.render('messages/show', {
      title: req.message.subject, message: req.message,
      replies: await Messages.replies(req.message.id), errors: [],
    });
  } catch (err) { next(err); }
});

router.post(
  '/:id/reply',
  loadOwn,
  body('body').trim().isLength({ min: 2, max: 5000 }).withMessage('Write a message (2–5000 characters).'),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(422).render('messages/show', {
          title: req.message.subject, message: req.message,
          replies: await Messages.replies(req.message.id), errors: errors.array(), draft: req.body.body,
        });
      }
      await Messages.reply({
        messageId: req.message.id, authorId: req.session.user.id, fromAdmin: false, body: req.body.body,
      });
      req.flash('success', 'Message sent.');
      res.redirect(`/messages/${req.message.id}`);
    } catch (err) { next(err); }
  }
);

module.exports = router;
