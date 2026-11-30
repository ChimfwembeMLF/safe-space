-- =====================================================================
--  Safe Space — complete importable database
--  Import this one file to get the database, schema, seed data and an
--  administrator account in one step.
--
--  phpMyAdmin:  Import tab -> choose this file -> Go
--  Command line: mysql -u root -p < db/safe_space.sql
--
--  Default admin login (change the password after first sign-in):
--    email:    admin@safespace.local
--    password: ChangeMe123!
-- =====================================================================

CREATE DATABASE IF NOT EXISTS `safe_space`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `safe_space`;

SET FOREIGN_KEY_CHECKS = 0;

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

-- ---------------------------------------------------------------------
-- Schema
-- ---------------------------------------------------------------------

-- Roles — user roles and permissions.
CREATE TABLE roles (
  id          INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  name        VARCHAR(50) NOT NULL UNIQUE,         -- 'user', 'support', 'admin'
  description VARCHAR(255) NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Users — account details, limited to what is necessary.
CREATE TABLE users (
  id            INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  role_id       INT UNSIGNED NOT NULL,
  display_name  VARCHAR(100) NOT NULL,
  email         VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,             -- bcrypt; never plaintext
  is_active     TINYINT(1) NOT NULL DEFAULT 1,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Resources — educational articles and other approved materials.
CREATE TABLE resources (
  id          INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  title       VARCHAR(200) NOT NULL,
  category    VARCHAR(80) NOT NULL,
  summary     VARCHAR(500) NULL,
  body        MEDIUMTEXT NOT NULL,
  status      ENUM('draft','published','archived') NOT NULL DEFAULT 'draft',
  author_id   INT UNSIGNED NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_resources_author FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_resources_status (status),
  INDEX idx_resources_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Mood_Checkins — optional, private emotional check-ins.
CREATE TABLE mood_checkins (
  id          INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  user_id     INT UNSIGNED NOT NULL,
  mood        ENUM('very_low','low','okay','good','great') NOT NULL,
  reflection  VARCHAR(1000) NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_checkins_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_checkins_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Posts — community discussion posts, with public display identity settings.
CREATE TABLE posts (
  id              INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  user_id         INT UNSIGNED NOT NULL,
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

-- Reports — user-submitted reports about potentially harmful content.
CREATE TABLE reports (
  id             INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  reporter_id    INT UNSIGNED NULL,
  target_type    ENUM('post','comment') NOT NULL,
  target_id      INT UNSIGNED NOT NULL,
  reason         VARCHAR(500) NOT NULL,
  status         ENUM('open','reviewed','actioned','dismissed') NOT NULL DEFAULT 'open',
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reports_reporter FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_reports_status (status),
  INDEX idx_reports_target (target_type, target_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Support_Contacts — verified support organisations with review dates.
CREATE TABLE support_contacts (
  id              INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  name            VARCHAR(200) NOT NULL,
  description     VARCHAR(500) NULL,
  phone           VARCHAR(50) NULL,
  email           VARCHAR(190) NULL,
  website         VARCHAR(255) NULL,
  is_emergency    TINYINT(1) NOT NULL DEFAULT 0,
  last_verified   DATE NULL,
  is_published    TINYINT(1) NOT NULL DEFAULT 0,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Moderation_Actions — records of moderation decisions.
CREATE TABLE moderation_actions (
  id            INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  moderator_id  INT UNSIGNED NULL,
  report_id     INT UNSIGNED NULL,
  target_type   ENUM('post','comment','user') NOT NULL,
  target_id     INT UNSIGNED NOT NULL,
  action        VARCHAR(100) NOT NULL,
  notes         VARCHAR(500) NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_modactions_mod FOREIGN KEY (moderator_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_modactions_report FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Seed data
-- ---------------------------------------------------------------------

INSERT INTO roles (name, description) VALUES
  ('user',    'General user: browse, check in, participate in moderated discussion.'),
  ('support', 'Support personnel: limited access for authorised support or referral duties.'),
  ('admin',   'Administrator: manage content, accounts and moderation.');

-- Administrator account.
-- Password is 'ChangeMe123!' stored as a bcrypt hash. Change it after first sign-in.
INSERT INTO users (role_id, display_name, email, password_hash)
SELECT id, 'Site Administrator', 'admin@safespace.local',
       '$2a$12$fXixDMQjC3SrOsKb/O.T1OY32hlzb5ht4wxnTtbwOtTZLUZAM11me'
  FROM roles WHERE name = 'admin';

-- Sample published resources (educational, non-clinical).
INSERT INTO resources (title, category, summary, body, status) VALUES
  ('Understanding Stress', 'stress',
   'What stress is, common signs, and simple ways to cope.',
   'Stress is a normal response to pressure. This is general educational information and not a substitute for professional advice. If stress feels overwhelming, consider reaching out to a trusted person or a verified support service listed on this site.',
   'published'),
  ('Coping with Anxiety', 'anxiety',
   'Everyday grounding techniques and when to seek help.',
   'Anxiety can show up as worry, restlessness or physical tension. Breathing exercises and routine can help some people. This information is educational only. If anxiety affects your daily life, please speak with a qualified professional.',
   'published'),
  ('Caring for Your Well-being', 'self-care',
   'Small, sustainable habits that support emotional health.',
   'Self-care includes rest, connection, movement and asking for help. There is no single right way. Be gentle with yourself, and use the support directory if you would like to talk to someone.',
   'published');

-- Verified support contacts (replace with confirmed local details before launch).
INSERT INTO support_contacts (name, description, phone, email, website, is_emergency, last_verified, is_published) VALUES
  ('Emergency Services (Zambia)', 'For immediate, life-threatening emergencies.', '991', NULL, NULL, 1, NULL, 1),
  ('Example Counselling Line', 'Placeholder — confirm and verify before publication.', '000-000-0000', NULL, NULL, 0, NULL, 0);

-- Done.
