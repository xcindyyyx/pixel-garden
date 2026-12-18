const test = require('node:test');
const assert = require('node:assert');
const { habitStatus, buildGarden, growthStage, longestRun } = require('../src/garden');
const { daysBetween, addDays, todayIn } = require('../src/dates');

const today = '2026-12-17';

// Makes a list of days in a row ending on the given day
function daysEnding(lastDay, count) {
  const days = [];
  for (let i = count - 1; i >= 0; i--) days.push(addDays(lastDay, -i));
  return days;
}

test('date helpers', () => {
  assert.strictEqual(daysBetween('2026-12-01', '2026-12-17'), 16);
  assert.strictEqual(addDays('2026-12-31', 1), '2027-01-01');
  assert.strictEqual(addDays('2024-03-01', -1), '2024-02-29');
  // 2am UTC is still the evening before in Chicago
  assert.strictEqual(todayIn('America/Chicago', new Date('2026-12-18T02:00:00Z')), '2026-12-17');
});

test('growth stages', () => {
  assert.strictEqual(growthStage(0), 0);
  assert.strictEqual(growthStage(1), 1);
  assert.strictEqual(growthStage(3), 2);
  assert.strictEqual(growthStage(7), 3);
  assert.strictEqual(growthStage(30), 4);
});

test('a brand new habit has not missed anything', () => {
  const s = habitStatus({ createdOn: today, days: [], today, mode: 'medium' });
  assert.strictEqual(s.missedDays, 0);
  assert.strictEqual(s.health, 'healthy');
  assert.strictEqual(s.stageName, 'seed');
});

test('not doing it yet today is not a miss', () => {
  const s = habitStatus({
    createdOn: '2026-12-01',
    days: daysEnding('2026-12-16', 4),
    today,
    mode: 'medium',
  });
  assert.strictEqual(s.missedDays, 0);
  assert.strictEqual(s.streak, 4);
  assert.strictEqual(s.doneToday, false);
  assert.strictEqual(s.health, 'healthy');
});

test('medium mode wilts after one miss and dies after three', () => {
  const wilted = habitStatus({
    createdOn: '2026-12-01',
    days: daysEnding('2026-12-15', 5),
    today,
    mode: 'medium',
  });
  assert.strictEqual(wilted.missedDays, 1);
  assert.strictEqual(wilted.streak, 0);
  assert.strictEqual(wilted.health, 'wilted');
  // A wilted plant keeps its size
  assert.strictEqual(wilted.stageName, 'small plant');

  const dead = habitStatus({
    createdOn: '2026-12-01',
    days: daysEnding('2026-12-13', 5),
    today,
    mode: 'medium',
  });
  assert.strictEqual(dead.missedDays, 3);
  assert.strictEqual(dead.health, 'dead');
  assert.strictEqual(dead.stage, 0);
});

test('a dead plant comes back as a sprout when you do it again', () => {
  const s = habitStatus({
    createdOn: '2026-12-01',
    days: [...daysEnding('2026-12-10', 5), today],
    today,
    mode: 'medium',
  });
  assert.strictEqual(s.health, 'healthy');
  assert.strictEqual(s.streak, 1);
  assert.strictEqual(s.stageName, 'sprout');
});

test('easy mode never kills and keeps growth from all past days', () => {
  const s = habitStatus({
    createdOn: '2026-12-01',
    days: daysEnding('2026-12-08', 8),
    today,
    mode: 'easy',
  });
  assert.strictEqual(s.missedDays, 8);
  assert.strictEqual(s.health, 'wilted');
  assert.strictEqual(s.stageName, 'bud');
});

test('hard mode wipes the garden when any habit is missed', () => {
  const habits = [
    { id: 1, name: 'water', created_on: '2026-12-01', days: daysEnding(today, 10) },
    { id: 2, name: 'read', created_on: '2026-12-01', days: daysEnding('2026-12-15', 10) },
  ];
  const before = buildGarden({ mode: 'hard', wipedOn: null, habits, today });
  assert.strictEqual(before.shouldWipe, true);

  // After the wipe only today counts so everything starts over
  const after = buildGarden({ mode: 'hard', wipedOn: today, habits, today });
  assert.strictEqual(after.shouldWipe, false);
  assert.strictEqual(after.plants[0].streak, 1);
  assert.strictEqual(after.plants[0].stageName, 'sprout');
  assert.strictEqual(after.plants[1].stageName, 'seed');
  assert.strictEqual(after.plants[1].missedDays, 0);
});

test('hard mode wipes again the next day if nothing was done', () => {
  const habits = [{ id: 1, name: 'water', created_on: '2026-12-01', days: [] }];
  const nextDay = addDays(today, 1);
  // Wiped today and nothing done today means tomorrow is another miss
  const g = buildGarden({ mode: 'hard', wipedOn: today, habits, today: nextDay });
  assert.strictEqual(g.shouldWipe, true);

  // But if it was done on the wipe day the garden is safe tomorrow
  const done = [{ ...habits[0], days: [today] }];
  const g2 = buildGarden({ mode: 'hard', wipedOn: today, habits: done, today: nextDay });
  assert.strictEqual(g2.shouldWipe, false);
});

test('best streak is the longest run, even an old one', () => {
  assert.strictEqual(longestRun([]), 0);
  const days = [...daysEnding('2026-12-01', 6), ...daysEnding(today, 2)];
  assert.strictEqual(longestRun(days), 6);
  const status = habitStatus({ createdOn: '2026-11-01', days, today, mode: 'medium', wipedOn: null });
  assert.strictEqual(status.bestStreak, 6);
  assert.strictEqual(status.streak, 2);
});

test('recent days only keeps the last 30 days', () => {
  const days = ['2026-11-17', '2026-11-18', '2026-12-10', today];
  const status = habitStatus({ createdOn: '2026-11-01', days, today, mode: 'easy', wipedOn: null });
  // 2026-11-17 is 30 days back, just outside the window
  assert.deepStrictEqual(status.recentDays, ['2026-11-18', '2026-12-10', today]);
});
