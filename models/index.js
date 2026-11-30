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

module.exports = {
  Users, Roles, Resources, Checkins, Posts, Comments, Reports, SupportContacts, Moderation,
};
