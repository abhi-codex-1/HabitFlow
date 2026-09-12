import { useState, useMemo } from 'react';
import { useHabits } from '../hooks/useHabits';
import { useClock, formatDate } from '../hooks/useClock';
import { useCompletionsRange } from '../hooks/useCompletions';
import { calculateStreaks } from '../lib/streaks';
import { Heatmap } from '../components/heatmap/Heatmap';
import { FullPageSpinner } from '../components/common/LoadingSpinner';
import { ErrorMessage } from '../components/common/ErrorMessage';

export function ProgressPage() {
  const { todayDate } = useClock();
  const { habits, loading: habitsLoading, error: habitsError } = useHabits();
  const [selectedHabitId, setSelectedHabitId] = useState<string>('all');

  // Compute 365 days ago date string
  const startDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 365);
    return formatDate(d);
  }, []);

  const { completions, loading: completionsLoading } = useCompletionsRange(startDate, todayDate);

  // Filter completions based on selected habit
  const filteredCompletions = useMemo(() => {
    if (selectedHabitId === 'all') return completions;
    return completions.filter((c) => c.habitId === selectedHabitId);
  }, [completions, selectedHabitId]);

  // Calculate Streaks and Analytics
  const { currentStreak, longestStreak, totalCompletions, activeDaysCount } = useMemo(() => {
    return calculateStreaks(filteredCompletions, todayDate);
  }, [filteredCompletions, todayDate]);

  if (habitsLoading || completionsLoading) {
    return <FullPageSpinner />;
  }

  return (
    <div className="space-y-6">
      {/* Page Header + Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200/80 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Progress & Consistency
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Track your momentum, daily heatmaps, and streak records
          </p>
        </div>

        {/* Filter Dropdown */}
        <div className="flex items-center gap-2">
          <label htmlFor="habitFilter" className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            View:
          </label>
          <select
            id="habitFilter"
            value={selectedHabitId}
            onChange={(e) => setSelectedHabitId(e.target.value)}
            className="px-3 py-2 rounded-xl text-xs font-semibold border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer shadow-xs"
          >
            <option value="all">All Habits (Combined)</option>
            {habits.map((h) => (
              <option key={h.id} value={h.id}>
                {h.emoji} {h.name} {!h.active ? '(Paused)' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {habitsError && <ErrorMessage message={habitsError} />}

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Current Streak
            </span>
            <span className="text-lg">🔥</span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
              {currentStreak}
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">days</span>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Longest Streak
            </span>
            <span className="text-lg">🏆</span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono text-zinc-900 dark:text-zinc-100">
              {longestStreak}
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">days</span>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Total Check-ins
            </span>
            <span className="text-lg">✅</span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono text-teal-600 dark:text-teal-400">
              {totalCompletions}
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">times</span>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Active Days
            </span>
            <span className="text-lg">📅</span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono text-zinc-900 dark:text-zinc-100">
              {activeDaysCount}
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">days</span>
          </div>
        </div>
      </div>

      {/* Heatmap Section */}
      <Heatmap
        completions={filteredCompletions}
        habits={habits}
        filterHabitId={selectedHabitId}
      />
    </div>
  );
}
