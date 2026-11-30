-- Safe Space — baseline seed data (roles, sample resources, support contacts).
-- The admin user is created by `npm run db:init` so its password can be hashed.

INSERT INTO roles (name, description) VALUES
  ('user',    'General user: browse, check in, participate in moderated discussion.'),
  ('support', 'Support personnel: limited access for authorised support or referral duties.'),
  ('admin',   'Administrator: manage content, accounts and moderation.')
ON DUPLICATE KEY UPDATE description = VALUES(description);

-- Sample published resources (FR-04). Educational, non-clinical.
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

-- Verified support contacts (FR-12). Replace with confirmed local details before launch.
INSERT INTO support_contacts (name, description, phone, email, website, is_emergency, last_verified, is_published) VALUES
  ('Emergency Services (Zambia)', 'For immediate, life-threatening emergencies.', '991', NULL, NULL, 1, NULL, 1),
  ('Example Counselling Line', 'Placeholder — confirm and verify before publication.', '000-000-0000', NULL, NULL, 0, NULL, 0);
