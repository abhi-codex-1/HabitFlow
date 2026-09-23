import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
  onSnapshot,
  Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import type { Habit, HabitFormData, Completion, UserProfile, DailyTrack } from '../types';
import {
  getMockHabits,
  saveMockHabits,
  getMockCompletions,
  saveMockCompletions,
  getMockProfile,
  saveMockProfile,
  getMockDailyTracks,
  saveMockDailyTracks,
} from './mockStore';

function habitsCollection(userId: string) {
  return collection(db as any, 'users', userId, 'habits');
}

export function subscribeToHabits(
  userId: string,
  callback: (habits: Habit[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    // Return mock habits and listen for local updates
    const handler = () => callback(getMockHabits());
    handler();
    window.addEventListener('habitflow_habits_changed', handler);
    return () => window.removeEventListener('habitflow_habits_changed', handler);
  }

  const q = query(habitsCollection(userId), orderBy('startTime', 'asc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const habits: Habit[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as Habit[];
      callback(habits);
    },
    onError
  );
}

export async function addHabit(userId: string, data: HabitFormData): Promise<string> {
  if (!isFirebaseConfigured || !db) {
    const habits = getMockHabits();
    const newId = `habit-${Date.now()}`;
    const newHabit: Habit = {
      id: newId,
      ...data,
      createdAt: Timestamp.now(),
    };
    saveMockHabits([...habits, newHabit]);
    return newId;
  }

  const docRef = await addDoc(habitsCollection(userId), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateHabit(userId: string, habitId: string, data: Partial<HabitFormData>) {
  if (!isFirebaseConfigured || !db) {
    const habits = getMockHabits();
    const updated = habits.map((h) => (h.id === habitId ? { ...h, ...data } : h));
    saveMockHabits(updated);
    return;
  }

  const docRef = doc(db, 'users', userId, 'habits', habitId);
  await updateDoc(docRef, data);
}

export async function deleteHabit(userId: string, habitId: string) {
  if (!isFirebaseConfigured || !db) {
    const habits = getMockHabits();
    saveMockHabits(habits.filter((h) => h.id !== habitId));
    return;
  }

  const docRef = doc(db, 'users', userId, 'habits', habitId);
  await deleteDoc(docRef);
}

export async function toggleHabitActive(userId: string, habitId: string, active: boolean) {
  if (!isFirebaseConfigured || !db) {
    const habits = getMockHabits();
    saveMockHabits(habits.map((h) => (h.id === habitId ? { ...h, active } : h)));
    return;
  }

  const docRef = doc(db, 'users', userId, 'habits', habitId);
  await updateDoc(docRef, { active });
}

function completionsCollection(userId: string) {
  return collection(db as any, 'users', userId, 'completions');
}

export function subscribeToCompletionsForDate(
  userId: string,
  date: string,
  callback: (completions: Completion[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    const handler = () => {
      const all = getMockCompletions();
      callback(all.filter((c) => c.date === date));
    };
    handler();
    window.addEventListener('habitflow_completions_changed', handler);
    return () => window.removeEventListener('habitflow_completions_changed', handler);
  }

  const q = query(completionsCollection(userId), where('date', '==', date));
  return onSnapshot(
    q,
    (snapshot) => {
      const completions: Completion[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as Completion[];
      callback(completions);
    },
    onError
  );
}

export async function getCompletionsForDateRange(
  userId: string,
  startDate: string,
  endDate: string
): Promise<Completion[]> {
  if (!isFirebaseConfigured || !db) {
    const all = getMockCompletions();
    return all.filter((c) => c.date >= startDate && c.date <= endDate);
  }

  const q = query(
    completionsCollection(userId),
    where('date', '>=', startDate),
    where('date', '<=', endDate)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  })) as Completion[];
}

export async function completeHabit(
  userId: string,
  habitId: string,
  date: string,
  scheduledTime: string,
  deadlineTime: string
): Promise<string> {
  const completedAt = new Date().toISOString();

  if (!isFirebaseConfigured || !db) {
    const all = getMockCompletions();
    const newCompletion: Completion = {
      id: `comp-${Date.now()}`,
      habitId,
      date,
      completed: true,
      completedAt,
      scheduledTime,
      deadlineTime,
    };
    saveMockCompletions([...all, newCompletion]);
    return completedAt;
  }

  await addDoc(completionsCollection(userId), {
    habitId,
    date,
    completed: true,
    completedAt,
    scheduledTime,
    deadlineTime,
  });
  return completedAt;
}

export function subscribeToProfile(
  userId: string,
  callback: (profile: UserProfile | null) => void,
  onError: (error: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    const handler = () => callback(getMockProfile());
    handler();
    window.addEventListener('habitflow_profile_changed', handler);
    return () => window.removeEventListener('habitflow_profile_changed', handler);
  }

  const docRef = doc(db, 'users', userId);
  return onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.data() as UserProfile);
      } else {
        callback(null);
      }
    },
    onError
  );
}

