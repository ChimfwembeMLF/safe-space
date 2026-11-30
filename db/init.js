// Database initialiser: creates the database, runs schema.sql and seed.sql,
// then creates the seed administrator with a securely hashed password.
//
//   npm run db:init
//
// Reads connection details and seed-admin credentials from .env.
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const DB_NAME = process.env.DB_NAME || 'safe_space';

async function run() {
  // Use the Unix socket only if it is set and actually exists on this machine;
  // otherwise fall back to host/port TCP so the config is portable.
  const useSocket = process.env.DB_SOCKET && fs.existsSync(process.env.DB_SOCKET);
  const connection = useSocket
    ? { socketPath: process.env.DB_SOCKET }
    : { host: process.env.DB_HOST || 'localhost', port: Number(process.env.DB_PORT) || 3306 };

  const base = {
    ...connection,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  };

  // 1. Ensure the database exists.
  const root = await mysql.createConnection(base);
  await root.query(
    `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
  );
  await root.end();
  console.log(`✓ Database '${DB_NAME}' ready`);

  // 2. Connect to the database and run schema + seed.
  const db = await mysql.createConnection({ ...base, database: DB_NAME });

  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await db.query(schema);
  console.log('✓ Schema applied');

  const seed = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');
  await db.query(seed); // multipleStatements is enabled on this connection
  console.log('✓ Seed data inserted');

  // 3. Create (or update) the seed administrator with a hashed password.
  const email = process.env.SEED_ADMIN_EMAIL || 'admin@safespace.local';
  const password = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe123!';
  const displayName = process.env.SEED_ADMIN_DISPLAY_NAME || 'Site Administrator';
  const hash = await bcrypt.hash(password, 12);

  const [[adminRole]] = await db.query(`SELECT id FROM roles WHERE name = 'admin' LIMIT 1`);
  if (!adminRole) throw new Error("Role 'admin' not found — did the seed run?");

  await db.query(
    `INSERT INTO users (role_id, display_name, email, password_hash)
       VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role_id = VALUES(role_id)`,
    [adminRole.id, displayName, email, hash]
  );
  console.log(`✓ Admin account ready: ${email}`);

  await db.end();
  console.log('\nDone. Start the app with: npm run dev');
}

run().catch((err) => {
  console.error('\n✗ Database init failed:', err.message);
  process.exit(1);
});
