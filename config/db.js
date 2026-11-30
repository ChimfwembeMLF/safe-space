// MySQL connection pool, shared across the app.
require('dotenv').config();
const fs = require('fs');
const mysql = require('mysql2/promise');

// Use a Unix socket only when DB_SOCKET is set AND that socket actually exists
// on this machine (e.g. XAMPP's mysql.sock on macOS). Otherwise fall back to
// host/port TCP, so the same configuration is portable to other computers.
const useSocket = process.env.DB_SOCKET && fs.existsSync(process.env.DB_SOCKET);
const connection = useSocket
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
