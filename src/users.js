const db = require('./db');

// Get the logged in user's settings
async function getUser(userId) {
  const { rows } = await db.query(
    'SELECT id, email, timezone, mode, garden_wiped_on FROM users WHERE id = $1',
    [userId]
  );
  return rows[0] || null;
}

module.exports = { getUser };
