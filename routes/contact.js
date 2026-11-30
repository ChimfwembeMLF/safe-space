// Contact the platform operator (FR-13). Message handling is stubbed.
const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();

router.get('/', (req, res) => {
  res.render('contact/index', { title: 'Contact us', form: {}, errors: [] });
});

router.post(
  '/',
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Please enter your name.'),
  body('email').trim().isEmail().withMessage('Enter a valid email address.'),
  body('message').trim().isLength({ min: 5, max: 2000 }).withMessage('Please write a short message.'),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).render('contact/index', {
        title: 'Contact us', form: req.body, errors: errors.array(),
      });
    }
    // Stub: a real implementation stores or emails the message to the operator.
    req.flash('success', 'Thank you for your message. We aim to respond within a few working days.');
    res.redirect('/contact');
  }
);

module.exports = router;
