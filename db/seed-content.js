// Content seeder — safe to run against a live database, and safe to re-run.
//
//   node db/seed-content.js          articles + support contacts
//   node db/seed-content.js --demo   also demo users, posts, comments,
//                                    check-ins, reports and moderation log
//
// Only inserts what is missing (matched by title / name / email). The one
// exception: the three original placeholder articles are expanded if their
// text is still untouched. Never deletes or drops anything.
// Content lives in db/seed-data.js.
require('dotenv').config();
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const data = require('./seed-data');

const withDemo = process.argv.includes('--demo');

const hoursAgo = (h) => new Date(Date.now() - h * 3600 * 1000);

async function seedResources(conn) {
  const [[admin]] = await conn.query(
    `SELECT u.id FROM users u JOIN roles r ON r.id = u.role_id
      WHERE r.name = 'admin' ORDER BY u.id LIMIT 1`
  );
  let added = 0;
  let upgraded = 0;
  for (const r of data.resources) {
    const [[exists]] = await conn.query('SELECT id, body FROM resources WHERE title = ? LIMIT 1', [r.title]);
    if (exists) {
      // Replace the original one-paragraph placeholder, but never admin edits.
      if (data.legacyResourceBodies.some((start) => exists.body.startsWith(start))) {
        await conn.query('UPDATE resources SET summary = ?, body = ? WHERE id = ?', [r.summary, r.body, exists.id]);
        upgraded++;
      }
      continue;
    }
    await conn.query(
      `INSERT INTO resources (title, category, summary, body, status, author_id)
       VALUES (?, ?, ?, ?, 'published', ?)`,
      [r.title, r.category, r.summary, r.body, admin ? admin.id : null]
    );
    added++;
  }
  console.log(`✓ Resources: ${added} added, ${upgraded} placeholder articles expanded`);
}

async function seedSupportContacts(conn) {
  let added = 0;
  for (const c of data.supportContacts) {
    const [[exists]] = await conn.query('SELECT id FROM support_contacts WHERE name = ? LIMIT 1', [c.name]);
    if (exists) continue;
    await conn.query(
      `INSERT INTO support_contacts (name, description, phone, email, website, is_emergency, last_verified, is_published)
       VALUES (?, ?, ?, ?, ?, ?, NULL, 0)`,
      [c.name, c.description, c.phone || null, c.email || null, c.website || null, c.isEmergency]
    );
    added++;
  }
  console.log(`✓ Support contacts: ${added} added (unpublished — verify and publish in Admin → Support)`);
}

