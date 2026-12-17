const express = require('express');
const bcrypt = require('bcryptjs');
const { rateLimit, MemoryStore } = require('express-rate-limit');
const db = require('../db');
const { signToken } = require('../auth');
const { isValidTimeZone } = require('../dates');

const router = express.Router();

const TOO_MANY = 'Too many attempts. Try again in a few minutes';
const MAX_FAILED_LOGINS = 5;
const LOCK_MINUTES = 10;

// Loose limit per IP on login and sign up
// The limit is read on every request so tests can change it
const ipStore = new MemoryStore();
const ipLimiter = rateLimit({
  windowMs: (Number(process.env.AUTH_RATE_LIMIT_WINDOW_MINUTES) || 15) * 60 * 1000,
  limit: () => Number(process.env.AUTH_RATE_LIMIT_MAX) || 20,
  store: ipStore,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: TOO_MANY },
});

// Clears every IP counter. Used by tests
function resetRateLimit() {
  ipStore.resetAll();
}

function cleanEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

router.post('/register', ipLimiter, async (req, res) => {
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

router.post('/login', ipLimiter, async (req, res) => {
  const email = cleanEmail(req.body.email);
  const { password } = req.body;

  // Use the database clock for the lock so server time can't drift from it
  const { rows } = await db.query(
    'SELECT id, password_hash, locked_until > now() AS locked FROM users WHERE email = $1',
    [email]
  );
  const user = rows[0];

  // Locked accounts are refused without checking the password
  if (user && user.locked) {
    return res.status(429).json({ error: TOO_MANY });
  }

  const matches = user && typeof password === 'string' && (await bcrypt.compare(password, user.password_hash));

  if (user && !matches) {
    // One statement so two requests at once can't miss a count
    // If an old lock has ended the count starts again from 1
    await db.query(
      `UPDATE users SET
         failed_logins = CASE WHEN locked_until <= now() THEN 1 ELSE failed_logins + 1 END,
         locked_until = CASE
           WHEN (CASE WHEN locked_until <= now() THEN 1 ELSE failed_logins + 1 END) >= $2
             THEN now() + make_interval(mins => $3)
           WHEN locked_until <= now() THEN NULL
           ELSE locked_until
         END
       WHERE id = $1`,
      [user.id, MAX_FAILED_LOGINS, LOCK_MINUTES]
    );
  }

  // Same message either way so people can't check which emails exist
  if (!matches) {
    return res.status(401).json({ error: 'Wrong email or password' });
  }

  // Reset the count, unless another request locked the account in the meantime
  const reset = await db.query(
    `UPDATE users SET failed_logins = 0, locked_until = NULL
     WHERE id = $1 AND (locked_until IS NULL OR locked_until <= now())`,
    [user.id]
  );
  if (reset.rowCount === 0) {
    return res.status(429).json({ error: TOO_MANY });
  }

  res.json({ token: signToken(user.id) });
});

module.exports = router;
module.exports.resetRateLimit = resetRateLimit;
