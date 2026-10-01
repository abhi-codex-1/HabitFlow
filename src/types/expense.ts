import { Timestamp } from 'firebase/firestore';

/** Format: "YYYY-MM" e.g. "2026-10" */
export type MonthKey = string;

export interface ExpenseCategory {
  id: string;
  name: string;
  emoji: string;
  budgetAmount: number; // integer rupees
  active: boolean;
}

export interface MonthlyBudget {
  monthKey: MonthKey;
  income: number; // integer rupees
  categories: ExpenseCategory[];
  savingsTarget: number; // integer rupees
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface ExpenseTransaction {
  id: string;
  amount: number; // integer rupees
  categoryId: string;
  monthKey: MonthKey;
  date: string; // YYYY-MM-DD
  description: string;
  note: string;
  createdAt: Timestamp;
}

export interface SavingTransaction {
  id: string;
  amount: number; // integer rupees
  monthKey: MonthKey;
  date: string; // YYYY-MM-DD
  note: string;
  createdAt: Timestamp;
}
