const express = require('express');
const db = require('../db');
const { getUser } = require('../users');
const { todayIn } = require('../dates');

const router = express.Router();

function parseId(value) {
  const id = Number.parseInt(value, 10);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// Make sure the habit exists and belongs to this user
async function findHabit(habitId, userId) {
  const { rows } = await db.query(
    'SELECT id FROM habits WHERE id = $1 AND user_id = $2 AND NOT archived',
    [habitId, userId]
  );
  return rows[0] || null;
}

router.get('/', async (req, res) => {
  const { rows } = await db.query(
    'SELECT id, name, created_on FROM habits WHERE user_id = $1 AND NOT archived ORDER BY id',
    [req.userId]
  );
  res.json(rows);
});

router.post('/', async (req, res) => {
  const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
  if (name.length === 0 || name.length > 60) {
    return res.status(400).json({ error: 'Habit name needs 1 to 60 characters' });
  }

  const user = await getUser(req.userId);
  const { rows } = await db.query(
    'INSERT INTO habits (user_id, name, created_on) VALUES ($1, $2, $3) RETURNING id, name, created_on',
    [req.userId, name, todayIn(user.timezone)]
  );
  res.status(201).json(rows[0]);
});

// Hide the habit instead of deleting it so its history is kept
router.delete('/:id', async (req, res) => {
  const habitId = parseId(req.params.id);
  if (!habitId) return res.status(400).json({ error: 'Bad habit id' });

  const { rowCount } = await db.query(
    'UPDATE habits SET archived = true WHERE id = $1 AND user_id = $2 AND NOT archived',
    [habitId, req.userId]
  );
  if (rowCount === 0) return res.status(404).json({ error: 'Habit not found' });
  res.status(204).end();
});

// Mark a habit done for today
router.post('/:id/checkin', async (req, res) => {
  const habitId = parseId(req.params.id);
  if (!habitId) return res.status(400).json({ error: 'Bad habit id' });
  if (!(await findHabit(habitId, req.userId))) {
    return res.status(404).json({ error: 'Habit not found' });
  }

  const user = await getUser(req.userId);
  const today = todayIn(user.timezone);

  // Doing it twice in one day doesn't count twice
  await db.query(
    'INSERT INTO checkins (habit_id, day) VALUES ($1, $2) ON CONFLICT (habit_id, day) DO NOTHING',
    [habitId, today]
  );
  res.status(201).json({ habitId, day: today });
});

// Undo today's check in if it was a mistake
router.delete('/:id/checkin', async (req, res) => {
  const habitId = parseId(req.params.id);
  if (!habitId) return res.status(400).json({ error: 'Bad habit id' });
  if (!(await findHabit(habitId, req.userId))) {
    return res.status(404).json({ error: 'Habit not found' });
  }

  const user = await getUser(req.userId);
  await db.query('DELETE FROM checkins WHERE habit_id = $1 AND day = $2', [
    habitId,
    todayIn(user.timezone),
  ]);
  res.status(204).end();
});

module.exports = router;
