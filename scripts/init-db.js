// Creates the tables from db/schema.sql
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { pool } = require('../src/db');

async function main() {
  const sql = fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8');
  await pool.query(sql);
  console.log('Database tables are ready');
  await pool.end();
}

main().catch((err) => {
  console.error('Could not set up the database:', err.message);
  process.exit(1);
});
