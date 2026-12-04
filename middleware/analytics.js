// Privacy-preserving page-view counting and per-request message badges.
const crypto = require('crypto');
const { Activity, Messages } = require('../models');

// Areas that are not counted: staff pages and machine endpoints.
const SKIP = /^\/(admin|moderation|healthz|auth\/logout)(\/|$)/;

// Strip trailing slashes so "/resources" and "/resources/" count as one page.
function normalise(path) {
  return path.length > 1 ? path.replace(/\/+$/, '') : path;
}

// Records successful GET page loads. Stores only the path, whether the
// visitor was signed in, and a salted daily hash of the session id — enough
// to count unique visitors per day, not enough to identify anyone.
function trackPageViews(req, res, next) {
  if (req.method !== 'GET' || SKIP.test(req.path) || req.session?.user?.role === 'admin') {
    return next();
  }
  // Capture now: mounted routers rewrite req.path before the response ends.
  const path = normalise(req.path).slice(0, 255);
  res.on('finish', () => {
    if (res.statusCode >= 400 || !String(res.get('Content-Type') || '').includes('text/html')) return;
    const day = new Date().toISOString().slice(0, 10);
    const visitorHash = crypto
      .createHmac('sha256', process.env.SESSION_SECRET || 'dev-secret-change-me')
      .update(`${day}:${req.sessionID}`)
      .digest('hex')
      .slice(0, 16);
    Activity.logPageView({
      path,
      visitorHash,
      isMember: Boolean(req.session?.user),
    }).catch((err) => console.error('page view not recorded:', err.message));
  });
  next();
}

// Unread message counts for the header badge.
async function messageBadges(req, res, next) {
  res.locals.unreadMessages = 0;
  res.locals.adminUnreadMessages = 0;
  const user = req.session.user;
  if (!user || req.method !== 'GET') return next();
  try {
    if (user.role === 'admin') res.locals.adminUnreadMessages = await Messages.unreadForAdmin();
    else res.locals.unreadMessages = await Messages.unreadForUser(user.id);
  } catch (err) {
    console.error('message badge unavailable:', err.message);
  }
  next();
}

module.exports = { trackPageViews, messageBadges };
