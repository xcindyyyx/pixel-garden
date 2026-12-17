const { Pool, types } = require('pg');

// Return DATE columns as plain strings like 2026-12-17
// Otherwise pg turns them into JS dates and time zones can shift the day
types.setTypeParser(1082, (value) => value);

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

module.exports = {
  pool,
  query: (text, params) => pool.query(text, params),
};
