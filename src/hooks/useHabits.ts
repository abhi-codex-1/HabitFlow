import { useState, useEffect } from 'react';
import { subscribeToHabits } from '../lib/firestore';
import { useAuth } from '../context/AuthContext';
import type { Habit } from '../types';

export function useHabits() {
  const { user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setHabits([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToHabits(
      user.uid,
      (fetched) => {
        setHabits(fetched);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('Habits subscription error:', err);
        setError('Failed to load habits. Please try again.');
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [user]);

  return { habits, loading, error };
}
