import { formatRupees } from '../../lib/money';

interface SavingsGoalProps {
  target: number;
  saved: number;
}

export function SavingsGoal({ target, saved }: SavingsGoalProps) {
  const remaining = Math.max(0, target - saved);
  const exceeded = saved > target ? saved - target : 0;
  const percentage = target > 0 ? Math.min(Math.round((saved / target) * 100), 100) : 0;
  const isComplete = saved >= target;

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center">
            <span className="text-lg">💰</span>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Savings Goal
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Target {formatRupees(target)}
            </p>
          </div>
        </div>
        {isComplete && (
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-full">
            {exceeded > 0 ? `✓ +${formatRupees(exceeded)}` : '✓ Complete'}
          </span>
        )}
      </div>

      {/* Progress bar */}
      <div className="w-full h-2.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden mb-3">
        <div
          className="h-full rounded-full bg-emerald-500 dark:bg-emerald-400 transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="text-zinc-600 dark:text-zinc-400">
          Saved <span className="font-bold text-zinc-900 dark:text-zinc-100">{formatRupees(saved)}</span>
        </span>
        {!isComplete && (
          <span className="text-zinc-500 dark:text-zinc-400 text-xs">
            {formatRupees(remaining)} remaining
          </span>
        )}
      </div>
    </div>
  );
}
