import { useClock } from '../../hooks/useClock';
import { useAuth } from '../../context/AuthContext';

export function Greeting() {
  const { now, formatTime, formatFullDate } = useClock();
  const { user } = useAuth();

  const getGreetingText = (hour: number) => {
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const greeting = getGreetingText(now.getHours());
  const displayName = user?.displayName || user?.email?.split('@')[0] || 'there';

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-zinc-200/60 dark:border-zinc-800/60">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          {greeting}, <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">{displayName}</span> 👋
        </h1>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
          {formatFullDate(now)}
        </p>
      </div>

      <div className="inline-flex items-center gap-2 self-start sm:self-auto px-3.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-zinc-700/60 text-zinc-700 dark:text-zinc-200 shadow-sm">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        <span className="text-xs font-semibold tracking-wider tabular-nums font-mono">
          {formatTime(now)}
        </span>
      </div>
    </div>
  );
}
