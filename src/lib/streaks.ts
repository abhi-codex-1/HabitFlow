import type { Completion } from '../types';
import { formatDate } from './time';

export interface StreakStats {
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  activeDaysCount: number;
}

/**
 * Calculate streak statistics from a list of completions.
 *
 * Current streak counts backward from today (or yesterday if today has
 * no completions yet) through consecutive days with at least one completion.
 * Future dates are never counted.
 */
export function calculateStreaks(completions: Completion[], todayStr: string): StreakStats {
  const datesSet = new Set(completions.map((c) => c.date));
  const sortedDates = Array.from(datesSet).sort();

  if (sortedDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0, totalCompletions: 0, activeDaysCount: 0 };
  }

  // --- Longest streak ---
  let maxStreak = 1;
  let tempStreak = 1;

  for (let i = 1; i < sortedDates.length; i++) {
    const prev = new Date(`${sortedDates[i - 1]}T00:00:00`);
    const curr = new Date(`${sortedDates[i]}T00:00:00`);
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      tempStreak++;
      if (tempStreak > maxStreak) {
        maxStreak = tempStreak;
      }
    } else if (diffDays > 1) {
      tempStreak = 1;
    }
  }

  // --- Current streak ---
  // Start from today; if today has no completions, try yesterday
  let currentStreak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const yesterdayDate = new Date(today);
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterdayStr = formatDate(yesterdayDate);

  let startFrom: Date | null = null;
  if (datesSet.has(todayStr)) {
    startFrom = today;
  } else if (datesSet.has(yesterdayStr)) {
    startFrom = yesterdayDate;
  }

  if (startFrom) {
    const cursor = new Date(startFrom);
    while (datesSet.has(formatDate(cursor))) {
      currentStreak++;
      cursor.setDate(cursor.getDate() - 1);
    }
  }

  return {
    currentStreak,
    longestStreak: Math.max(maxStreak, currentStreak),
    totalCompletions: completions.length,
    activeDaysCount: datesSet.size,
  };
}
