import { formatRupees } from '../../lib/money';
import type { MonthlyBudget, ExpenseTransaction, SavingTransaction } from '../../types/expense';
import { CategoryCard } from './CategoryCard';
import { SavingsGoal } from './SavingsGoal';
import { SpendingBreakdown } from './SpendingBreakdown';

interface ExpenseDashboardProps {
  budget: MonthlyBudget;
  expenses: ExpenseTransaction[];
  savings: SavingTransaction[];
  totalSpent: number;
  totalSaved: number;
  remaining: number;
  todaySpending: number;
  categorySpent: Record<string, number>;
}

export function ExpenseDashboard({
  budget,
  totalSpent,
  totalSaved,
  remaining,
  todaySpending,
  categorySpent,
}: ExpenseDashboardProps) {
  const expenseCategories = budget.categories.filter((c) => c.id !== 'saving' && c.active);
  const savingsCategory = budget.categories.find((c) => c.id === 'saving');
  const targetSavings = savingsCategory ? savingsCategory.budgetAmount : budget.savingsTarget;

  return (
    <div className="space-y-6">
      {/* Top Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {/* Income */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 transition-colors">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
            Monthly Income
          </p>
          <p className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            {formatRupees(budget.income)}
          </p>
        </div>

        {/* Spent */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 transition-colors">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
            Total Spent
          </p>
          <p className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            {formatRupees(totalSpent)}
          </p>
        </div>

        {/* Saved */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 transition-colors">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1">
            Total Saved
          </p>
          <p className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
            {formatRupees(totalSaved)}
          </p>
        </div>

        {/* Remaining (highlighted) */}
        <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-800/30 rounded-2xl p-4 transition-colors">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1">
            Remaining
          </p>
          <p className="text-xl font-bold text-emerald-700 dark:text-emerald-300">
            {formatRupees(remaining)}
          </p>
        </div>
      </div>

      {/* Today's Spending Highlight */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 flex items-center justify-between transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-orange-50 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400 flex items-center justify-center">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Today's Spending</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Total spent today</p>
          </div>
        </div>
        <p className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{formatRupees(todaySpending)}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* Left Column: Savings Goal & Breakdown */}
        <div className="space-y-4 sm:space-y-6">
          <SavingsGoal target={targetSavings} saved={totalSaved} />
          <SpendingBreakdown
            categories={budget.categories}
            categorySpent={categorySpent}
            totalSpent={totalSpent}
          />
        </div>

        {/* Right Column: Category Budgets */}
        <div>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-4 px-1">
            Category Budgets
          </h3>
          <div className="space-y-3">
            {expenseCategories.map((cat) => (
              <CategoryCard
                key={cat.id}
                category={cat}
                spent={categorySpent[cat.id] || 0}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
