// Moderated community discussions + reporting (FR-07/FR-08/FR-09).
const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const { Posts, Comments, Reports } = require('../models');

// Decide what name to show, honouring anonymous/pseudonymous choice (FR-07).
function displayName(row) {
  return row.display_mode === 'anonymous' ? 'Anonymous' : row.display_name;
}
router.use((req, res, next) => {
  res.locals.displayName = displayName;
  next();
});

// List posts (public, read-only; posting requires an account).
router.get('/', async (req, res, next) => {
  try {
    const posts = await Posts.visible();
    res.render('community/index', { title: 'Community', posts });
  } catch (err) {
    next(err);
  }
});

router.get('/new', requireAuth, (req, res) => {
  res.render('community/new', { title: 'Start a discussion', form: {}, errors: [] });
});

router.post(
  '/',
  requireAuth,
  body('title').trim().isLength({ min: 3, max: 200 }).withMessage('Title must be 3–200 characters.'),
  body('body').trim().isLength({ min: 1 }).withMessage('Please write something.'),
  body('display_mode').isIn(['name', 'anonymous']),
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).render('community/new', {
        title: 'Start a discussion', form: req.body, errors: errors.array(),
      });
    }
    try {
      const id = await Posts.create({
        userId: req.session.user.id,
        title: req.body.title,
        body: req.body.body,
        displayMode: req.body.display_mode,
      });
      res.redirect(`/community/${id}`);
    } catch (err) {
      next(err);
    }
  }
);

router.get('/:id', async (req, res, next) => {
  try {
    const post = await Posts.find(req.params.id);
    if (!post || post.status !== 'visible') {
      return res.status(404).render('404', { title: 'Discussion not found' });
    }
    const comments = await Comments.forPost(post.id);
    res.render('community/show', { title: post.title, post, comments });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/:id/comments',
  requireAuth,
  body('body').trim().isLength({ min: 1 }).withMessage('Comment cannot be empty.'),
  body('display_mode').isIn(['name', 'anonymous']),
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.flash('error', errors.array()[0].msg);
      return res.redirect(`/community/${req.params.id}`);
    }
    try {
      await Comments.create({
        postId: req.params.id,
        userId: req.session.user.id,
        body: req.body.body,
        displayMode: req.body.display_mode,
      });
      res.redirect(`/community/${req.params.id}`);
    } catch (err) {
      next(err);
    }
  }
);

// Report a post or comment (FR-09).
router.post(
  '/report',
  requireAuth,
  body('target_type').isIn(['post', 'comment']),
  body('target_id').isInt(),
  body('reason').trim().isLength({ min: 3, max: 500 }).withMessage('Please describe the problem briefly.'),
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.flash('error', errors.array()[0].msg);
      return res.redirect('back');
    }
    try {
      await Reports.create({
        reporterId: req.session.user.id,
        targetType: req.body.target_type,
        targetId: req.body.target_id,
        reason: req.body.reason,
      });
      req.flash('success', 'Thank you. Your report has been sent to the moderators.');
      res.redirect('back');
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
