import type { HabitWithStatus } from '../../types';
import { timeToMinutes, currentMinutes, formatMinutesAsTime, formatCountdown } from '../../hooks/useClock';

interface NextUpProps {
  nextHabit: HabitWithStatus | null;
  now: Date;
}

export function NextUp({ nextHabit, now }: NextUpProps) {
  if (!nextHabit) return null;

  const nowMins = currentMinutes(now);
  const startMins = timeToMinutes(nextHabit.startTime);
  const msUntilStart = Math.max(0, (startMins - nowMins) * 60 * 1000 - now.getSeconds() * 1000);

  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-teal-500/10 via-emerald-500/10 to-transparent border border-emerald-500/20 dark:border-emerald-500/30 rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-white dark:bg-zinc-800 shadow-sm flex items-center justify-center text-2xl flex-shrink-0">
            {nextHabit.emoji || '🎯'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 bg-emerald-100/70 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">
                Next Up
              </span>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                at {formatMinutesAsTime(startMins)}
              </span>
            </div>
            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5">
              {nextHabit.name}
            </h3>
          </div>
        </div>

        <div className="text-right flex-shrink-0">
          <span className="text-xs text-zinc-500 dark:text-zinc-400 block">Starts in</span>
          <span className="text-sm sm:text-base font-mono font-bold text-emerald-600 dark:text-emerald-400">
            {formatCountdown(msUntilStart)}
          </span>
        </div>
      </div>
    </div>
  );
}
