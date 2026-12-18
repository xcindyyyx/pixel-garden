// The garden rules live here
// These functions don't touch the database so they are easy to test

const { addDays, daysBetween } = require('./dates');

const STAGES = ['seed', 'sprout', 'small plant', 'bud', 'bloom'];
const MODES = ['easy', 'medium', 'hard'];

// Turn a number of days into a growth stage
function growthStage(days) {
  if (days <= 0) return 0;
  if (days < 3) return 1;
  if (days < 7) return 2;
  if (days < 14) return 3;
  return 4;
}

// Count how many days in a row end on the given day
function runEndingOn(daySet, day) {
  let count = 0;
  let current = day;
  while (daySet.has(current)) {
    count += 1;
    current = addDays(current, -1);
  }
  return count;
}

// Longest run of days in a row anywhere in the sorted list
function longestRun(days) {
  let best = 0;
  let run = 0;
  for (let i = 0; i < days.length; i += 1) {
    run = i > 0 && daysBetween(days[i - 1], days[i]) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
  }
  return best;
}

// How far back the dashboard looks for its charts and stats
const RECENT_DAYS = 30;

// Work out how one habit's plant is doing today
// days is a sorted list of the days the habit was done
function habitStatus({ createdOn, days, today, mode, wipedOn }) {
  // After a hard mode wipe only days after the wipe count
  const counted = days.filter((d) => d <= today && (!wipedOn || d >= wipedOn));
  const daySet = new Set(counted);
  const last = counted.length > 0 ? counted[counted.length - 1] : null;

  // A habit started fresh on whichever is later: when it was made or the last wipe
  const start = wipedOn && wipedOn > createdOn ? wipedOn : createdOn;

  // If it was never done we count from the day before it started
  // That way a brand new habit has not missed anything yet
  const base = last || addDays(start, -1);

  // Days skipped in a row before today
  // Today doesn't count as missed because there is still time to do it
  const missedDays = Math.max(0, daysBetween(base, today) - 1);

  const lastRun = last ? runEndingOn(daySet, last) : 0;
  const streak = missedDays === 0 ? lastRun : 0;

  let health = 'healthy';
  let stage;

  if (mode === 'easy') {
    // Easy mode never kills a plant and growth is based on every day you did it
    stage = growthStage(counted.length);
    if (missedDays >= 1) health = 'wilted';
  } else {
    // Medium and hard grow from your current run of days
    stage = growthStage(lastRun);
    if (mode === 'medium' && missedDays >= 3) {
      health = 'dead';
      stage = 0;
    } else if (missedDays >= 1) {
      health = 'wilted';
    }
  }

  return {
    doneToday: last === today,
    streak,
    missedDays,
    totalDays: counted.length,
    bestStreak: longestRun(counted),
    // Days done in the last 30 days, today included. Drives the week grid and 30 day stats
    recentDays: counted.filter((d) => d > addDays(today, -RECENT_DAYS)),
    health,
    stage,
    stageName: STAGES[stage],
  };
}

// Build the whole garden for a user
// In hard mode one missed day means the whole garden needs to be wiped
function buildGarden({ mode, wipedOn, habits, today }) {
  const plants = habits.map((habit) => ({
    id: habit.id,
    name: habit.name,
    createdOn: habit.created_on,
    ...habitStatus({
      createdOn: habit.created_on,
      days: habit.days,
      today,
      mode,
      wipedOn,
    }),
  }));

  const shouldWipe = mode === 'hard' && plants.some((plant) => plant.missedDays >= 1);

  return { plants, shouldWipe };
}

module.exports = { STAGES, MODES, RECENT_DAYS, growthStage, longestRun, habitStatus, buildGarden };
