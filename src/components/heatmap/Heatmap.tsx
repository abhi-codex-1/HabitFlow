import { useState, useMemo, useRef, useEffect } from 'react';
import type { Completion, Habit } from '../../types';
import { formatDate } from '../../hooks/useClock';
import { HeatmapTooltip } from './HeatmapTooltip';
import { HeatmapLegend } from './HeatmapLegend';

interface HeatmapProps {
  completions: Completion[];
  habits: Habit[];
  filterHabitId: string;
}

interface DayCell {
  date: string;
  dayOfWeek: number; // 0 = Sun, 1 = Mon ... 6 = Sat
  month: number;
  isFuture: boolean;
}

export function Heatmap({ completions, habits, filterHabitId }: HeatmapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tooltipData, setTooltipData] = useState<{
    date: string;
    completions: Completion[];
    position: { x: number; y: number } | null;
  }>({
    date: '',
    completions: [],
    position: null,
  });

  const habitsMap = useMemo(() => {
    const map = new Map<string, Habit>();
    habits.forEach((h) => map.set(h.id, h));
    return map;
  }, [habits]);

  // Group completions by date (filtered if filterHabitId is set)
  const completionsByDate = useMemo(() => {
    const map = new Map<string, Completion[]>();
    const filtered = filterHabitId === 'all'
      ? completions
      : completions.filter((c) => c.habitId === filterHabitId);

    filtered.forEach((c) => {
      const existing = map.get(c.date) || [];
      existing.push(c);
      map.set(c.date, existing);
    });
    return map;
  }, [completions, filterHabitId]);

  // Generate 53 weeks (columns), 7 days each (rows: 0=Sun to 6=Sat)
  const { weeks, monthLabels } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // End on current week's Saturday
    const endDate = new Date(today);
    const dayOfWeek = endDate.getDay();
    endDate.setDate(endDate.getDate() + (6 - dayOfWeek));

    // Start 52 weeks before
    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - (53 * 7 - 1));

    const weeksList: DayCell[][] = [];
    const months: { label: string; weekIndex: number }[] = [];
    let lastMonth = -1;

    const currentCursor = new Date(startDate);

    for (let w = 0; w < 53; w++) {
      const week: DayCell[] = [];
      for (let d = 0; d < 7; d++) {
        const dateStr = formatDate(currentCursor);
        const month = currentCursor.getMonth();
        const isFuture = currentCursor > today;

        if (d === 0 && month !== lastMonth) {
          months.push({
            label: currentCursor.toLocaleDateString(undefined, { month: 'short' }),
            weekIndex: w,
          });
          lastMonth = month;
        }

        week.push({
          date: dateStr,
          dayOfWeek: currentCursor.getDay(),
          month,
          isFuture,
        });

        currentCursor.setDate(currentCursor.getDate() + 1);
      }
      weeksList.push(week);
    }

    return { weeks: weeksList, monthLabels: months };
  }, []);

  // Scroll to the right on load (so today is visible on smaller screens)
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollLeft = containerRef.current.scrollWidth;
    }
  }, []);

  const getCellColor = (dateStr: string, isFuture: boolean) => {
    if (isFuture) {
      return 'bg-transparent opacity-0 cursor-default';
    }

    const count = completionsByDate.get(dateStr)?.length || 0;

    if (count === 0) {
      return 'bg-zinc-100 dark:bg-zinc-800/70 border border-zinc-200/50 dark:border-zinc-700/40 hover:ring-2 hover:ring-zinc-400';
    }
    if (count === 1) {
      return 'bg-emerald-200 dark:bg-emerald-950 border border-emerald-300 dark:border-emerald-800 hover:ring-2 hover:ring-emerald-400';
    }
    if (count === 2) {
      return 'bg-emerald-400 dark:bg-emerald-700 hover:ring-2 hover:ring-emerald-300';
    }
    if (count === 3) {
      return 'bg-emerald-500 dark:bg-emerald-600 hover:ring-2 hover:ring-emerald-300';
    }
    return 'bg-emerald-600 dark:bg-emerald-400 hover:ring-2 hover:ring-emerald-200';
  };

  const handleCellHover = (date: string, isFuture: boolean, e: React.MouseEvent<HTMLDivElement>) => {
    if (isFuture) return;
    const dayCompletions = completionsByDate.get(date) || [];
    const rect = e.currentTarget.getBoundingClientRect();
    setTooltipData({
      date,
      completions: dayCompletions,
      position: { x: rect.left + rect.width / 2, y: rect.top },
    });
  };

  const handleCellLeave = () => {
    setTooltipData((prev) => ({ ...prev, position: null }));
  };

  const dayLabels = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
            365-Day Consistency Heatmap
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Visualize your completion intensity and continuous momentum over the past year
          </p>
        </div>
        <HeatmapLegend />
      </div>

      {/* Grid Container with horizontal scroll */}
      <div
        ref={containerRef}
        className="overflow-x-auto custom-scrollbar pb-3 select-none"
      >
        <div className="inline-block min-w-max">
          {/* Month Labels */}
          <div className="flex text-[10px] text-zinc-400 dark:text-zinc-500 font-medium mb-1.5 pl-7">
            {monthLabels.map((m, idx) => (
              <span
                key={`${m.label}-${idx}`}
                style={{
                  position: 'relative',
                  left: `${m.weekIndex * 14}px`,
                  marginRight: idx < monthLabels.length - 1 ? '-20px' : '0',
                }}
              >
                {m.label}
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            {/* Day of Week Labels */}
            <div className="flex flex-col gap-1 text-[9px] text-zinc-400 dark:text-zinc-500 font-mono w-5 justify-between py-0.5">
              {dayLabels.map((label, i) => (
                <div key={i} className="h-2.5 flex items-center">
                  {label}
                </div>
              ))}
            </div>

            {/* Heatmap Grid (Columns: Weeks, Rows: Days) */}
            <div className="flex gap-1">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-1">
                  {week.map((cell) => (
                    <div
                      key={cell.date}
                      onMouseEnter={(e) => handleCellHover(cell.date, cell.isFuture, e)}
                      onMouseLeave={handleCellLeave}
                      onClick={(e) => handleCellHover(cell.date, cell.isFuture, e)}
                      className={`w-3 h-3 rounded-xs transition-all duration-150 cursor-pointer ${getCellColor(
                        cell.date,
                        cell.isFuture
                      )}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Tooltip */}
      <HeatmapTooltip
        date={tooltipData.date}
        completions={tooltipData.completions}
        habitsMap={habitsMap}
        position={tooltipData.position}
      />
    </div>
  );
}
