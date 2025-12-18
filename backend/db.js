const { Pool } = require('pg');

// Prefer DATABASE_URL from environment (.env) for flexibility in local/dev
const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "logistics",
  password: process.env.DB_PASSWORD || "yourpassword",
  port: 5432,
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool
};