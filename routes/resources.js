// Educational resources — public browsing (FR-04). Admin CRUD lives in routes/admin.js.
const express = require('express');
const router = express.Router();
const { Resources } = require('../models');

router.get('/', async (req, res, next) => {
  try {
    const resources = await Resources.published();
    const categories = [...new Set(resources.map((r) => r.category))].sort();
    res.render('resources/index', { title: 'Resources', resources, categories });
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
    res.render('resources/show', { title: resource.title, resource });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
