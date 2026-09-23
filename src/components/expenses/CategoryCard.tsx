import { formatRupees } from '../../lib/money';
import type { ExpenseCategory } from '../../types/expense';

interface CategoryCardProps {
  category: ExpenseCategory;
  spent: number;
}

export function CategoryCard({ category, spent }: CategoryCardProps) {
  const remaining = category.budgetAmount - spent;
  const percentage = category.budgetAmount > 0
    ? Math.min(Math.round((spent / category.budgetAmount) * 100), 100)
    : 0;
  const isOverBudget = spent > category.budgetAmount;
  const overAmount = isOverBudget ? spent - category.budgetAmount : 0;

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <span className="text-xl">{category.emoji}</span>
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {category.name}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Budget {formatRupees(category.budgetAmount)}
            </p>
          </div>
        </div>
        {isOverBudget && (
          <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-full">
            ⚠️ Over
          </span>
        )}
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden mb-2">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            isOverBudget
              ? 'bg-amber-500 dark:bg-amber-400'
              : percentage >= 80
                ? 'bg-orange-500 dark:bg-orange-400'
                : 'bg-emerald-500 dark:bg-emerald-400'
          }`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>

      <div className="flex items-center justify-between text-xs">
        <span className="text-zinc-600 dark:text-zinc-400">
          Spent <span className="font-semibold text-zinc-900 dark:text-zinc-100">{formatRupees(spent)}</span>
        </span>
        {isOverBudget ? (
          <span className="font-semibold text-amber-600 dark:text-amber-400">
            {formatRupees(overAmount)} over
          </span>
        ) : (
          <span className="text-zinc-600 dark:text-zinc-400">
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">{formatRupees(remaining)}</span> left
          </span>
        )}
      </div>
      <div className="text-right mt-0.5">
        <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-medium">{percentage}%</span>
      </div>
    </div>
  );
}
