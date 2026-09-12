interface TodayProgressProps {
  completed: number;
  total: number;
  percentage: number;
}

export function TodayProgress({ completed, total, percentage }: TodayProgressProps) {
  const getMotivationalMessage = () => {
    if (total === 0) return 'Add your habits to start tracking today!';
    if (percentage === 100) return 'Outstanding! All habits completed today 🎉';
    if (percentage >= 75) return 'Almost there! Finish strong 💪';
    if (percentage >= 50) return 'Halfway done! Keep the momentum going 🚀';
    if (percentage > 0) return 'Great start! Keep going step by step ✨';
    return 'Ready to crush today? Complete your first habit!';
  };

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 shadow-sm transition-all">
      <div className="flex items-center justify-between mb-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Today's Progress
          </span>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mt-0.5">
            {completed} <span className="text-zinc-400 dark:text-zinc-500 font-normal text-base">of</span> {total} Completed
          </h2>
        </div>
        <div className="text-right">
          <span className="text-2xl font-bold font-mono tracking-tight text-emerald-600 dark:text-emerald-400">
            {percentage}%
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden p-0.5">
        <div
          className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
        {getMotivationalMessage()}
      </p>
    </div>
  );
}