export async function updateUserProfile(userId: string, data: Partial<UserProfile>) {
  if (!isFirebaseConfigured || !db) {
    const prof = getMockProfile();
    saveMockProfile({ ...prof, ...data });
    return;
  }

  const docRef = doc(db, 'users', userId);
  await updateDoc(docRef, data);
}

function dailyTracksCollection(userId: string) {
  return collection(db as any, 'users', userId, 'dailyTracks');
}

export function subscribeToDailyTracks(
  userId: string,
  callback: (tracks: DailyTrack[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    const handler = () => callback(getMockDailyTracks());
    handler();
    window.addEventListener('habitflow_daily_tracks_changed', handler);
    return () => window.removeEventListener('habitflow_daily_tracks_changed', handler);
  }

  const q = query(dailyTracksCollection(userId));
  return onSnapshot(
    q,
    (snapshot) => {
      const tracks: DailyTrack[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as DailyTrack[];
      callback(tracks);
    },
    onError
  );
}

export async function saveDailyTrack(
  userId: string,
  date: string,
  data: Partial<DailyTrack>
): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const all = getMockDailyTracks();
    const existingIndex = all.findIndex((t) => t.date === date);
    if (existingIndex >= 0) {
      all[existingIndex] = { ...all[existingIndex], ...data };
    } else {
      all.push({ ...data, date } as DailyTrack);
    }
    saveMockDailyTracks(all);
    return;
  }

  const q = query(dailyTracksCollection(userId), where('date', '==', date));
  const snapshot = await getDocs(q);

  if (!snapshot.empty) {
    const docRef = snapshot.docs[0].ref;
    await updateDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });
  } else {
    await addDoc(dailyTracksCollection(userId), {
      ...data,
      date,
      updatedAt: serverTimestamp(),
    });
  }
}

// ─── Expense Tracker Firestore Operations ───────────────────────────────────

import type { MonthlyBudget, ExpenseTransaction, SavingTransaction, ExpenseCategory } from '../types/expense';
import {
  getMockExpenseBudgets,
  saveMockExpenseBudgets,
  getMockExpenses,
  saveMockExpenses,
  getMockSavings,
  saveMockSavings,
} from './mockStore';
import { DEFAULT_NOVEMBER_BUDGET, EXPENSE_START_MONTH_KEY } from './money';

// ── Budget ──

function expenseBudgetsCollection(userId: string) {
  return collection(db as any, 'users', userId, 'expenseBudgets');
}

export function subscribeToMonthlyBudget(
  userId: string,
  monthKey: string,
  callback: (budget: MonthlyBudget | null) => void,
  onError: (error: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    const handler = () => {
      const all = getMockExpenseBudgets();
      callback(all.find((b) => b.monthKey === monthKey) || null);
    };
    handler();
    window.addEventListener('habitflow_expense_budgets_changed', handler);
    return () => window.removeEventListener('habitflow_expense_budgets_changed', handler);
  }

  const q = query(expenseBudgetsCollection(userId), where('monthKey', '==', monthKey));
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        callback(null);
      } else {
        callback({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as any as MonthlyBudget);
      }
    },
    onError
  );
}

