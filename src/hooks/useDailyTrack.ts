import { useState, useEffect } from 'react';
import { subscribeToDailyTracks, saveDailyTrack as saveDailyTrackToFirestore } from '../lib/firestore';
import { useAuth } from '../context/AuthContext';
import type { DailyTrack } from '../types';

export function useDailyTrack() {
  const { user } = useAuth();
  const [dailyTracks, setDailyTracks] = useState<DailyTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setDailyTracks([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToDailyTracks(
      user.uid,
      (fetched) => {
        setDailyTracks(fetched);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('DailyTracks subscription error:', err);
        setError('Failed to load daily tracks. Please try again.');
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [user]);

  const saveTrack = async (date: string, data: Partial<DailyTrack>) => {
    if (!user) return;
    // Optimistic update for instant UI response without latency
    setDailyTracks((prev) => {
      const idx = prev.findIndex((t) => t.date === date);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], ...data };
        return copy;
      } else {
        return [...prev, { ...data, date, id: 'temp-' + Date.now() } as DailyTrack];
      }
    });

    try {
      await saveDailyTrackToFirestore(user.uid, date, data);
    } catch (err) {
      console.error('Failed to save daily track:', err);
      throw err;
    }
  };

  const getTrackByDate = (date: string): DailyTrack | undefined => {
    return dailyTracks.find((t) => t.date === date);
  };

  return { dailyTracks, loading, error, saveTrack, getTrackByDate };
}
