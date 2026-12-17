-- Pixel Garden database schema
-- Run with: npm run db:init

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  -- Used to figure out what "today" means for this user
  timezone TEXT NOT NULL DEFAULT 'America/Chicago',
  mode TEXT NOT NULL DEFAULT 'medium' CHECK (mode IN ('easy', 'medium', 'hard')),
  -- Hard mode sets this when the whole garden gets wiped
  garden_wiped_on DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Login lock. Added this way so db:init works on an existing database
ALTER TABLE users ADD COLUMN IF NOT EXISTS failed_logins INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN IF NOT EXISTS locked_until TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS habits (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_on DATE NOT NULL,
  -- Deleted habits are hidden but kept so old data still works for stats later
  archived BOOLEAN NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS habits_user_id_idx ON habits (user_id);

-- One row for each day a habit was done
CREATE TABLE IF NOT EXISTS checkins (
  id SERIAL PRIMARY KEY,
  habit_id INTEGER NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  day DATE NOT NULL,
  UNIQUE (habit_id, day)
);
