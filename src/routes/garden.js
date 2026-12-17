const express = require('express');
const db = require('../db');
const { getUser } = require('../users');
const { todayIn } = require('../dates');
const { buildGarden } = require('../garden');

const router = express.Router();

// Load every active habit with the list of days it was done
async function loadHabits(userId) {
  const { rows } = await db.query(
    `SELECT h.id, h.name, h.created_on,
       COALESCE(array_agg(c.day::text ORDER BY c.day) FILTER (WHERE c.day IS NOT NULL), '{}') AS days
     FROM habits h
     LEFT JOIN checkins c ON c.habit_id = h.id
     WHERE h.user_id = $1 AND NOT h.archived
     GROUP BY h.id
     ORDER BY h.id`,
    [userId]
  );
  return rows;
}

router.get('/', async (req, res) => {
  const user = await getUser(req.userId);
  const today = todayIn(user.timezone);
  const habits = await loadHabits(user.id);

  let wipedOn = user.garden_wiped_on;
  let { plants, shouldWipe } = buildGarden({ mode: user.mode, wipedOn, habits, today });
  let wipedToday = false;

  // Hard mode: a missed day wipes the whole garden and everything starts over today
  if (shouldWipe) {
    await db.query('UPDATE users SET garden_wiped_on = $1 WHERE id = $2', [today, user.id]);
    wipedOn = today;
    wipedToday = true;
    ({ plants } = buildGarden({ mode: user.mode, wipedOn, habits, today }));
  }

  res.json({ today, mode: user.mode, wipedToday, plants });
});

module.exports = router;
