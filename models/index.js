// Thin data-access layer. Every query uses parameterised statements (NFR-01/§9,
// guarding against SQL injection). Grouped by entity for readability.
const db = require('../config/db');

const Users = {
  async findByEmail(email) {
    const [rows] = await db.query(
      `SELECT u.*, r.name AS role FROM users u
         JOIN roles r ON r.id = u.role_id
        WHERE u.email = ? LIMIT 1`,
      [email]
    );
    return rows[0] || null;
  },
  async findById(id) {
    const [rows] = await db.query(
      `SELECT u.*, r.name AS role FROM users u
         JOIN roles r ON r.id = u.role_id
        WHERE u.id = ? LIMIT 1`,
      [id]
    );
    return rows[0] || null;
  },
  async create({ roleId, displayName, email, passwordHash }) {
    const [res] = await db.query(
      `INSERT INTO users (role_id, display_name, email, password_hash) VALUES (?, ?, ?, ?)`,
      [roleId, displayName, email, passwordHash]
    );
    return res.insertId;
  },
  async all() {
    const [rows] = await db.query(
      `SELECT u.id, u.display_name, u.email, u.is_active, u.created_at, r.name AS role
         FROM users u JOIN roles r ON r.id = u.role_id
        ORDER BY u.created_at DESC`
    );
    return rows;
  },
  async setActive(id, active) {
    await db.query(`UPDATE users SET is_active = ? WHERE id = ?`, [active ? 1 : 0, id]);
  },
};

const Roles = {
  async byName(name) {
    const [rows] = await db.query(`SELECT * FROM roles WHERE name = ? LIMIT 1`, [name]);
    return rows[0] || null;
  },
};

