import type { Completion, Habit } from '../../types';

interface HeatmapTooltipProps {
  date: string;
  completions: Completion[];
  habitsMap: Map<string, Habit>;
  position: { x: number; y: number } | null;
}

export function HeatmapTooltip({ date, completions, habitsMap, position }: HeatmapTooltipProps) {
  if (!position) return null;

  const parsedDate = new Date(`${date}T00:00:00`);
  const formattedDate = parsedDate.toLocaleDateString(undefined, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div
      className="fixed z-50 pointer-events-none transform -translate-x-1/2 -translate-y-full mb-2 px-3 py-2 bg-zinc-900/95 dark:bg-zinc-800/95 text-white rounded-xl shadow-xl border border-zinc-700/50 backdrop-blur-xs text-xs min-w-[160px] max-w-xs transition-opacity duration-150"
      style={{
        left: `${position.x}px`,
        top: `${position.y - 8}px`,
      }}
    >
      <div className="font-semibold text-zinc-100 border-b border-zinc-700/60 pb-1 mb-1.5 flex items-center justify-between">
        <span>{formattedDate}</span>
        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-1.5 py-0.2 rounded">
          {completions.length} completed
        </span>
      </div>

      {completions.length === 0 ? (
        <p className="text-zinc-400 text-[11px]">No habits completed</p>
      ) : (
        <ul className="space-y-1">
          {completions.map((c) => {
            const habit = habitsMap.get(c.habitId);
            const timeStr = c.completedAt
              ? new Date(c.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : '';
            return (
              <li key={c.id || Math.random()} className="flex items-center justify-between text-[11px] gap-2">
                <span className="flex items-center gap-1 truncate text-zinc-200">
                  <span>{habit?.emoji || '✓'}</span>
                  <span className="truncate">{habit?.name || 'Habit'}</span>
                </span>
                {timeStr && <span className="text-zinc-400 font-mono text-[10px]">{timeStr}</span>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