async function seedDemo(conn) {
  // Users: random password nobody knows, so the accounts cannot be signed in to.
  const users = {};
  const newUsers = new Set();
  for (const u of data.demoUsers) {
    const [[existing]] = await conn.query('SELECT id FROM users WHERE email = ? LIMIT 1', [u.email]);
    if (existing) {
      users[u.key] = existing.id;
      continue;
    }
    const [[role]] = await conn.query('SELECT id FROM roles WHERE name = ? LIMIT 1', [u.role]);
    const hash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);
    const [res] = await conn.query(
      `INSERT INTO users (role_id, display_name, email, password_hash, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      [role.id, u.displayName, u.email, hash, hoursAgo(24 * 30)]
    );
    users[u.key] = res.insertId;
    newUsers.add(u.key);
  }
  console.log(`✓ Demo users: ${newUsers.size} added`);

  // Posts + comments. A post that already exists is skipped with its comments.
  const comments = {};
  let postsAdded = 0;
  let commentsAdded = 0;
  for (const p of data.demoPosts) {
    const [[exists]] = await conn.query('SELECT id FROM posts WHERE title = ? LIMIT 1', [p.title]);
    if (exists) continue;
    const created = hoursAgo(p.hoursAgo);
    const [res] = await conn.query(
      `INSERT INTO posts (user_id, title, body, display_mode, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'visible', ?, ?)`,
      [users[p.author], p.title, p.body, p.displayMode, created, created]
    );
    postsAdded++;
    for (const c of p.comments) {
      const [cres] = await conn.query(
        `INSERT INTO comments (post_id, user_id, body, display_mode, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [res.insertId, users[c.author], c.body, c.displayMode, c.status || 'visible', hoursAgo(c.hoursAgo)]
      );
      if (c.key) comments[c.key] = cres.insertId;
      commentsAdded++;
    }
  }
  console.log(`✓ Demo posts: ${postsAdded} added, comments: ${commentsAdded} added`);

  // Check-ins only for users created in this run, so re-runs don't duplicate.
  let checkinsAdded = 0;
  for (const c of data.demoCheckins) {
    if (!newUsers.has(c.user)) continue;
    await conn.query(
      'INSERT INTO mood_checkins (user_id, mood, reflection, created_at) VALUES (?, ?, ?, ?)',
      [users[c.user], c.mood, c.reflection, hoursAgo(c.daysAgo * 24)]
    );
    checkinsAdded++;
  }
  console.log(`✓ Demo check-ins: ${checkinsAdded} added`);

  // Reports + moderation, only when their target comments were created now.
  const m = data.demoModeration;
  const [[moderator]] = await conn.query(
    `SELECT u.id FROM users u JOIN roles r ON r.id = u.role_id
      WHERE r.name = 'admin' ORDER BY u.id LIMIT 1`
  );
  let reportsAdded = 0;
  if (comments[m.actioned.comment]) {
    const [rep] = await conn.query(
      `INSERT INTO reports (reporter_id, target_type, target_id, reason, status, created_at)
       VALUES (?, 'comment', ?, ?, 'actioned', ?)`,
      [users[m.actioned.reporter], comments[m.actioned.comment], m.actioned.reason, hoursAgo(94)]
    );
    await conn.query(
      `INSERT INTO moderation_actions (moderator_id, report_id, target_type, target_id, action, notes, created_at)
       VALUES (?, ?, 'comment', ?, ?, ?, ?)`,
      [moderator ? moderator.id : null, rep.insertId, comments[m.actioned.comment], m.actioned.action, m.actioned.notes, hoursAgo(90)]
    );
    reportsAdded++;
  }
  if (comments[m.open.comment]) {
    await conn.query(
      `INSERT INTO reports (reporter_id, target_type, target_id, reason, status, created_at)
       VALUES (?, 'comment', ?, ?, 'open', ?)`,
      [users[m.open.reporter], comments[m.open.comment], m.open.reason, hoursAgo(20)]
    );
    reportsAdded++;
  }
  console.log(`✓ Demo reports: ${reportsAdded} added`);

  // Messages to the admins (skipped if the table doesn't exist yet — start
  // the app once so db/migrate.js creates it).
  const [[hasMessages]] = await conn.query(
    `SELECT COUNT(*) AS n FROM information_schema.tables
      WHERE table_schema = DATABASE() AND table_name = 'messages'`
  );
  let messagesAdded = 0;
  if (hasMessages.n) {
    for (const m of data.demoMessages) {
      const [[exists]] = await conn.query(
        'SELECT id FROM messages WHERE user_id = ? AND subject = ? LIMIT 1', [users[m.user], m.subject]
      );
      if (exists) continue;
      const [[u]] = await conn.query('SELECT display_name, email FROM users WHERE id = ?', [users[m.user]]);
      const last = m.replies[m.replies.length - 1];
      const status = !last ? 'open' : last.fromAdmin ? 'answered' : 'open';
      const [res] = await conn.query(
        `INSERT INTO messages (user_id, name, email, subject, body, status, admin_unread, user_unread, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`,
        [users[m.user], u.display_name, u.email, m.subject, m.body, status, status === 'open' ? 1 : 0,
          hoursAgo(m.hoursAgo), hoursAgo(last ? last.hoursAgo : m.hoursAgo)]
      );
      for (const r of m.replies) {
        await conn.query(
          `INSERT INTO message_replies (message_id, author_id, from_admin, body, created_at) VALUES (?, ?, ?, ?, ?)`,
          [res.insertId, r.fromAdmin ? (moderator ? moderator.id : null) : users[m.user], r.fromAdmin ? 1 : 0,
            r.body, hoursAgo(r.hoursAgo)]
        );
      }
      messagesAdded++;
    }
  }
  console.log(`✓ Demo messages: ${messagesAdded} added`);
}

async function run() {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await seedResources(conn);
    await seedSupportContacts(conn);
    if (withDemo) await seedDemo(conn);
    await conn.commit();
    console.log(withDemo ? '\nDone (with demo content).' : '\nDone. Add --demo for sample community content.');
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

run()
  .then(() => pool.end())
  .catch(async (err) => {
    console.error('✗ Seeding failed:', err.message);
    await pool.end().catch(() => {});
    process.exit(1);
  });
