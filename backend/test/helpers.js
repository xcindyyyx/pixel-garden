// Shared setup for the API tests
// They run against TEST_DATABASE_URL and wipe it, so never point it at real data
require('dotenv').config();
const fs = require('fs');
const path = require('path');

const testDbUrl = process.env.TEST_DATABASE_URL;

// Refuse to use the main database by mistake
const hasTestDb = Boolean(testDbUrl) && testDbUrl !== process.env.DATABASE_URL;
const skipReason = hasTestDb ? false : 'Set TEST_DATABASE_URL to a separate database to run the API tests';

// These must be set before the app is loaded
if (hasTestDb) process.env.DATABASE_URL = testDbUrl;
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
// High so normal tests never hit the IP limit
process.env.AUTH_RATE_LIMIT_MAX = '1000';

const app = require('../src/server');
const db = require('../src/db');
const { resetRateLimit } = require('../src/routes/auth');

// Make the tables once
async function setupDb() {
  const sql = fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8');
  await db.query(sql);
}

// Empty every table and IP counter before each test
async function resetDb() {
  await db.query('TRUNCATE users, habits, checkins RESTART IDENTITY CASCADE');
  resetRateLimit();
}

async function closeDb() {
  await db.pool.end();
}

module.exports = { app, db, skipReason, setupDb, resetDb, closeDb };
