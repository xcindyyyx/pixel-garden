// Day strings like 2026-12-17 are worked out in UTC so time zones can't shift the day
const DAY_MS = 24 * 60 * 60 * 1000;

function toUTC(day: string) {
  const [year, month, date] = day.split('-').map(Number);
  return Date.UTC(year, month - 1, date);
}

export function addDays(day: string, amount: number) {
  return new Date(toUTC(day) + amount * DAY_MS).toISOString().slice(0, 10);
}

export function daysBetween(a: string, b: string) {
  return Math.round((toUTC(b) - toUTC(a)) / DAY_MS);
}

// Monday to Sunday of the week that holds the given day
export function weekOf(day: string) {
  const fromMonday = (new Date(toUTC(day)).getUTCDay() + 6) % 7;
  const monday = addDays(day, -fromMonday);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

// Thursday, December 17
export function longDate(day: string) {
  return new Date(toUTC(day)).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

// Mon, Tue...
export function shortWeekday(day: string) {
  return new Date(toUTC(day)).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
}

export function greeting(hour = new Date().getHours()) {
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}
