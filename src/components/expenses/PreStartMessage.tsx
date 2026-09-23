import { EXPENSE_START_DATE, formatFullExpenseDate } from '../../lib/money';

export function PreStartMessage() {
  return (
    <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 rounded-2xl p-6 text-center max-w-2xl mx-auto my-8">
      <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400 flex items-center justify-center text-xl mx-auto mb-4">
        📅
      </div>
      <h3 className="text-lg font-bold text-amber-900 dark:text-amber-100 mb-2">
        Expense Tracking Not Yet Started
      </h3>
      <p className="text-amber-700 dark:text-amber-300 text-sm mb-4">
        Expense tracking officially starts from <strong>{formatFullExpenseDate(EXPENSE_START_DATE)}</strong>. 
        You cannot record transactions or initialize budgets before this date.
      </p>
      <p className="text-amber-600/80 dark:text-amber-400/80 text-xs">
        Navigate to November 2026 using the month selector above to view the default budget.
      </p>
    </div>
  );
}
