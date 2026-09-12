import { Timestamp } from 'firebase/firestore';

export interface Habit {
  id: string;
  name: string;
  emoji: string;
  description: string;
  startTime: string;
  deadlineTime: string;
  active: boolean;
  createdAt: Timestamp;
}

export interface HabitFormData {
  name: string;
  emoji: string;
  description: string;
  startTime: string;
  deadlineTime: string;
  active: boolean;
}

export interface Completion {
  id: string;
  habitId: string;
  date: string;
  completed: boolean;
  completedAt: string;
  scheduledTime: string;
  deadlineTime: string;
}

export interface UserProfile {
  displayName: string;
  email: string;
  createdAt: Timestamp;
}

export type HabitStatus = 'upcoming' | 'available' | 'completed' | 'timeout';

export interface HabitWithStatus extends Habit {
  status: HabitStatus;
  completedAt?: string;
  remainingMs?: number;
}

export interface DayData {
  date: string;
  count: number;
  completions: Completion[];
}

export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
}

export interface DailyTrack {
  id?: string;
  date: string; // YYYY-MM-DD
  weight: number | '';
  morningWalk: boolean;
  breakfast: boolean;
  lunch: boolean;
  snack: boolean;
  workout: boolean;
  steps: boolean; // 8-12k steps
  dinner: boolean;
  noJunk: boolean; // No Junk/Soft Drink
  water: boolean; // Water 2-3L
  sleep: boolean; // Sleep 7-9h
  notes: string;
  
  // Workout specific
  warmup: boolean;
  jumpingJacks: boolean;
  highKnees: boolean;
  armCircles: boolean;
  bodyweightSquats: boolean;
  squats: boolean;
  pushups: boolean;
  widePushups: boolean;
  reverseLunges: boolean;
  gluteBridge: boolean;
  mountainClimbers: boolean;
  plank: boolean;
  reverseCrunch: boolean;
  deadBug: boolean;
  legRaises: boolean;
  run: boolean;
  easyWalk: boolean;
  stretching: boolean;
  lightMobility: boolean;
  cooldown: boolean;
  
  updatedAt?: Timestamp;
}
