import { useState, useEffect, useCallback } from 'react';
import { subscribeToCompletionsForDate, getCompletionsForDateRange } from '../lib/firestore';
import { useAuth } from '../context/AuthContext';
import type { Completion } from '../types';

export function useTodayCompletions(todayDate: string) {
  const { user } = useAuth();
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !todayDate) {
      setCompletions([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToCompletionsForDate(
      user.uid,
      todayDate,
      (fetched) => {
        setCompletions(fetched);
        setLoading(false);
      },
      (err) => {
        console.error('Completions subscription error:', err);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [user, todayDate]);

  return { completions, loading };
}

export function useCompletionsRange(startDate: string, endDate: string) {
  const { user } = useAuth();
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!user || !startDate || !endDate) {
      setCompletions([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const fetched = await getCompletionsForDateRange(user.uid, startDate, endDate);
      setCompletions(fetched);
    } catch (err) {
      console.error('Completions range query error:', err);
    } finally {
      setLoading(false);
    }
  }, [user, startDate, endDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { completions, loading, refetch: fetchData };
}