const Resources = {
  async published() {
    const [rows] = await db.query(
      `SELECT * FROM resources WHERE status = 'published' ORDER BY category, title`
    );
    return rows;
  },
  async all() {
    const [rows] = await db.query(`SELECT * FROM resources ORDER BY updated_at DESC`);
    return rows;
  },
  async find(id) {
    const [rows] = await db.query(`SELECT * FROM resources WHERE id = ? LIMIT 1`, [id]);
    return rows[0] || null;
  },
  async create({ title, category, summary, body, status, authorId }) {
    const [res] = await db.query(
      `INSERT INTO resources (title, category, summary, body, status, author_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, category, summary, body, status, authorId]
    );
    return res.insertId;
  },
  async update(id, { title, category, summary, body, status }) {
    await db.query(
      `UPDATE resources SET title=?, category=?, summary=?, body=?, status=? WHERE id=?`,
      [title, category, summary, body, status, id]
    );
  },
  async remove(id) {
    await db.query(`DELETE FROM resources WHERE id = ?`, [id]);
  },
};

const Checkins = {
  async forUser(userId) {
    const [rows] = await db.query(
      `SELECT * FROM mood_checkins WHERE user_id = ? ORDER BY created_at DESC`,
      [userId]
    );
    return rows;
  },
  async create({ userId, mood, reflection }) {
    const [res] = await db.query(
      `INSERT INTO mood_checkins (user_id, mood, reflection) VALUES (?, ?, ?)`,
      [userId, mood, reflection || null]
    );
    return res.insertId;
  },
  async remove(id, userId) {
    // Scoped to the owner so one user can never delete another's record.
    await db.query(`DELETE FROM mood_checkins WHERE id = ? AND user_id = ?`, [id, userId]);
  },
};

const Posts = {
  async visible() {
    const [rows] = await db.query(
      `SELECT p.*, u.display_name,
              (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id AND c.status='visible') AS comment_count
         FROM posts p JOIN users u ON u.id = p.user_id
        WHERE p.status = 'visible' ORDER BY p.created_at DESC`
    );
    return rows;
  },
  async find(id) {
    const [rows] = await db.query(
      `SELECT p.*, u.display_name FROM posts p JOIN users u ON u.id = p.user_id WHERE p.id = ? LIMIT 1`,
      [id]
    );
    return rows[0] || null;
  },
  async create({ userId, title, body, displayMode }) {
    const [res] = await db.query(
      `INSERT INTO posts (user_id, title, body, display_mode) VALUES (?, ?, ?, ?)`,
      [userId, title, body, displayMode]
    );
    return res.insertId;
  },
  async setStatus(id, status) {
    await db.query(`UPDATE posts SET status = ? WHERE id = ?`, [status, id]);
  },
};

const Comments = {
  async forPost(postId) {
    const [rows] = await db.query(
      `SELECT c.*, u.display_name FROM comments c JOIN users u ON u.id = c.user_id
        WHERE c.post_id = ? AND c.status = 'visible' ORDER BY c.created_at ASC`,
      [postId]
    );
    return rows;
  },
  async create({ postId, userId, body, displayMode }) {
    const [res] = await db.query(
      `INSERT INTO comments (post_id, user_id, body, display_mode) VALUES (?, ?, ?, ?)`,
      [postId, userId, body, displayMode]
    );
    return res.insertId;
  },
  async setStatus(id, status) {
    await db.query(`UPDATE comments SET status = ? WHERE id = ?`, [status, id]);
  },
};

const Reports = {
  async create({ reporterId, targetType, targetId, reason }) {
    const [res] = await db.query(
      `INSERT INTO reports (reporter_id, target_type, target_id, reason) VALUES (?, ?, ?, ?)`,
      [reporterId, targetType, targetId, reason]
    );
    return res.insertId;
  },
  async open() {
    const [rows] = await db.query(
      `SELECT * FROM reports WHERE status = 'open' ORDER BY created_at ASC`
    );
    return rows;
  },
  async setStatus(id, status) {
    await db.query(`UPDATE reports SET status = ? WHERE id = ?`, [status, id]);
  },
};

const SupportContacts = {
  async published() {
    const [rows] = await db.query(
      `SELECT * FROM support_contacts WHERE is_published = 1 ORDER BY is_emergency DESC, name`
    );
    return rows;
  },
  async emergency() {
    const [rows] = await db.query(
      `SELECT * FROM support_contacts WHERE is_published = 1 AND is_emergency = 1 ORDER BY name`
    );
    return rows;
  },
  async all() {
    const [rows] = await db.query(`SELECT * FROM support_contacts ORDER BY name`);
    return rows;
  },
  async find(id) {
    const [rows] = await db.query(`SELECT * FROM support_contacts WHERE id = ? LIMIT 1`, [id]);
    return rows[0] || null;
  },
  async create(c) {
    const [res] = await db.query(
      `INSERT INTO support_contacts (name, description, phone, email, website, is_emergency, last_verified, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [c.name, c.description, c.phone, c.email, c.website, c.isEmergency, c.lastVerified, c.isPublished]
    );
    return res.insertId;
  },
  async update(id, c) {
    await db.query(
      `UPDATE support_contacts SET name=?, description=?, phone=?, email=?, website=?, is_emergency=?, last_verified=?, is_published=? WHERE id=?`,
      [c.name, c.description, c.phone, c.email, c.website, c.isEmergency, c.lastVerified, c.isPublished, id]
    );
  },
  async remove(id) {
    await db.query(`DELETE FROM support_contacts WHERE id = ?`, [id]);
  },
};

const Moderation = {
  async log({ moderatorId, reportId, targetType, targetId, action, notes }) {
    await db.query(
      `INSERT INTO moderation_actions (moderator_id, report_id, target_type, target_id, action, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [moderatorId, reportId || null, targetType, targetId, action, notes || null]
    );
  },
  async recent() {
    const [rows] = await db.query(
      `SELECT * FROM moderation_actions ORDER BY created_at DESC LIMIT 100`
    );
    return rows;
  },
};

const Messages = {
  async create({ userId, name, email, subject, body }) {
    const [res] = await db.query(
      `INSERT INTO messages (user_id, name, email, subject, body) VALUES (?, ?, ?, ?, ?)`,
      [userId || null, name, email, subject, body]
    );
    return res.insertId;
  },
  async find(id) {
    const [rows] = await db.query(`SELECT * FROM messages WHERE id = ? LIMIT 1`, [id]);
    return rows[0] || null;
  },
  // Scoped to the owner so one user can never read another's messages.
  async findForUser(id, userId) {
    const [rows] = await db.query(
      `SELECT * FROM messages WHERE id = ? AND user_id = ? LIMIT 1`,
      [id, userId]
    );
    return rows[0] || null;
  },
  async forUser(userId) {
    const [rows] = await db.query(
      `SELECT m.*, (SELECT COUNT(*) FROM message_replies r WHERE r.message_id = m.id) AS reply_count
         FROM messages m WHERE m.user_id = ? ORDER BY m.updated_at DESC`,
      [userId]
    );
    return rows;
  },
  async list(status) {
    const where = status ? 'WHERE m.status = ?' : '';
    const [rows] = await db.query(
      `SELECT m.*, (SELECT COUNT(*) FROM message_replies r WHERE r.message_id = m.id) AS reply_count
         FROM messages m ${where}
        ORDER BY m.admin_unread DESC, m.updated_at DESC LIMIT 200`,
      status ? [status] : []
    );
    return rows;
  },
  async replies(messageId) {
    const [rows] = await db.query(
      `SELECT r.*, u.display_name FROM message_replies r
         LEFT JOIN users u ON u.id = r.author_id
        WHERE r.message_id = ? ORDER BY r.created_at ASC, r.id ASC`,
      [messageId]
    );
    return rows;
  },
  async reply({ messageId, authorId, fromAdmin, body }) {
    await db.query(
      `INSERT INTO message_replies (message_id, author_id, from_admin, body) VALUES (?, ?, ?, ?)`,
      [messageId, authorId, fromAdmin ? 1 : 0, body]
    );
    // An admin reply marks the thread answered and unread for the user; a
    // user follow-up reopens it and flags it for the admins.
    await db.query(
      fromAdmin
        ? `UPDATE messages SET status = 'answered', user_unread = 1, admin_unread = 0 WHERE id = ?`
        : `UPDATE messages SET status = 'open', admin_unread = 1, user_unread = 0 WHERE id = ?`,
      [messageId]
    );
  },
  async setStatus(id, status) {
    await db.query(`UPDATE messages SET status = ?, admin_unread = 0 WHERE id = ?`, [status, id]);
  },
  async markRead(id, side) {
    const col = side === 'admin' ? 'admin_unread' : 'user_unread';
    await db.query(`UPDATE messages SET ${col} = 0 WHERE id = ?`, [id]);
  },
  async unreadForUser(userId) {
    const [[row]] = await db.query(
      `SELECT COUNT(*) AS n FROM messages WHERE user_id = ? AND user_unread = 1`,
      [userId]
    );
    return row.n;
  },
  async unreadForAdmin() {
    const [[row]] = await db.query(
      `SELECT COUNT(*) AS n FROM messages WHERE admin_unread = 1 AND status <> 'closed'`
    );
    return row.n;
  },
};

const Activity = {
  async logLogin(userId) {
    await db.query(`INSERT INTO login_events (user_id) VALUES (?)`, [userId]);
  },
  async logPageView({ path, visitorHash, isMember }) {
    await db.query(
      `INSERT INTO page_views (path, visitor_hash, is_member) VALUES (?, ?, ?)`,
      [path, visitorHash, isMember ? 1 : 0]
    );
  },
  // Most-read published articles over the last `days` days.
  async popularResources(days, limit) {
    const [rows] = await db.query(
      `SELECT r.id, r.title, r.category, r.summary, COUNT(*) AS views
         FROM page_views v
         JOIN resources r ON v.path = CONCAT('/resources/', r.id)
        WHERE v.created_at >= NOW() - INTERVAL ? DAY AND r.status = 'published'
        GROUP BY r.id, r.title, r.category, r.summary
        ORDER BY views DESC LIMIT ?`,
      [days, limit]
    );
    return rows;
  },
};

// Aggregate statistics for the admin dashboard. Everything here is counts —
// no individual's check-ins or browsing are exposed.
const Stats = {
  async overview() {
    const one = async (sql) => (await db.query(sql))[0][0];
    const [members, logins, checkins, visitors, messages, reports] = await Promise.all([
      one(`SELECT COUNT(*) AS total,
                  SUM(created_at >= NOW() - INTERVAL 30 DAY) AS new30,
                  SUM(is_active = 0) AS restricted
             FROM users`),
      one(`SELECT COUNT(DISTINCT CASE WHEN created_at >= CURDATE() THEN user_id END) AS usersToday,
                  COUNT(DISTINCT CASE WHEN created_at >= NOW() - INTERVAL 7 DAY THEN user_id END) AS users7,
                  COUNT(DISTINCT user_id) AS users30,
                  COUNT(*) AS logins30
             FROM login_events WHERE created_at >= NOW() - INTERVAL 30 DAY`),
      one(`SELECT COUNT(DISTINCT CASE WHEN created_at >= NOW() - INTERVAL 7 DAY THEN user_id END) AS users7,
                  COUNT(DISTINCT user_id) AS users30,
                  COUNT(*) AS total30
             FROM mood_checkins WHERE created_at >= NOW() - INTERVAL 30 DAY`),
      one(`SELECT COUNT(DISTINCT CASE WHEN created_at >= CURDATE() THEN visitor_hash END) AS today,
                  COUNT(DISTINCT CASE WHEN created_at >= NOW() - INTERVAL 7 DAY
                                      THEN CONCAT(DATE(created_at), visitor_hash) END) AS visits7,
                  SUM(created_at >= NOW() - INTERVAL 7 DAY) AS views7
             FROM page_views WHERE created_at >= NOW() - INTERVAL 7 DAY`),
      one(`SELECT SUM(status = 'open') AS open, SUM(admin_unread = 1 AND status <> 'closed') AS unread
             FROM messages`),
      one(`SELECT COUNT(*) AS open FROM reports WHERE status = 'open'`),
    ]);
    // SUM/COUNT come back as strings or null; normalise to numbers.
    const num = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Number(v || 0)]));
    return {
      members: num(members), logins: num(logins), checkins: num(checkins),
      visitors: num(visitors), messages: num(messages), reports: num(reports),
    };
  },

  // Per-day activity for the last `days` days (oldest first, gaps filled).
  async daily(days) {
    const [views] = await db.query(
      `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS d,
              COUNT(DISTINCT visitor_hash) AS visitors, COUNT(*) AS views
         FROM page_views WHERE created_at >= CURDATE() - INTERVAL ? DAY GROUP BY d`,
      [days - 1]
    );
    const [logins] = await db.query(
      `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS d, COUNT(DISTINCT user_id) AS n
         FROM login_events WHERE created_at >= CURDATE() - INTERVAL ? DAY GROUP BY d`,
      [days - 1]
    );
    const [checkins] = await db.query(
      `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS d, COUNT(*) AS n
         FROM mood_checkins WHERE created_at >= CURDATE() - INTERVAL ? DAY GROUP BY d`,
      [days - 1]
    );
    const byDay = (rows) => Object.fromEntries(rows.map((r) => [r.d, r]));
    const v = byDay(views), l = byDay(logins), c = byDay(checkins);
    const out = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const d = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0')].join('-');
      out.push({
        date: d,
        visitors: Number(v[d]?.visitors || 0),
        views: Number(v[d]?.views || 0),
        signins: Number(l[d]?.n || 0),
        checkins: Number(c[d]?.n || 0),
      });
    }
    return out;
  },

  // Page views grouped by page, with article/post titles where known.
  async topPages(days, limit = 15) {
    const [rows] = await db.query(
      `SELECT v.path, COUNT(*) AS views,
              COUNT(DISTINCT CONCAT(DATE(v.created_at), v.visitor_hash)) AS visitors,
              SUM(v.is_member) AS member_views,
              MAX(r.title) AS resource_title, MAX(p.title) AS post_title
         FROM page_views v
         LEFT JOIN resources r ON v.path = CONCAT('/resources/', r.id)
         LEFT JOIN posts p ON v.path = CONCAT('/community/', p.id)
        WHERE v.created_at >= NOW() - INTERVAL ? DAY
        GROUP BY v.path ORDER BY views DESC LIMIT ?`,
      [days, limit]
    );
    return rows;
  },

  async moodBreakdown(days) {
    const [rows] = await db.query(
      `SELECT mood, COUNT(*) AS n FROM mood_checkins
        WHERE created_at >= NOW() - INTERVAL ? DAY GROUP BY mood`,
      [days]
    );
    const order = ['very_low', 'low', 'okay', 'good', 'great'];
    const map = Object.fromEntries(rows.map((r) => [r.mood, Number(r.n)]));
    return order.map((mood) => ({ mood, n: map[mood] || 0 }));
  },

  // Per-account activity for the accounts page.
  async users() {
    const [rows] = await db.query(
      `SELECT u.id, u.display_name, u.email, u.is_active, u.created_at, r.name AS role,
              (SELECT MAX(created_at) FROM login_events l WHERE l.user_id = u.id) AS last_login,
              (SELECT COUNT(*) FROM login_events l WHERE l.user_id = u.id
                  AND l.created_at >= NOW() - INTERVAL 30 DAY) AS logins30,
              (SELECT COUNT(*) FROM posts p WHERE p.user_id = u.id) AS posts,
              (SELECT COUNT(*) FROM comments c WHERE c.user_id = u.id) AS comments
         FROM users u JOIN roles r ON r.id = u.role_id
        ORDER BY u.created_at DESC`
    );
    return rows;
  },
};

module.exports = {
  Messages, Activity, Stats,
  Users, Roles, Resources, Checkins, Posts, Comments, Reports, SupportContacts, Moderation,
};
