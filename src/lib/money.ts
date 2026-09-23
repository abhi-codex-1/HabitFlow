import type { ExpenseCategory } from '../types/expense';

/** The first month expense tracking is active */
export const EXPENSE_START_DATE = '2026-11-01';
export const EXPENSE_START_MONTH_KEY = '2026-11';

/**
 * Format an integer rupee amount with Indian numbering and ₹ symbol.
 * e.g. 14750 → "₹14,750"
 */
export function formatRupees(amount: number): string {
  return '₹' + amount.toLocaleString('en-IN');
}

/**
 * Validate a user-entered amount string.
 * Accepts whole numbers only (integer rupees).
 */
export function validateAmount(value: string): { valid: boolean; amount: number; error?: string } {
  const trimmed = value.trim();
  if (trimmed === '') {
    return { valid: false, amount: 0, error: 'Amount is required.' };
  }

  const num = Number(trimmed);

  if (!Number.isFinite(num)) {
    return { valid: false, amount: 0, error: 'Please enter a valid number.' };
  }
  if (num <= 0) {
    return { valid: false, amount: 0, error: 'Amount must be greater than zero.' };
  }
  if (!Number.isInteger(num)) {
    return { valid: false, amount: 0, error: 'Please enter a whole number (no decimals).' };
  }

  return { valid: true, amount: num };
}

/** Get month key (YYYY-MM) from a Date using local timezone */
export function getMonthKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

/** Parse a month key back into a Date (first day of that month, local timezone) */
export function monthKeyToDate(monthKey: string): Date {
  const [year, month] = monthKey.split('-').map(Number);
  return new Date(year, month - 1, 1);
}

/** Format a month key for display: "2026-11" → "November 2026" */
export function formatMonthKey(monthKey: string): string {
  const date = monthKeyToDate(monthKey);
  return date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

/** Check if a date string (YYYY-MM-DD) is before the expense start date */
export function isBeforeExpenseStart(dateStr: string): boolean {
  return dateStr < EXPENSE_START_DATE;
}

/** Check if a month key is before the expense start month */
export function isMonthBeforeStart(monthKey: string): boolean {
  return monthKey < EXPENSE_START_MONTH_KEY;
}

/** Get the previous month key */
export function getPrevMonthKey(monthKey: string): string {
  const date = monthKeyToDate(monthKey);
  date.setMonth(date.getMonth() - 1);
  return getMonthKey(date);
}

/** Get the next month key */
export function getNextMonthKey(monthKey: string): string {
  const date = monthKeyToDate(monthKey);
  date.setMonth(date.getMonth() + 1);
  return getMonthKey(date);
}

/** Format a date string for display: "2026-11-23" → "23 Nov" */
export function formatShortDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

/** Format a date string for display: "2026-11-23" → "23 November 2026" */
export function formatFullExpenseDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
}

// ─── Default November 2026 Budget ───────────────────────────────────────────

const DEFAULT_CATEGORIES: ExpenseCategory[] = [
  { id: 'hostel',         name: 'Hostel Fee',      emoji: '🏠', budgetAmount: 14750, active: true },
  { id: 'auto',           name: 'Auto',            emoji: '🛺', budgetAmount: 500,   active: true },
  { id: 'ac',             name: 'AC',              emoji: '❄️', budgetAmount: 800,   active: true },
  { id: 'saving',         name: 'Saving',          emoji: '💰', budgetAmount: 3500,  active: true },
  { id: 'chicken',        name: 'Chicken',         emoji: '🍗', budgetAmount: 1200,  active: true },
  { id: 'date',           name: 'Date',            emoji: '❤️', budgetAmount: 1000,  active: true },
  { id: 'small-expenses', name: 'Small Expenses',  emoji: '🧾', budgetAmount: 250,   active: true },
];

const DEFAULT_INCOME = 22000;
const DEFAULT_SAVINGS_TARGET = 3500;

// Programmatic verification: category budgets must sum to income
const categoryTotal = DEFAULT_CATEGORIES.reduce((sum, c) => sum + c.budgetAmount, 0);
if (categoryTotal !== DEFAULT_INCOME) {
  throw new Error(
    `Budget verification failed: categories sum to ₹${categoryTotal}, expected ₹${DEFAULT_INCOME}`
  );
}

export const DEFAULT_NOVEMBER_BUDGET = {
  income: DEFAULT_INCOME,
  categories: DEFAULT_CATEGORIES,
  savingsTarget: DEFAULT_SAVINGS_TARGET,
} as const;
