import { useState } from 'react';
import type { HabitWithStatus } from '../../types';
import { timeToMinutes, formatMinutesAsTime, formatCountdown } from '../../hooks/useClock';

interface HabitCardProps {
  habit: HabitWithStatus;
  onComplete: (habitId: string, scheduledTime: string, deadlineTime: string) => Promise<void>;
}

export function HabitCard({ habit, onComplete }: HabitCardProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const startMins = timeToMinutes(habit.startTime);
  const deadlineMins = timeToMinutes(habit.deadlineTime);
  const formattedWindow = `${formatMinutesAsTime(startMins)} – ${formatMinutesAsTime(deadlineMins)}`;

  const handleComplete = async () => {
    if (habit.status !== 'available' || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onComplete(habit.id, habit.startTime, habit.deadlineTime);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = () => {
    switch (habit.status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            <span>Completed</span>
          </span>
        );
      case 'available':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span>Available</span>
            {habit.remainingMs !== undefined && (
              <span className="font-mono text-[11px] opacity-80">
                ({formatCountdown(habit.remainingMs)} left)
              </span>
            )}
          </span>
        );
      case 'upcoming':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
            <svg className="w-3.5 h-3.5 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Upcoming</span>
          </span>
        );
      case 'timeout':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
            <svg className="w-3.5 h-3.5 opacity-75" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>Missed Window</span>
          </span>
        );
    }
  };

  const cardBorderClass = () => {
    switch (habit.status) {
      case 'available':
        return 'border-emerald-500/40 dark:border-emerald-500/50 shadow-md shadow-emerald-500/5 ring-1 ring-emerald-500/20';
      case 'completed':
        return 'border-emerald-200/80 dark:border-emerald-900/40 bg-emerald-50/30 dark:bg-emerald-950/10';
      case 'timeout':
        return 'border-zinc-200 dark:border-zinc-800/80 opacity-70';
      case 'upcoming':
      default:
        return 'border-zinc-200/80 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700';
    }
  };

  return (
    <div
      className={`bg-white dark:bg-zinc-900 border rounded-2xl p-4 sm:p-5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${cardBorderClass()}`}
    >
      <div className="flex items-start sm:items-center gap-3.5">
        <div className="w-12 h-12 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-2xl flex-shrink-0 shadow-inner">
          {habit.emoji || '🎯'}
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h3 className={`text-base font-semibold ${habit.status === 'completed' ? 'line-through text-zinc-500 dark:text-zinc-400' : 'text-zinc-900 dark:text-zinc-100'}`}>
              {habit.name}
            </h3>
            {getStatusBadge()}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{formattedWindow}</span>
            </span>
            {habit.description && (
              <span className="hidden sm:inline text-zinc-400 dark:text-zinc-500">•</span>
            )}
            {habit.description && (
              <span className="truncate max-w-xs">{habit.description}</span>
            )}
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="flex items-center self-end sm:self-center">
        {habit.status === 'available' && (
          <button
            onClick={handleComplete}
            disabled={isSubmitting}
            className="w-full sm:w-auto px-4 py-2 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 active:scale-95 shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            )}
            <span>Mark Complete</span>
          </button>
        )}

        {habit.status === 'completed' && (
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40">
            <svg className="w-4 h-4 text-emerald-500" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span>Done today</span>
          </div>
        )}

        {habit.status === 'upcoming' && (
          <span className="text-xs text-zinc-400 dark:text-zinc-500 px-3 py-1.5">
            Opens at {formatMinutesAsTime(startMins)}
          </span>
        )}

        {habit.status === 'timeout' && (
          <span className="text-xs text-amber-600/80 dark:text-amber-400/80 px-3 py-1.5">
            Closed at {formatMinutesAsTime(deadlineMins)}
          </span>
        )}
      </div>
    </div>
  );
}
