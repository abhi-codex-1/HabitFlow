import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useHabits } from '../hooks/useHabits';
import { useClock } from '../hooks/useClock';
import { useTodayCompletions } from '../hooks/useCompletions';
import { getHabitsWithStatus, getNextUpcomingHabit, getTodayProgress } from '../hooks/useHabitStatus';
import { completeHabit } from '../lib/firestore';
import { Greeting } from '../components/dashboard/Greeting';
import { TodayProgress } from '../components/dashboard/TodayProgress';
import { NextUp } from '../components/dashboard/NextUp';
import { HabitCard } from '../components/dashboard/HabitCard';
import { FullPageSpinner } from '../components/common/LoadingSpinner';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { HabitModal } from '../components/habits/HabitModal';

export function DashboardPage() {
  const { user } = useAuth();
  const { now, todayDate } = useClock();
  const { habits, loading: habitsLoading, error: habitsError } = useHabits();
  const { completions, loading: completionsLoading } = useTodayCompletions(todayDate);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const loading = habitsLoading || completionsLoading;

  if (loading) {
    return <FullPageSpinner />;
  }

  const activeHabitsWithStatus = getHabitsWithStatus(habits, now, completions);
  const nextUp = getNextUpcomingHabit(activeHabitsWithStatus);
  const progress = getTodayProgress(activeHabitsWithStatus);

  const handleCompleteHabit = async (
    habitId: string,
    scheduledTime: string,
    deadlineTime: string
  ) => {
    if (!user) return;
    try {
      setActionError(null);
      await completeHabit(user.uid, habitId, todayDate, scheduledTime, deadlineTime);
    } catch (err) {
      console.error('Failed to complete habit:', err);
      setActionError('Failed to record completion. Please try again.');
    }
  };

  return (
    <div className="space-y-6">
      <Greeting />

      {habitsError && <ErrorMessage message={habitsError} />}
      {actionError && <ErrorMessage message={actionError} />}

      {/* Progress & Next Up Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TodayProgress
          completed={progress.completed}
          total={progress.total}
          percentage={progress.percentage}
        />
        {nextUp ? (
          <NextUp nextHabit={nextUp} now={now} />
        ) : (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 flex flex-col justify-center items-center text-center">
            <span className="text-2xl mb-1">✨</span>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              No Upcoming Habits
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              All scheduled habits for today are either active, completed, or passed.
            </p>
          </div>
        )}
      </div>

      {/* Today's Habits Header */}
      <div className="flex items-center justify-between pt-2">
        <div>
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            Today's Schedule
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Habits ordered by scheduled start time
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/habits"
            className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 px-3 py-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            Manage All
          </Link>
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 shadow-sm shadow-emerald-600/20 active:scale-95 transition-all"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            <span>New Habit</span>
          </button>
        </div>
      </div>

      {/* Today's Habits List */}
      {activeHabitsWithStatus.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900 border border-dashed border-zinc-300 dark:border-zinc-800 rounded-2xl p-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xl mx-auto mb-3">
            🌱
          </div>
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            No active habits for today
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto mb-4">
            Create your first habit with a time window to begin tracking your daily momentum.
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 rounded-xl text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-600/20 transition-all inline-flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Create First Habit</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {activeHabitsWithStatus.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onComplete={handleCompleteHabit}
            />
          ))}
        </div>
      )}

      {/* Quick Add Modal */}
      {isModalOpen && (
        <HabitModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
}
