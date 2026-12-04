// Contact the administrators (FR-13). Messages are stored and answered from
// Admin → Messages. Signed-in users see replies under /messages; visitors
// without an account are answered by email.
const express = require('express');
const { body, validationResult } = require('express-validator');
const { Messages, Users } = require('../models');
const router = express.Router();

router.get('/', (req, res) => {
  res.render('contact/index', { title: 'Contact us', form: {}, errors: [] });
});

router.post(
  '/',
  // Name and email are only asked of signed-out visitors.
  body('name').if((v, { req }) => !req.session.user)
    .trim().isLength({ min: 2, max: 100 }).withMessage('Please enter your name.'),
  body('email').if((v, { req }) => !req.session.user)
    .trim().isEmail().withMessage('Enter a valid email address.'),
  body('subject').trim().isLength({ min: 3, max: 200 }).withMessage('Please add a short subject.'),
  body('message').trim().isLength({ min: 5, max: 5000 }).withMessage('Please write a short message.'),
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).render('contact/index', {
        title: 'Contact us', form: req.body, errors: errors.array(),
      });
    }
    try {
      const sessionUser = req.session.user;
      const account = sessionUser ? await Users.findById(sessionUser.id) : null;
      const id = await Messages.create({
        userId: account ? account.id : null,
        name: account ? account.display_name : req.body.name,
        email: account ? account.email : req.body.email,
        subject: req.body.subject,
        body: req.body.message,
      });
      if (account) {
        req.flash('success', "Message sent. You'll see our reply here, and in Messages.");
        return res.redirect(`/messages/${id}`);
      }
      req.flash('success', 'Thank you for your message. We will reply to the email address you gave.');
      res.redirect('/contact');
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