export async function createMonthlyBudget(
  userId: string,
  monthKey: string,
  income: number,
  categories: ExpenseCategory[],
  savingsTarget: number
): Promise<void> {
  const budgetData = {
    monthKey,
    income,
    categories,
    savingsTarget,
  };

  if (!isFirebaseConfigured || !db) {
    const all = getMockExpenseBudgets();
    if (all.some((b) => b.monthKey === monthKey)) return; // already exists
    const newBudget: MonthlyBudget = {
      ...budgetData,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    } as MonthlyBudget;
    saveMockExpenseBudgets([...all, newBudget]);
    return;
  }

  // Check if already exists
  const q = query(expenseBudgetsCollection(userId), where('monthKey', '==', monthKey));
  const snap = await getDocs(q);
  if (!snap.empty) return;

  await addDoc(expenseBudgetsCollection(userId), {
    ...budgetData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateMonthlyBudget(
  userId: string,
  monthKey: string,
  data: { income?: number; categories?: ExpenseCategory[]; savingsTarget?: number }
): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const all = getMockExpenseBudgets();
    const idx = all.findIndex((b) => b.monthKey === monthKey);
    if (idx >= 0) {
      all[idx] = { ...all[idx], ...data, updatedAt: Timestamp.now() };
      saveMockExpenseBudgets(all);
    }
    return;
  }

  const q = query(expenseBudgetsCollection(userId), where('monthKey', '==', monthKey));
  const snap = await getDocs(q);
  if (!snap.empty) {
    await updateDoc(snap.docs[0].ref, { ...data, updatedAt: serverTimestamp() });
  }
}

/**
 * Get or create a monthly budget for the given month.
 * For November 2026 (the first month), uses the default budget.
 * For subsequent months, copies the previous month's budget config.
 */
export async function getOrCreateMonthlyBudget(
  userId: string,
  monthKey: string,
  prevBudget?: MonthlyBudget | null
): Promise<void> {
  if (monthKey === EXPENSE_START_MONTH_KEY) {
    await createMonthlyBudget(
      userId,
      monthKey,
      DEFAULT_NOVEMBER_BUDGET.income,
      [...DEFAULT_NOVEMBER_BUDGET.categories],
      DEFAULT_NOVEMBER_BUDGET.savingsTarget
    );
  } else if (prevBudget) {
    await createMonthlyBudget(
      userId,
      monthKey,
      prevBudget.income,
      prevBudget.categories.map((c) => ({ ...c })),
      prevBudget.savingsTarget
    );
  } else {
    // Fallback: use November defaults
    await createMonthlyBudget(
      userId,
      monthKey,
      DEFAULT_NOVEMBER_BUDGET.income,
      [...DEFAULT_NOVEMBER_BUDGET.categories],
      DEFAULT_NOVEMBER_BUDGET.savingsTarget
    );
  }
}

// ── Expenses ──

function expensesCollection(userId: string) {
  return collection(db as any, 'users', userId, 'expenses');
}

export function subscribeToExpenses(
  userId: string,
  monthKey: string,
  callback: (expenses: ExpenseTransaction[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    const handler = () => {
      const all = getMockExpenses();
      callback(all.filter((e) => e.monthKey === monthKey));
    };
    handler();
    window.addEventListener('habitflow_expenses_changed', handler);
    return () => window.removeEventListener('habitflow_expenses_changed', handler);
  }

  const q = query(expensesCollection(userId), where('monthKey', '==', monthKey));
  return onSnapshot(
    q,
    (snapshot) => {
      const expenses: ExpenseTransaction[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as ExpenseTransaction[];
      callback(expenses);
    },
    onError
  );
}

export async function addExpense(
  userId: string,
  data: Omit<ExpenseTransaction, 'id' | 'createdAt'>
): Promise<string> {
  if (!isFirebaseConfigured || !db) {
    const all = getMockExpenses();
    const newId = `expense-${Date.now()}`;
    const newExpense: ExpenseTransaction = {
      ...data,
      id: newId,
      createdAt: Timestamp.now(),
    };
    saveMockExpenses([...all, newExpense]);
    return newId;
  }

  const docRef = await addDoc(expensesCollection(userId), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateExpense(
  userId: string,
  expenseId: string,
  data: Partial<Omit<ExpenseTransaction, 'id' | 'createdAt'>>
): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const all = getMockExpenses();
    const updated = all.map((e) => (e.id === expenseId ? { ...e, ...data } : e));
    saveMockExpenses(updated);
    return;
  }

  const docRef = doc(db, 'users', userId, 'expenses', expenseId);
  await updateDoc(docRef, data);
}

export async function deleteExpense(userId: string, expenseId: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const all = getMockExpenses();
    saveMockExpenses(all.filter((e) => e.id !== expenseId));
    return;
  }

  const docRef = doc(db, 'users', userId, 'expenses', expenseId);
  await deleteDoc(docRef);
}

// ── Savings ──

function savingsCollection(userId: string) {
  return collection(db as any, 'users', userId, 'savings');
}

export function subscribeToSavings(
  userId: string,
  monthKey: string,
  callback: (savings: SavingTransaction[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    const handler = () => {
      const all = getMockSavings();
      callback(all.filter((s) => s.monthKey === monthKey));
    };
    handler();
    window.addEventListener('habitflow_savings_changed', handler);
    return () => window.removeEventListener('habitflow_savings_changed', handler);
  }

  const q = query(savingsCollection(userId), where('monthKey', '==', monthKey));
  return onSnapshot(
    q,
    (snapshot) => {
      const savings: SavingTransaction[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as SavingTransaction[];
      callback(savings);
    },
    onError
  );
}

export async function addSaving(
  userId: string,
  data: Omit<SavingTransaction, 'id' | 'createdAt'>
): Promise<string> {
  if (!isFirebaseConfigured || !db) {
    const all = getMockSavings();
    const newId = `saving-${Date.now()}`;
    const newSaving: SavingTransaction = {
      ...data,
      id: newId,
      createdAt: Timestamp.now(),
    };
    saveMockSavings([...all, newSaving]);
    return newId;
  }

  const docRef = await addDoc(savingsCollection(userId), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateSaving(
  userId: string,
  savingId: string,
  data: Partial<Omit<SavingTransaction, 'id' | 'createdAt'>>
): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const all = getMockSavings();
    const updated = all.map((s) => (s.id === savingId ? { ...s, ...data } : s));
    saveMockSavings(updated);
    return;
  }

  const docRef = doc(db, 'users', userId, 'savings', savingId);
  await updateDoc(docRef, data);
}

export async function deleteSaving(userId: string, savingId: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    const all = getMockSavings();
    saveMockSavings(all.filter((s) => s.id !== savingId));
    return;
  }

  const docRef = doc(db, 'users', userId, 'savings', savingId);
  await deleteDoc(docRef);
}

