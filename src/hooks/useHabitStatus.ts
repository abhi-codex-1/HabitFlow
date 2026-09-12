import type { Habit, HabitStatus, HabitWithStatus, Completion } from '../types';
import { timeToMinutes, currentMinutes } from './useClock';

export function getHabitStatus(
  habit: Habit,
  now: Date,
  todayCompletions: Completion[]
): HabitWithStatus {
  const nowMins = currentMinutes(now);
  const startMins = timeToMinutes(habit.startTime);
  const deadlineMins = timeToMinutes(habit.deadlineTime);

  const completion = todayCompletions.find((c) => c.habitId === habit.id);
  if (completion) {
    return { ...habit, status: 'completed' as HabitStatus, completedAt: completion.completedAt };
  }

  if (nowMins < startMins) {
    return { ...habit, status: 'upcoming' as HabitStatus };
  }

  if (nowMins >= deadlineMins) {
    return { ...habit, status: 'timeout' as HabitStatus };
  }

  const remainingMs = (deadlineMins - nowMins) * 60 * 1000 - now.getSeconds() * 1000;
  return { ...habit, status: 'available' as HabitStatus, remainingMs: Math.max(0, remainingMs) };
}

export function getHabitsWithStatus(
  habits: Habit[],
  now: Date,
  todayCompletions: Completion[]
): HabitWithStatus[] {
  return habits
    .filter((h) => h.active)
    .map((h) => getHabitStatus(h, now, todayCompletions))
    .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
}

export function getNextUpcomingHabit(habitsWithStatus: HabitWithStatus[]): HabitWithStatus | null {
  return habitsWithStatus.find((h) => h.status === 'upcoming') || null;
}

export function getTodayProgress(habitsWithStatus: HabitWithStatus[]) {
  const total = habitsWithStatus.length;
  const completed = habitsWithStatus.filter((h) => h.status === 'completed').length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { completed, total, percentage };
}
