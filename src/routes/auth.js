const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { signToken } = require('../auth');
const { isValidTimeZone } = require('../dates');

const router = express.Router();

function cleanEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

router.post('/register', async (req, res) => {
  const email = cleanEmail(req.body.email);
  const { password } = req.body;
  // The browser sends its time zone so "today" matches the user's clock
  const timezone = isValidTimeZone(req.body.timezone) ? req.body.timezone : 'UTC';

  if (!email.includes('@')) {
    return res.status(400).json({ error: 'Please enter a valid email' });
  }
  if (typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ error: 'Password needs at least 8 characters' });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const { rows } = await db.query(
      'INSERT INTO users (email, password_hash, timezone) VALUES ($1, $2, $3) RETURNING id',
      [email, passwordHash, timezone]
    );
    res.status(201).json({ token: signToken(rows[0].id) });
  } catch (err) {
    // 23505 means the email is already taken
    if (err.code === '23505') {
      return res.status(409).json({ error: 'That email already has an account' });
    }
    throw err;
  }
});

router.post('/login', async (req, res) => {
  const email = cleanEmail(req.body.email);
  const { password } = req.body;

  const { rows } = await db.query('SELECT id, password_hash FROM users WHERE email = $1', [email]);
  const user = rows[0];
  const matches = user && typeof password === 'string' && (await bcrypt.compare(password, user.password_hash));

  // Same message either way so people can't check which emails exist
  if (!matches) {
    return res.status(401).json({ error: 'Wrong email or password' });
  }

  res.json({ token: signToken(user.id) });
});

module.exports = router;
