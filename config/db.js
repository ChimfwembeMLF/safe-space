// MySQL connection pool, shared across the app.
require('dotenv').config();
const mysql = require('mysql2/promise');

// Connect via Unix socket when DB_SOCKET is set (e.g. XAMPP's mysql.sock),
// otherwise fall back to host/port TCP.
const connection = process.env.DB_SOCKET
  ? { socketPath: process.env.DB_SOCKET }
  : { host: process.env.DB_HOST || 'localhost', port: Number(process.env.DB_PORT) || 3306 };

const pool = mysql.createPool({
  ...connection,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'safe_space',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4_unicode_ci',
  dateStrings: true,
});

module.exports = pool;
