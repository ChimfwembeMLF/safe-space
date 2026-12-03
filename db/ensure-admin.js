// Non-destructive admin bootstrap, safe to run on every container start.
//
//   node db/ensure-admin.js
//
// - If no user with SEED_ADMIN_EMAIL exists, creates it as an admin.
// - If that user still has the publicly documented default password
//   (ChangeMe123!), replaces it with SEED_ADMIN_PASSWORD.
// - Otherwise leaves the account alone, so a password changed in the app
//   is never overwritten.
//
// Unlike db/init.js, this never drops or recreates tables.
require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const DEFAULT_PASSWORD = 'ChangeMe123!';

async function waitForDb(retries = 30) {
  for (let i = 1; ; i++) {
    try {
      await pool.query('SELECT 1');
      return;
    } catch (err) {
      if (i >= retries) throw err;
      console.log(`Waiting for database (${i}/${retries})…`);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

async function run() {
  const email = process.env.SEED_ADMIN_EMAIL || 'admin@safespace.local';
  const password = process.env.SEED_ADMIN_PASSWORD;
  const displayName = process.env.SEED_ADMIN_DISPLAY_NAME || 'Site Administrator';

  if (!password || password === DEFAULT_PASSWORD) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Set SEED_ADMIN_PASSWORD to a strong, non-default password.');
    }
    console.log('SEED_ADMIN_PASSWORD not set; skipping admin bootstrap.');
    return;
  }

  await waitForDb();

  const [[existing]] = await pool.query(
    'SELECT id, password_hash FROM users WHERE email = ? LIMIT 1',
    [email]
  );

  if (!existing) {
    const [[adminRole]] = await pool.query(`SELECT id FROM roles WHERE name = 'admin' LIMIT 1`);
    if (!adminRole) throw new Error("Role 'admin' not found — was the database initialised?");
    await pool.query(
      'INSERT INTO users (role_id, display_name, email, password_hash) VALUES (?, ?, ?, ?)',
      [adminRole.id, displayName, email, await bcrypt.hash(password, 12)]
    );
    console.log(`✓ Admin account created: ${email}`);
  } else if (await bcrypt.compare(DEFAULT_PASSWORD, existing.password_hash)) {
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [
      await bcrypt.hash(password, 12),
      existing.id,
    ]);
    console.log(`✓ Default admin password replaced for: ${email}`);
  } else {
    console.log(`✓ Admin account already configured: ${email}`);
  }
}

run()
  .then(() => pool.end())
  .catch(async (err) => {
    console.error('✗ Admin bootstrap failed:', err.message);
    await pool.end().catch(() => {});
    process.exit(1);
  });
