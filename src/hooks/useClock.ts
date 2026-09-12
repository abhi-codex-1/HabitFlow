import { useState, useEffect, useRef } from 'react';
import { formatDate } from '../lib/time';

// Re-export time utilities so existing imports from this module still work
export { formatDate, timeToMinutes, currentMinutes, formatMinutesAsTime, formatCountdown } from '../lib/time';

/**
 * Provides a live clock that ticks every second.
 * Returns the current Date, today's date string (YYYY-MM-DD),
 * and formatting helpers for the current time/date display.
 */
export function useClock() {
  const [now, setNow] = useState(() => new Date());
  const prevDateRef = useRef(formatDate(new Date()));
  const [todayDate, setTodayDate] = useState(() => formatDate(new Date()));

  useEffect(() => {
    const interval = setInterval(() => {
      const current = new Date();
      setNow(current);
      const currentDate = formatDate(current);
      if (currentDate !== prevDateRef.current) {
        prevDateRef.current = currentDate;
        setTodayDate(currentDate);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return { now, todayDate, formatTime, formatFullDate };
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

function formatFullDate(date: Date): string {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}
