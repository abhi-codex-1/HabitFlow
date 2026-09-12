import { useState } from 'react';
import { useDailyTrack } from '../hooks/useDailyTrack';
import { DailyTrackHeatmap } from '../components/daily-track/DailyTrackHeatmap';
import { DailyTrackForm, getDailyTrackScore } from '../components/daily-track/DailyTrackForm';
import { FullPageSpinner } from '../components/common/LoadingSpinner';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { formatDate } from '../hooks/useClock';
import type { DailyTrack } from '../types';

export function DailyTrackPage() {
  const { dailyTracks, loading, error, saveTrack, getTrackByDate } = useDailyTrack();
  const todayStr = formatDate(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [actionError, setActionError] = useState<string | null>(null);

  const currentTrack = getTrackByDate(selectedDate) || null;
  const { score, total } = getDailyTrackScore(currentTrack, selectedDate);
  const completionPercentage = total > 0 ? Math.round((score / total) * 100) : 0;

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value) {
      setSelectedDate(e.target.value);
    }
  };

  const handleFieldChange = async (field: keyof DailyTrack, value: any) => {
    try {
      setActionError(null);
      await saveTrack(selectedDate, { [field]: value });
    } catch (err) {
      setActionError('Failed to save changes. Please try again.');
    }
  };

  const handleSetToday = () => {
    setSelectedDate(todayStr);
  };

  const handlePrevDay = () => {
    const current = new Date(`${selectedDate}T00:00:00`);
    current.setDate(current.getDate() - 1);
    setSelectedDate(formatDate(current));
  };

  const handleNextDay = () => {
    const current = new Date(`${selectedDate}T00:00:00`);
    current.setDate(current.getDate() + 1);
    const nextStr = formatDate(current);
    if (nextStr <= todayStr) {
      setSelectedDate(nextStr);
    }
  };

  if (loading) return <FullPageSpinner />;

  const isToday = selectedDate === todayStr;
  const isYesterday = (() => {
    const y = new Date();
    y.setDate(y.getDate() - 1);
    return selectedDate === formatDate(y);
  })();

  const dateHeadingLabel = isToday
    ? 'Today'
    : isYesterday
    ? 'Yesterday'
    : new Date(`${selectedDate}T00:00:00`).toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header & Quick Date Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 sm:pb-4 border-b border-zinc-200/80 dark:border-zinc-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
            <span>Daily Track</span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
              Wellness & Routine
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Log your daily wellness, diet, and workout routine
          </p>
        </div>

        {/* Date Selector / Navigation */}
        <div className="flex items-center gap-1.5 sm:gap-2 self-stretch sm:self-auto justify-between sm:justify-end">
          <button
            onClick={handlePrevDay}
            className="p-2 sm:px-3 sm:py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 active:scale-95 transition-all text-xs font-medium flex items-center gap-1"
            title="Previous Day"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="hidden sm:inline">Prev</span>
          </button>

          <div className="relative flex-1 sm:flex-initial">
            <input
              type="date"
              value={selectedDate}
              max={todayStr}
              onChange={handleDateChange}
              className="w-full sm:w-auto px-2.5 sm:px-3 py-2 rounded-xl text-xs sm:text-sm font-medium bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer shadow-xs text-center"
            />
          </div>

          <button
            onClick={handleNextDay}
            disabled={isToday}
            className="p-2 sm:px-3 sm:py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:pointer-events-none active:scale-95 transition-all text-xs font-medium flex items-center gap-1"
            title="Next Day"
          >
            <span className="hidden sm:inline">Next</span>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {!isToday && (
            <button
              onClick={handleSetToday}
              className="px-2.5 py-2 rounded-xl text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 active:scale-95 transition-all"
            >
              Today
            </button>
          )}
        </div>
      </div>

      {error && <ErrorMessage message={error} />}
      {actionError && <ErrorMessage message={actionError} />}

      {/* Heatmap Section */}
      <DailyTrackHeatmap dailyTracks={dailyTracks} />

      {/* Progress & Logging Header */}
      <div className="pt-2 sm:pt-4 border-t border-zinc-200/80 dark:border-zinc-800 space-y-4">
        {/* Daily Completion Progress Card */}
        <div className="bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-transparent dark:from-emerald-950/30 dark:via-zinc-900 dark:to-zinc-900 border border-emerald-200/80 dark:border-emerald-800/40 rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-500 text-white flex flex-col items-center justify-center font-bold text-xs shadow-sm shadow-emerald-500/30 flex-shrink-0">
              <span>{completionPercentage}%</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                  {dateHeadingLabel}
                </span>
                <span className="text-xs text-zinc-400 dark:text-zinc-500">•</span>
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  {score} / {total} Completed
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100">
                {new Date(`${selectedDate}T00:00:00`).toLocaleDateString(undefined, {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
              </h2>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full sm:w-44 bg-zinc-200/80 dark:bg-zinc-800 h-2.5 rounded-full overflow-hidden self-center sm:self-auto">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-300 ease-out"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>

        {/* Dynamic Schedule & Habit Checkboxes */}
        <DailyTrackForm
          date={selectedDate}
          track={currentTrack}
          onChange={handleFieldChange}
        />
      </div>
    </div>
  );
}
