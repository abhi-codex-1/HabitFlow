import type { Habit, HabitFormData, Completion, UserProfile, DailyTrack } from '../types';
import { Timestamp } from 'firebase/firestore';

const STORAGE_KEY_HABITS = 'habitflow_demo_habits';
const STORAGE_KEY_COMPLETIONS = 'habitflow_demo_completions';
const STORAGE_KEY_PROFILE = 'habitflow_demo_profile';
const STORAGE_KEY_DAILY_TRACKS = 'habitflow_demo_daily_tracks';

const INITIAL_HABITS: Habit[] = [
  {
    id: 'habit-1',
    name: 'Morning Mindfulness & Meditation',
    emoji: '🧘‍♀️',
    description: '10 minutes deep breathing, clear headspace',
    startTime: '07:00',
    deadlineTime: '09:00',
    active: true,
    createdAt: Timestamp.now(),
  },
  {
    id: 'habit-2',
    name: 'Hydrate 2 Liters Water',
    emoji: '💧',
    description: 'Keep water bottle filled at desk',
    startTime: '09:00',
    deadlineTime: '18:00',
    active: true,
    createdAt: Timestamp.now(),
  },
  {
    id: 'habit-3',
    name: 'Deep Work & Read 20 Pages',
    emoji: '📚',
    description: 'Non-fiction reading without digital distractions',
    startTime: '13:00',
    deadlineTime: '17:00',
    active: true,
    createdAt: Timestamp.now(),
  },
  {
    id: 'habit-4',
    name: 'Evening Jog or Workout',
    emoji: '🏃‍♂️',
    description: 'Outdoor jog or 30-min cardio session',
    startTime: '17:30',
    deadlineTime: '20:00',
    active: true,
    createdAt: Timestamp.now(),
  },
  {
    id: 'habit-5',
    name: 'Digital Sunset & Sleep Prep',
    emoji: '💤',
    description: 'Screens off 45m before bed',
    startTime: '21:30',
    deadlineTime: '23:30',
    active: true,
    createdAt: Timestamp.now(),
  },
];

// Generate past 365-day sample completions to show off the heatmap
function generateSampleCompletions(): Completion[] {
  const completions: Completion[] = [];
  const today = new Date();
  const habitIds = ['habit-1', 'habit-2', 'habit-3', 'habit-4'];

  for (let i = 0; i < 300; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    // pseudo-random consistency pattern (weekdays higher, occasional streaks)
    const dayOfWeek = d.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const chance = isWeekend ? 0.5 : 0.75;

    if (Math.random() < chance) {
      const count = Math.floor(Math.random() * 3) + 1;
      for (let c = 0; c < count; c++) {
        completions.push({
          id: `demo-c-${i}-${c}`,
          habitId: habitIds[c % habitIds.length],
          date: dateStr,
          completed: true,
          completedAt: new Date(d.getTime() + (9 + c * 3) * 3600000).toISOString(),
          scheduledTime: '08:00',
          deadlineTime: '18:00',
        });
      }
    }
  }
  return completions;
}

export function getMockHabits(): Habit[] {
  const saved = localStorage.getItem(STORAGE_KEY_HABITS);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      // ignore
    }
  }
  saveMockHabits(INITIAL_HABITS);
  return INITIAL_HABITS;
}

export function saveMockHabits(habits: Habit[]) {
  localStorage.setItem(STORAGE_KEY_HABITS, JSON.stringify(habits));
  window.dispatchEvent(new CustomEvent('habitflow_habits_changed'));
}

export function getMockCompletions(): Completion[] {
  const saved = localStorage.getItem(STORAGE_KEY_COMPLETIONS);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      // ignore
    }
  }
  const initial = generateSampleCompletions();
  saveMockCompletions(initial);
  return initial;
}

export function saveMockCompletions(completions: Completion[]) {
  localStorage.setItem(STORAGE_KEY_COMPLETIONS, JSON.stringify(completions));
  window.dispatchEvent(new CustomEvent('habitflow_completions_changed'));
}

