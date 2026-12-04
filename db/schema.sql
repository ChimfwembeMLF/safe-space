-- Safe Space — database schema
-- Entities proposed in the SRS (§7). Designed to minimise collection of
-- sensitive information. Uses InnoDB + utf8mb4 for full Unicode support.

SET FOREIGN_KEY_CHECKS = 0;

-- Tables added by db/migrate.js (recreated automatically when the app starts).
DROP TABLE IF EXISTS message_replies;
DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS login_events;
DROP TABLE IF EXISTS page_views;
DROP TABLE IF EXISTS moderation_actions;
DROP TABLE IF EXISTS reports;
DROP TABLE IF EXISTS comments;
DROP TABLE IF EXISTS posts;
DROP TABLE IF EXISTS mood_checkins;
DROP TABLE IF EXISTS resources;
DROP TABLE IF EXISTS support_contacts;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS roles;

SET FOREIGN_KEY_CHECKS = 1;

-- Roles — user roles and permissions.
CREATE TABLE roles (
  id          INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  name        VARCHAR(50) NOT NULL UNIQUE,         -- 'user', 'support', 'admin'
  description VARCHAR(255) NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Users — account details, limited to what is necessary (NFR-03).
CREATE TABLE users (
  id            INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  role_id       INT UNSIGNED NOT NULL,
  display_name  VARCHAR(100) NOT NULL,             -- public/pseudonymous handle
  email         VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,             -- bcrypt; never plaintext (NFR-01)
  is_active     TINYINT(1) NOT NULL DEFAULT 1,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Resources — educational articles and other approved materials (FR-04/FR-14).
CREATE TABLE resources (
  id          INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  title       VARCHAR(200) NOT NULL,
  category    VARCHAR(80) NOT NULL,                -- e.g. stress, anxiety, self-care
  summary     VARCHAR(500) NULL,
  body        MEDIUMTEXT NOT NULL,
  status      ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
  author_id   INT UNSIGNED NULL,                   -- administrator who authored it
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_resources_author FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_resources_status (status),
  INDEX idx_resources_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Mood_Checkins — optional, private emotional check-ins (FR-05/FR-06).
-- Visible only to the owning user. Stored only where justified (NFR-03).
CREATE TABLE mood_checkins (
  id          INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  user_id     INT UNSIGNED NOT NULL,
  mood        ENUM('very_low','low','okay','good','great') NOT NULL,
  reflection  VARCHAR(1000) NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_checkins_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_checkins_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Posts — community discussion posts, with public display identity settings (FR-07/FR-08).
CREATE TABLE posts (
  id              INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  user_id         INT UNSIGNED NOT NULL,           -- retained for moderation; not shown when anonymous
  title           VARCHAR(200) NOT NULL,
  body            TEXT NOT NULL,
  display_mode    ENUM('name','anonymous') NOT NULL DEFAULT 'anonymous',
  status          ENUM('visible','hidden','removed') NOT NULL DEFAULT 'visible',
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_posts_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_posts_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Comments — responses to discussion posts.
CREATE TABLE comments (
  id            INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  post_id       INT UNSIGNED NOT NULL,
  user_id       INT UNSIGNED NOT NULL,
  body          TEXT NOT NULL,
  display_mode  ENUM('name','anonymous') NOT NULL DEFAULT 'anonymous',
  status        ENUM('visible','hidden','removed') NOT NULL DEFAULT 'visible',
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_comments_post FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  CONSTRAINT fk_comments_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_comments_post (post_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Reports — user-submitted reports about potentially harmful content (FR-09).
CREATE TABLE reports (
  id             INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  reporter_id    INT UNSIGNED NULL,                -- null if reporter later deleted
  target_type    ENUM('post','comment') NOT NULL,
  target_id      INT UNSIGNED NOT NULL,
  reason         VARCHAR(500) NOT NULL,
  status         ENUM('open','reviewed','actioned','dismissed') NOT NULL DEFAULT 'open',
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reports_reporter FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_reports_status (status),
  INDEX idx_reports_target (target_type, target_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Support_Contacts — verified support organisations with review dates (FR-12).
CREATE TABLE support_contacts (
  id              INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  name            VARCHAR(200) NOT NULL,
  description     VARCHAR(500) NULL,
  phone           VARCHAR(50) NULL,
  email           VARCHAR(190) NULL,
  website         VARCHAR(255) NULL,
  is_emergency    TINYINT(1) NOT NULL DEFAULT 0,   -- surfaced in crisis section
  last_verified   DATE NULL,                        -- "date last checked"
  is_published    TINYINT(1) NOT NULL DEFAULT 0,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Moderation_Actions — records of moderation decisions (FR-10).
CREATE TABLE moderation_actions (
  id            INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  moderator_id  INT UNSIGNED NULL,
  report_id     INT UNSIGNED NULL,
  target_type   ENUM('post','comment','user') NOT NULL,
  target_id     INT UNSIGNED NOT NULL,
  action        VARCHAR(100) NOT NULL,             -- e.g. hide, remove, dismiss, restrict
  notes         VARCHAR(500) NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_modactions_mod FOREIGN KEY (moderator_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_modactions_report FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
