// Numbers the dashboard shows, worked out from the garden data
import type { Plant } from './api';
import { daysBetween, weekOf } from './dates';

// Each habit gets its own color, picked by its place in the list
const HABIT_COLORS = ['#7cc4ea', '#e58bb0', '#f2c14e', '#b79be6', '#96cf8e', '#f19a6b'];

export function habitColor(index: number) {
  return HABIT_COLORS[index % HABIT_COLORS.length];
}

export function pluralize(count: number, word: string) {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

// Days of this week the habit could have been done so far
export function weekDaysSoFar(plant: Plant, today: string) {
  return weekOf(today).filter((day) => day <= today && day >= plant.createdOn);
}

export function doneThisWeek(plant: Plant, today: string) {
  const done = new Set(plant.recentDays);
  return weekDaysSoFar(plant, today).filter((day) => done.has(day)).length;
}

// Share of possible check ins done in the last 30 days, from 0 to 100
export function lastThirtyDays(plants: Plant[], today: string) {
  let possible = 0;
  let done = 0;
  for (const plant of plants) {
    possible += Math.min(30, daysBetween(plant.createdOn, today) + 1);
    done += plant.recentDays.length;
  }
  return possible === 0 ? null : Math.round((done / possible) * 100);
}

export function longestCurrentStreak(plants: Plant[]) {
  return Math.max(0, ...plants.map((plant) => plant.streak));
}

export function bestStreak(plants: Plant[]) {
  return Math.max(0, ...plants.map((plant) => plant.bestStreak));
}
