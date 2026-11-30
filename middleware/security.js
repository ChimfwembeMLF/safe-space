// Lightweight, dependency-free CSRF protection (SRS §9).
// Generates a per-session token, exposes it to views as `csrfToken`, and
// verifies it on all state-changing requests.
const crypto = require('crypto');

function csrf(req, res, next) {
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(24).toString('hex');
  }
  res.locals.csrfToken = req.session.csrfToken;

  const stateChanging = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);
  if (!stateChanging) return next();

  const sent = req.body?._csrf || req.headers['x-csrf-token'];
  if (sent && sent === req.session.csrfToken) return next();

  res.status(403);
  return res.render('403', { title: 'Invalid request token' });
}

module.exports = { csrf };
