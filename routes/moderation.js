// Moderation queue — review reports and take proportionate action (FR-10).
const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { requireAdmin } = require('../middleware/auth');
const { Reports, Posts, Comments, Moderation } = require('../models');

router.use(requireAdmin);

router.get('/', async (req, res, next) => {
  try {
    const [reports, recent] = await Promise.all([Reports.open(), Moderation.recent()]);
    res.render('moderation/index', { title: 'Moderation', reports, recent });
  } catch (err) {
    next(err);
  }
});

// Act on a report: hide/remove the target or dismiss the report. Logged (FR-10).
router.post('/:id/action', body('decision').isIn(['hide', 'remove', 'dismiss']), async (req, res, next) => {
  try {
    const reportId = req.params.id;
    const { decision, target_type: targetType, target_id: targetId } = req.body;

    if (decision !== 'dismiss' && targetType && targetId) {
      const status = decision === 'remove' ? 'removed' : 'hidden';
      if (targetType === 'post') await Posts.setStatus(targetId, status);
      if (targetType === 'comment') await Comments.setStatus(targetId, status);
    }
    await Reports.setStatus(reportId, decision === 'dismiss' ? 'dismissed' : 'actioned');
    await Moderation.log({
      moderatorId: req.session.user.id,
      reportId,
      targetType: targetType || 'post',
      targetId: targetId || 0,
      action: decision,
      notes: req.body.notes,
    });
    req.flash('success', 'Moderation action recorded.');
    res.redirect('/moderation');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
