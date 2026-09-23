import { formatRupees } from '../../lib/money';
import type { ExpenseCategory } from '../../types/expense';

interface SpendingBreakdownProps {
  categories: ExpenseCategory[];
  categorySpent: Record<string, number>;
  totalSpent: number;
}

export function SpendingBreakdown({ categories, categorySpent, totalSpent }: SpendingBreakdownProps) {
  // Only show categories that have actual spending, sorted by spent amount desc
  const activeCategories = categories
    .filter((c) => c.id !== 'saving' && (categorySpent[c.id] || 0) > 0)
    .sort((a, b) => (categorySpent[b.id] || 0) - (categorySpent[a.id] || 0));

  if (activeCategories.length === 0) {
    return (
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 text-center">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">No spending recorded yet.</p>
      </div>
    );
  }

  const maxSpent = Math.max(...activeCategories.map((c) => categorySpent[c.id] || 0));

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 transition-colors">
      <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
        Spending Breakdown
      </h3>
      <div className="space-y-3">
        {activeCategories.map((cat) => {
          const spent = categorySpent[cat.id] || 0;
          const barWidth = maxSpent > 0 ? Math.round((spent / maxSpent) * 100) : 0;
          return (
            <div key={cat.id}>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="flex items-center gap-1.5">
                  <span>{cat.emoji}</span>
                  <span className="text-zinc-700 dark:text-zinc-300 font-medium">{cat.name}</span>
                </span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {formatRupees(spent)}
                </span>
              </div>
              <div className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500/80 dark:bg-emerald-400/80 transition-all duration-500"
                  style={{ width: `${barWidth}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
