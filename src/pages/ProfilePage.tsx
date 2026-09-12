import { useState, useEffect, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { updateProfile as updateAuthProfile } from 'firebase/auth';
import { useAuth } from '../context/AuthContext';
import { useHabits } from '../hooks/useHabits';
import { subscribeToProfile, updateUserProfile } from '../lib/firestore';
import type { UserProfile } from '../types';
import { FullPageSpinner } from '../components/common/LoadingSpinner';

export function ProfilePage() {
  const { user, logOut } = useAuth();
  const navigate = useNavigate();
  const { habits } = useHabits();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const localTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  useEffect(() => {
    if (!user) return;
    setDisplayName(user.displayName || '');
    const unsubscribe = subscribeToProfile(user.uid, (p) => {
      if (p) {
        setProfile(p);
        if (p.displayName) setDisplayName(p.displayName);
      }
    }, (err) => console.error('Error fetching profile:', err));
    return unsubscribe;
  }, [user]);

  if (!user) return <FullPageSpinner />;

  const handleUpdateName = async (e: FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    setIsSaving(true);
    setMessage(null);

    try {
      await updateAuthProfile(user, { displayName: displayName.trim() });
      await updateUserProfile(user.uid, { displayName: displayName.trim() });
      setIsEditing(false);
      setMessage({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      console.error('Failed to update profile:', err);
      setMessage({ type: 'error', text: 'Failed to update profile. Please try again.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    await logOut();
    navigate('/login');
  };

  const activeHabitsCount = habits.filter((h) => h.active).length;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="pb-4 border-b border-zinc-200/80 dark:border-zinc-800">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Account & Profile
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
          Manage your personal settings, synchronization, and local preferences
        </p>
      </div>

      {message && (
        <div
          className={`p-3 rounded-xl text-xs font-medium flex items-center gap-2 ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
              : 'bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* User Information Card */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-4 pb-6 border-b border-zinc-100 dark:border-zinc-800">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-bold text-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              {user.displayName || 'HabitFlow Explorer'}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
              {user.email}
            </p>
          </div>
        </div>

        {/* Edit Display Name */}
        <div className="py-5 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Display Name
            </span>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                Change
              </button>
            )}
          </div>

          {isEditing ? (
            <form onSubmit={handleUpdateName} className="flex gap-2 mt-2">
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                className="flex-1 px-3 py-2 rounded-xl text-sm border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : 'Save'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setDisplayName(user.displayName || '');
                }}
                className="px-3 py-2 rounded-xl text-xs font-medium text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                Cancel
              </button>
            </form>
          ) : (
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              {user.displayName || 'Not set'}
            </p>
          )}
        </div>

        {/* Local Timezone & Device Info */}
        <div className="py-5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block mb-0.5">
              Device Local Timezone
            </span>
            <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              {localTimezone}
            </p>
          </div>
          <span className="text-xs text-zinc-400 dark:text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 rounded-lg">
            Auto-detected
          </span>
        </div>

        {/* Overview Stats */}
        <div className="pt-5 grid grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/50 dark:border-zinc-700/50">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Total Habits</span>
            <p className="text-xl font-bold font-mono text-zinc-900 dark:text-zinc-100 mt-1">
              {habits.length}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/50 dark:border-zinc-700/50">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Active Routines</span>
            <p className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1">
              {activeHabitsCount}
            </p>
          </div>
        </div>
      </div>

      {/* Cloud & Account Actions */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
            Cloud Synchronization
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Your habits and history are securely synced with Firebase Firestore.
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="px-4 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 transition-colors cursor-pointer"
        >
          Sign Out of Account
        </button>
      </div>
    </div>
  );
}
