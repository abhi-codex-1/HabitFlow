import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useHabits } from '../hooks/useHabits';
import { deleteHabit, toggleHabitActive } from '../lib/firestore';
import { HabitList } from '../components/habits/HabitList';
import { HabitModal } from '../components/habits/HabitModal';
import { FullPageSpinner } from '../components/common/LoadingSpinner';
import { ErrorMessage } from '../components/common/ErrorMessage';
import type { Habit } from '../types';

export function HabitsPage() {
  const { user } = useAuth();
  const { habits, loading, error } = useHabits();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [habitToEdit, setHabitToEdit] = useState<Habit | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleCreate = () => {
    setHabitToEdit(null);
    setIsModalOpen(true);
  };

  const handleEdit = (habit: Habit) => {
    setHabitToEdit(habit);
    setIsModalOpen(true);
  };

  const handleDelete = async (habitId: string) => {
    if (!user) return;
    try {
      setActionError(null);
      await deleteHabit(user.uid, habitId);
    } catch (err) {
      console.error('Failed to delete habit:', err);
      setActionError('Failed to delete habit. Please try again.');
    }
  };

  const handleToggleActive = async (habitId: string, active: boolean) => {
    if (!user) return;
    try {
      setActionError(null);
      await toggleHabitActive(user.uid, habitId, active);
    } catch (err) {
      console.error('Failed to toggle habit status:', err);
      setActionError('Failed to update habit status. Please try again.');
    }
  };

  if (loading) return <FullPageSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-zinc-200/80 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Habit Management
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Configure your daily habits, schedule windows, and active routines
          </p>
        </div>

        <button
          onClick={handleCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-600/20 active:scale-95 transition-all"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          <span>New Habit</span>
        </button>
      </div>

      {error && <ErrorMessage message={error} />}
      {actionError && <ErrorMessage message={actionError} />}

      <HabitList
        habits={habits}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onToggleActive={handleToggleActive}
      />

      <HabitModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setHabitToEdit(null);
        }}
        habitToEdit={habitToEdit}
      />
    </div>
  );
}
