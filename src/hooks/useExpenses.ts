import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  subscribeToMonthlyBudget,
  subscribeToExpenses,
  subscribeToSavings,
  getOrCreateMonthlyBudget,
  updateMonthlyBudget,
  addExpense as addExpenseToFirestore,
  updateExpense as updateExpenseInFirestore,
  deleteExpense as deleteExpenseFromFirestore,
  addSaving as addSavingToFirestore,
  updateSaving as updateSavingInFirestore,
  deleteSaving as deleteSavingFromFirestore,
} from '../lib/firestore';
import {
  getMonthKey,
  isMonthBeforeStart,
  isBeforeExpenseStart,
  EXPENSE_START_MONTH_KEY,
  getPrevMonthKey,
  getNextMonthKey,
} from '../lib/money';
import { formatDate } from '../lib/time';
import type { MonthlyBudget, ExpenseTransaction, SavingTransaction, ExpenseCategory } from '../types/expense';

export function useExpenses() {
  const { user } = useAuth();

  // Month navigation
  const [selectedMonthKey, setSelectedMonthKey] = useState(() => {
    const now = new Date();
    const currentKey = getMonthKey(now);
    // If current month is before expense start, show the start month
    return isMonthBeforeStart(currentKey) ? EXPENSE_START_MONTH_KEY : currentKey;
  });

  // Data state
  const [budget, setBudget] = useState<MonthlyBudget | null>(null);
  const [expenses, setExpenses] = useState<ExpenseTransaction[]>([]);
  const [savings, setSavings] = useState<SavingTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [budgetInitializing, setBudgetInitializing] = useState(false);

  const todayStr = formatDate(new Date());
  const isBeforeStart = isMonthBeforeStart(selectedMonthKey);

  // Subscribe to budget for selected month
  useEffect(() => {
    if (!user) {
      setBudget(null);
      setLoading(false);
      return;
    }

    if (isBeforeStart) {
      setBudget(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToMonthlyBudget(
      user.uid,
      selectedMonthKey,
      (fetchedBudget) => {
        setBudget(fetchedBudget);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('Budget subscription error:', err);
        setError('Failed to load budget.');
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [user, selectedMonthKey, isBeforeStart]);

  // Auto-initialize budget if it doesn't exist
  useEffect(() => {
    if (!user || loading || budget || isBeforeStart || budgetInitializing) return;

    setBudgetInitializing(true);
    getOrCreateMonthlyBudget(user.uid, selectedMonthKey)
      .catch((err) => {
        console.error('Failed to initialize budget:', err);
        setError('Failed to create budget.');
      })
      .finally(() => setBudgetInitializing(false));
  }, [user, loading, budget, selectedMonthKey, isBeforeStart, budgetInitializing]);

  // Subscribe to expenses for selected month
  useEffect(() => {
    if (!user || isBeforeStart) {
      setExpenses([]);
      return;
    }

    const unsubscribe = subscribeToExpenses(
      user.uid,
      selectedMonthKey,
      (fetched) => setExpenses(fetched),
      (err) => console.error('Expenses subscription error:', err)
    );
    return unsubscribe;
  }, [user, selectedMonthKey, isBeforeStart]);

  // Subscribe to savings for selected month
  useEffect(() => {
    if (!user || isBeforeStart) {
      setSavings([]);
      return;
    }

    const unsubscribe = subscribeToSavings(
      user.uid,
      selectedMonthKey,
      (fetched) => setSavings(fetched),
      (err) => console.error('Savings subscription error:', err)
    );
    return unsubscribe;
  }, [user, selectedMonthKey, isBeforeStart]);

  // ── Computed values ──

  const totalSpent = useMemo(
    () => expenses.reduce((sum, e) => sum + e.amount, 0),
    [expenses]
  );

  const totalSaved = useMemo(
    () => savings.reduce((sum, s) => sum + s.amount, 0),
    [savings]
  );

  const remaining = useMemo(
    () => (budget?.income ?? 0) - totalSpent - totalSaved,
    [budget, totalSpent, totalSaved]
  );

  const todaySpending = useMemo(
    () => expenses.filter((e) => e.date === todayStr).reduce((sum, e) => sum + e.amount, 0),
    [expenses, todayStr]
  );

  const todayTransactionCount = useMemo(
    () => expenses.filter((e) => e.date === todayStr).length,
    [expenses, todayStr]
  );

  /** Per-category spent amounts: { categoryId: totalSpent } */
  const categorySpent = useMemo(() => {
    const map: Record<string, number> = {};
    for (const e of expenses) {
      map[e.categoryId] = (map[e.categoryId] || 0) + e.amount;
    }
    return map;
  }, [expenses]);

  // ── Month navigation ──

  const canGoPrev = !isMonthBeforeStart(getPrevMonthKey(selectedMonthKey));

  const goToPrevMonth = useCallback(() => {
    const prev = getPrevMonthKey(selectedMonthKey);
    if (!isMonthBeforeStart(prev)) {
      setSelectedMonthKey(prev);
    }
  }, [selectedMonthKey]);

  const goToNextMonth = useCallback(() => {
    setSelectedMonthKey(getNextMonthKey(selectedMonthKey));
  }, [selectedMonthKey]);

  // ── CRUD actions ──

  const handleAddExpense = useCallback(
    async (data: { amount: number; categoryId: string; date: string; description: string; note: string }) => {
      if (!user) return;
      if (isBeforeExpenseStart(data.date)) {
        throw new Error('Cannot add expenses before November 1, 2026.');
      }
      const monthKey = getMonthKey(new Date(data.date + 'T00:00:00'));
      await addExpenseToFirestore(user.uid, { ...data, monthKey });
    },
    [user]
  );

  const handleUpdateExpense = useCallback(
    async (expenseId: string, data: Partial<Omit<ExpenseTransaction, 'id' | 'createdAt'>>) => {
      if (!user) return;
      if (data.date && isBeforeExpenseStart(data.date)) {
        throw new Error('Cannot set expense date before November 1, 2026.');
      }
      await updateExpenseInFirestore(user.uid, expenseId, data);
    },
    [user]
  );

  const handleDeleteExpense = useCallback(
    async (expenseId: string) => {
      if (!user) return;
      await deleteExpenseFromFirestore(user.uid, expenseId);
    },
    [user]
  );

  const handleAddSaving = useCallback(
    async (data: { amount: number; date: string; note: string }) => {
      if (!user) return;
      if (isBeforeExpenseStart(data.date)) {
        throw new Error('Cannot add savings before November 1, 2026.');
      }
      const monthKey = getMonthKey(new Date(data.date + 'T00:00:00'));
      await addSavingToFirestore(user.uid, { ...data, monthKey });
    },
    [user]
  );

  const handleUpdateSaving = useCallback(
    async (savingId: string, data: Partial<Omit<SavingTransaction, 'id' | 'createdAt'>>) => {
      if (!user) return;
      if (data.date && isBeforeExpenseStart(data.date)) {
        throw new Error('Cannot set saving date before November 1, 2026.');
      }
      await updateSavingInFirestore(user.uid, savingId, data);
    },
    [user]
  );

  const handleDeleteSaving = useCallback(
    async (savingId: string) => {
      if (!user) return;
      await deleteSavingFromFirestore(user.uid, savingId);
    },
    [user]
  );

  const handleUpdateBudget = useCallback(
    async (data: { income?: number; categories?: ExpenseCategory[]; savingsTarget?: number }) => {
      if (!user) return;
      await updateMonthlyBudget(user.uid, selectedMonthKey, data);
    },
    [user, selectedMonthKey]
  );

  return {
    // State
    selectedMonthKey,
    budget,
    expenses,
    savings,
    loading: loading || budgetInitializing,
    error,
    isBeforeStart,

    // Computed
    totalSpent,
    totalSaved,
    remaining,
    todaySpending,
    todayTransactionCount,
    categorySpent,

    // Month navigation
    canGoPrev,
    goToPrevMonth,
    goToNextMonth,
    setSelectedMonthKey,

    // Actions
    addExpense: handleAddExpense,
    updateExpense: handleUpdateExpense,
    deleteExpense: handleDeleteExpense,
    addSaving: handleAddSaving,
    updateSaving: handleUpdateSaving,
    deleteSaving: handleDeleteSaving,
    updateBudget: handleUpdateBudget,
  };
}
