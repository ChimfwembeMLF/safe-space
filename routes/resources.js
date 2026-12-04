// Educational resources — public browsing (FR-04). Admin CRUD lives in routes/admin.js.
const express = require('express');
const router = express.Router();
const { Resources, Activity } = require('../models');

// ~200 words a minute, at least one minute.
const readingMinutes = (text) => Math.max(1, Math.round(text.split(/\s+/).length / 200));

router.get('/', async (req, res, next) => {
  try {
    const [all, popular] = await Promise.all([
      Resources.published(),
      Activity.popularResources(30, 3).catch(() => []),
    ]);
    all.forEach((r) => { r.minutes = readingMinutes(r.body); });

    // Category counts come from the full list so the filter chips stay stable.
    const counts = {};
    all.forEach((r) => { counts[r.category] = (counts[r.category] || 0) + 1; });
    const categories = Object.keys(counts).sort().map((name) => ({ name, count: counts[name] }));

    const q = String(req.query.q || '').trim().slice(0, 100);
    const category = Object.hasOwn(counts, String(req.query.category)) ? String(req.query.category) : '';
    const needle = q.toLowerCase();
    const resources = all.filter((r) =>
      (!category || r.category === category) &&
      (!needle || [r.title, r.summary || '', r.body].some((t) => t.toLowerCase().includes(needle))));

    res.render('resources/index', {
      title: 'Resources', resources, categories, popular, q, category, total: all.length,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const resource = await Resources.find(req.params.id);
    if (!resource || resource.status !== 'published') {
      return res.status(404).render('404', { title: 'Resource not found' });
    }
    resource.minutes = readingMinutes(resource.body);
    const related = (await Resources.published())
      .filter((r) => r.id !== resource.id && r.category === resource.category)
      .slice(0, 3);
    res.render('resources/show', { title: resource.title, resource, related });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
