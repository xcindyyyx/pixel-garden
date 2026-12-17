const express = require('express');
const db = require('../db');
const { getUser } = require('../users');
const { isValidTimeZone } = require('../dates');
const { MODES } = require('../garden');

const router = express.Router();

router.get('/', async (req, res) => {
  const user = await getUser(req.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ id: user.id, email: user.email, timezone: user.timezone, mode: user.mode });
});

// Change difficulty mode or time zone
router.patch('/', async (req, res) => {
  const { mode, timezone } = req.body;

  if (mode !== undefined && !MODES.includes(mode)) {
    return res.status(400).json({ error: 'Mode must be easy medium or hard' });
  }
  if (timezone !== undefined && !isValidTimeZone(timezone)) {
    return res.status(400).json({ error: 'Unknown time zone' });
  }

  // COALESCE keeps the old value when a field isn't sent
  const { rows } = await db.query(
    `UPDATE users
     SET mode = COALESCE($1, mode), timezone = COALESCE($2, timezone)
     WHERE id = $3
     RETURNING id, email, timezone, mode`,
    [mode ?? null, timezone ?? null, req.userId]
  );
  res.json(rows[0]);
});

module.exports = router;