export function getMockProfile(): UserProfile {
  const saved = localStorage.getItem(STORAGE_KEY_PROFILE);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      // ignore
    }
  }
  const initial: UserProfile = {
    displayName: 'Alex Morgan',
    email: 'alex@habitflow.app',
    createdAt: Timestamp.now(),
  };
  saveMockProfile(initial);
  return initial;
}

export function saveMockProfile(profile: UserProfile) {
  localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(profile));
  window.dispatchEvent(new CustomEvent('habitflow_profile_changed'));
}

function generateSampleDailyTracks(): DailyTrack[] {
  const tracks: DailyTrack[] = [];
  const today = new Date();
  for (let i = 0; i < 300; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    
    // Randomize some fields to show variation in the heatmap
    const rand = Math.random();
    if (rand > 0.3) {
      const r = () => Math.random() > 0.4;
      tracks.push({
        date: dateStr,
        weight: 70 + Math.floor(Math.random() * 5),
        morningWalk: r(),
        breakfast: r(),
        lunch: true,
        snack: r(),
        workout: r(),
        steps: r(),
        dinner: true,
        noJunk: r(),
        water: r(),
        sleep: r(),
        notes: '',
        warmup: r(),
        jumpingJacks: r(),
        highKnees: r(),
        armCircles: r(),
        bodyweightSquats: r(),
        squats: r(),
        pushups: r(),
        widePushups: r(),
        reverseLunges: r(),
        gluteBridge: r(),
        mountainClimbers: r(),
        plank: r(),
        reverseCrunch: r(),
        deadBug: r(),
        legRaises: r(),
        run: r(),
        easyWalk: r(),
        stretching: r(),
        lightMobility: r(),
        cooldown: r(),
      });
    }
  }
  return tracks;
}


export function getMockDailyTracks(): DailyTrack[] {
  const saved = localStorage.getItem(STORAGE_KEY_DAILY_TRACKS);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      // ignore
    }
  }
  const initial = generateSampleDailyTracks();
  saveMockDailyTracks(initial);
  return initial;
}

export function saveMockDailyTracks(tracks: DailyTrack[]) {
  localStorage.setItem(STORAGE_KEY_DAILY_TRACKS, JSON.stringify(tracks));
  window.dispatchEvent(new CustomEvent('habitflow_daily_tracks_changed'));
}

// ─── Expense Tracker Mock Storage ───────────────────────────────────────────

import type { MonthlyBudget, ExpenseTransaction, SavingTransaction } from '../types/expense';

const STORAGE_KEY_EXPENSE_BUDGETS = 'habitflow_demo_expense_budgets';
const STORAGE_KEY_EXPENSES = 'habitflow_demo_expenses';
const STORAGE_KEY_SAVINGS = 'habitflow_demo_savings';

export function getMockExpenseBudgets(): MonthlyBudget[] {
  const saved = localStorage.getItem(STORAGE_KEY_EXPENSE_BUDGETS);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      // ignore
    }
  }
  return [];
}

export function saveMockExpenseBudgets(budgets: MonthlyBudget[]) {
  localStorage.setItem(STORAGE_KEY_EXPENSE_BUDGETS, JSON.stringify(budgets));
  window.dispatchEvent(new CustomEvent('habitflow_expense_budgets_changed'));
}

export function getMockExpenses(): ExpenseTransaction[] {
  const saved = localStorage.getItem(STORAGE_KEY_EXPENSES);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      // ignore
    }
  }
  return [];
}

export function saveMockExpenses(expenses: ExpenseTransaction[]) {
  localStorage.setItem(STORAGE_KEY_EXPENSES, JSON.stringify(expenses));
  window.dispatchEvent(new CustomEvent('habitflow_expenses_changed'));
}

export function getMockSavings(): SavingTransaction[] {
  const saved = localStorage.getItem(STORAGE_KEY_SAVINGS);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      // ignore
    }
  }
  return [];
}

export function saveMockSavings(savings: SavingTransaction[]) {
  localStorage.setItem(STORAGE_KEY_SAVINGS, JSON.stringify(savings));
  window.dispatchEvent(new CustomEvent('habitflow_savings_changed'));
}
