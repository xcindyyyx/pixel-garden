// Fills the database with demo users and habits
// Safe to rerun: it deletes the demo users first
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool } = require('../src/db');
const { todayIn, addDays } = require('../src/dates');

const TIMEZONE = 'America/Chicago';

const DEMO = { email: 'demo@pixelgarden.app', password: 'demo12345' };
const NEW_USER = { email: 'new@pixelgarden.app', password: 'newuser123' };

// Each habit is done every day from first to last, counted back from today
// 0 is today, 1 is yesterday and so on
const HABITS = [
  { name: 'Drink water', first: 24, last: 0 }, // bloom, healthy
  { name: 'Read 10 pages', first: 4, last: 1 }, // small plant, healthy
  { name: 'Stretch', first: 6, last: 2 }, // wilted
  { name: 'Practice guitar', first: 12, last: 6 }, // dead
];

async function createUser(client, { email, password }) {
  // Same hashing as the register route so login works
  const passwordHash = await bcrypt.hash(password, 10);
  const { rows } = await client.query(
    'INSERT INTO users (email, password_hash, timezone, mode) VALUES ($1, $2, $3, $4) RETURNING id',
    [email, passwordHash, TIMEZONE, 'medium']
  );
  return rows[0].id;
}

async function main() {
  const today = todayIn(TIMEZONE);
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Delete old demo users and everything they own so the seed can run again
    await client.query('DELETE FROM users WHERE email = ANY($1)', [[DEMO.email, NEW_USER.email]]);

    const demoId = await createUser(client, DEMO);

    for (const habit of HABITS) {
      const { rows } = await client.query(
        'INSERT INTO habits (user_id, name, created_on) VALUES ($1, $2, $3) RETURNING id',
        [demoId, habit.name, addDays(today, -30)]
      );
      const habitId = rows[0].id;

      for (let back = habit.first; back >= habit.last; back -= 1) {
        await client.query('INSERT INTO checkins (habit_id, day) VALUES ($1, $2)', [
          habitId,
          addDays(today, -back),
        ]);
      }
    }

    await createUser(client, NEW_USER);

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }

  console.log(`Seeded demo data for ${today} (${TIMEZONE})`);
  console.log(`  Demo garden: ${DEMO.email} / ${DEMO.password}`);
  console.log(`  Empty garden: ${NEW_USER.email} / ${NEW_USER.password}`);
}

main()
  .catch((err) => {
    console.error('Could not seed the database:', err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
