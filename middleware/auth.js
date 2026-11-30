// Authentication & role-based access control (NFR-02).

// Makes the current user and a couple of helpers available to every view.
function locals(req, res, next) {
  res.locals.currentUser = req.session.user || null;
  res.locals.isAuthenticated = Boolean(req.session.user);
  res.locals.isAdmin = req.session.user?.role === 'admin';
  next();
}

// Require any signed-in user.
function requireAuth(req, res, next) {
  if (req.session.user) return next();
  req.flash('error', 'Please sign in to continue.');
  req.session.returnTo = req.originalUrl;
  return res.redirect('/auth/login');
}

// Require an administrator.
function requireAdmin(req, res, next) {
  if (req.session.user?.role === 'admin') return next();
  res.status(403);
  return res.render('403', { title: 'Access denied' });
}

// Redirect already-signed-in users away from auth pages.
function redirectIfAuthenticated(req, res, next) {
  if (req.session.user) return res.redirect('/dashboard');
  next();
}

module.exports = { locals, requireAuth, requireAdmin, redirectIfAuthenticated };
