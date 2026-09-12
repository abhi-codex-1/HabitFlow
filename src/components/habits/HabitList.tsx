import { useState } from 'react';
import type { Habit } from '../../types';
import { timeToMinutes, formatMinutesAsTime } from '../../hooks/useClock';

interface HabitListProps {
  habits: Habit[];
  onEdit: (habit: Habit) => void;
  onDelete: (habitId: string) => Promise<void>;
  onToggleActive: (habitId: string, active: boolean) => Promise<void>;
}

export function HabitList({ habits, onEdit, onDelete, onToggleActive }: HabitListProps) {
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [habitToDelete, setHabitToDelete] = useState<Habit | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredHabits = habits.filter((h) => {
    if (filter === 'active') return h.active;
    if (filter === 'inactive') return !h.active;
    return true;
  });

  const confirmDelete = async () => {
    if (!habitToDelete) return;
    setIsDeleting(true);
    try {
      await onDelete(habitToDelete.id);
      setHabitToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-zinc-100 dark:bg-zinc-800/80 rounded-xl w-fit">
        {(['all', 'active', 'inactive'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
              filter === tab
                ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-xs'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            {tab} ({habits.filter((h) => (tab === 'all' ? true : tab === 'active' ? h.active : !h.active)).length})
          </button>
        ))}
      </div>

      {/* Habit Items */}
      {filteredHabits.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-8 text-center text-zinc-500 dark:text-zinc-400 text-sm">
          No {filter !== 'all' ? filter : ''} habits found.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filteredHabits.map((habit) => {
            const startMins = timeToMinutes(habit.startTime);
            const deadlineMins = timeToMinutes(habit.deadlineTime);
            const formattedWindow = `${formatMinutesAsTime(startMins)} – ${formatMinutesAsTime(deadlineMins)}`;

            return (
              <div
                key={habit.id}
                className={`bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  !habit.active ? 'opacity-60 bg-zinc-50/50 dark:bg-zinc-900/50' : 'hover:border-zinc-300 dark:hover:border-zinc-700'
                }`}
              >
                <div className="flex items-start sm:items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-2xl flex-shrink-0">
                    {habit.emoji || '🎯'}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                        {habit.name}
                      </h3>
                      {!habit.active && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                          Paused
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="flex items-center gap-1 font-mono">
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

                {/* Actions */}
                <div className="flex items-center gap-2 self-end sm:self-center">
                  {/* Toggle Active Button */}
                  <button
                    onClick={() => onToggleActive(habit.id, !habit.active)}
                    title={habit.active ? 'Pause habit' : 'Activate habit'}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      habit.active
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60'
                        : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                    }`}
                  >
                    {habit.active ? 'Active' : 'Paused'}
                  </button>

                  {/* Edit Button */}
                  <button
                    onClick={() => onEdit(habit)}
                    title="Edit habit"
                    className="p-2 rounded-lg text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                  </button>

                  {/* Delete Button */}
                  <button
                    onClick={() => setHabitToDelete(habit)}
                    title="Delete habit"
                    className="p-2 rounded-lg text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {habitToDelete && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-sm rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 p-6 relative animate-in fade-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-center text-zinc-900 dark:text-zinc-100">
              Delete Habit?
            </h3>
            <p className="text-xs text-center text-zinc-500 dark:text-zinc-400 mt-1 mb-5">
              Are you sure you want to delete <strong>"{habitToDelete.name}"</strong>? Past completions will remain in your history.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setHabitToDelete(null)}
                disabled={isDeleting}
                className="w-1/2 py-2 rounded-xl text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={isDeleting}
                className="w-1/2 py-2 rounded-xl text-sm font-semibold text-white bg-rose-600 hover:bg-rose-500 shadow-md shadow-rose-600/20 active:scale-95 disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
