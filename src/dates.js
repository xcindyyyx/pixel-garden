// Helpers for working with days as strings like 2026-12-17
// Using strings keeps things simple and avoids time zone bugs

const DAY_MS = 24 * 60 * 60 * 1000;

// Today's date in the user's time zone
function todayIn(timeZone, now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

function toUTC(day) {
  const [year, month, date] = day.split('-').map(Number);
  return Date.UTC(year, month - 1, date);
}

// Number of days from a to b
function daysBetween(a, b) {
  return Math.round((toUTC(b) - toUTC(a)) / DAY_MS);
}

function addDays(day, amount) {
  return new Date(toUTC(day) + amount * DAY_MS).toISOString().slice(0, 10);
}

function isValidTimeZone(timeZone) {
  if (typeof timeZone !== 'string' || timeZone.length === 0) return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone });
    return true;
  } catch {
    return false;
  }
}

module.exports = { todayIn, daysBetween, addDays, isValidTimeZone };
