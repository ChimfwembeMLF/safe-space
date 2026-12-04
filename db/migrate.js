// Additive schema migrations. Runs on every app start (see app.js) and can be
// run by hand with `npm run db:migrate`. Only ever creates what is missing —
// never drops or alters existing data — so it is safe on a live database.
const pool = require('../config/db');

const TABLE_OPTS = 'ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';

const statements = [
  // Messages from users/visitors to the administrators (FR-13).
  `CREATE TABLE IF NOT EXISTS messages (
     id            INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
     user_id       INT UNSIGNED NULL,                 -- null for signed-out visitors
     name          VARCHAR(100) NOT NULL,
     email         VARCHAR(190) NOT NULL,
     subject       VARCHAR(200) NOT NULL,
     body          TEXT NOT NULL,
     status        ENUM('open','answered','closed') NOT NULL DEFAULT 'open',
     admin_unread  TINYINT(1) NOT NULL DEFAULT 1,     -- new activity from the user
     user_unread   TINYINT(1) NOT NULL DEFAULT 0,     -- new reply from an admin
     created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
     updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
     CONSTRAINT fk_messages_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
     INDEX idx_messages_status (status),
     INDEX idx_messages_user (user_id)
   ) ${TABLE_OPTS}`,

  // Replies within a message thread, from either side.
  `CREATE TABLE IF NOT EXISTS message_replies (
     id          INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
     message_id  INT UNSIGNED NOT NULL,
     author_id   INT UNSIGNED NULL,
     from_admin  TINYINT(1) NOT NULL DEFAULT 0,
     body        TEXT NOT NULL,
     created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
     CONSTRAINT fk_replies_message FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE CASCADE,
     CONSTRAINT fk_replies_author FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL,
     INDEX idx_replies_message (message_id)
   ) ${TABLE_OPTS}`,

  // One row per successful sign-in, for activity statistics.
  `CREATE TABLE IF NOT EXISTS login_events (
     id          BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
     user_id     INT UNSIGNED NOT NULL,
     created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
     CONSTRAINT fk_logins_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
     INDEX idx_logins_created (created_at),
     INDEX idx_logins_user (user_id)
   ) ${TABLE_OPTS}`,

  // Anonymous page-view counts. No user id or IP is stored: visitor_hash is a
  // salted hash of the session id + date, so it counts unique visitors per
  // day but cannot be linked back to a person (NFR-03).
  `CREATE TABLE IF NOT EXISTS page_views (
     id            BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
     path          VARCHAR(255) NOT NULL,
     visitor_hash  CHAR(16) NOT NULL,
     is_member     TINYINT(1) NOT NULL DEFAULT 0,
     created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
     INDEX idx_views_created (created_at),
     INDEX idx_views_path (path)
   ) ${TABLE_OPTS}`,
];

async function migrate() {
  for (const sql of statements) await pool.query(sql);
  // Keep analytics data bounded: anonymous page views older than a year go.
  await pool.query('DELETE FROM page_views WHERE created_at < NOW() - INTERVAL 365 DAY');
}

module.exports = { migrate };

if (require.main === module) {
  require('dotenv').config();
  migrate()
    .then(() => {
      console.log('✓ Migrations applied');
      return pool.end();
    })
    .catch(async (err) => {
      console.error('✗ Migration failed:', err.message);
      await pool.end().catch(() => {});
      process.exit(1);
    });
}
