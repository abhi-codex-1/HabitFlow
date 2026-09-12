import type { DailyTrack } from '../../types';
import { getDailyTrackScore } from './DailyTrackForm';

interface DailyTrackTooltipProps {
  date: string;
  track: DailyTrack | null;
  position: { x: number; y: number } | null;
}

export function DailyTrackTooltip({ date, track, position }: DailyTrackTooltipProps) {
  if (!position) return null;

  const parsedDate = new Date(`${date}T00:00:00`);
  const formattedDate = parsedDate.toLocaleDateString(undefined, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const { score, total } = getDailyTrackScore(track, date);

  // Mobile viewport edge-boundary clamping
  const screenWidth = typeof window !== 'undefined' ? window.innerWidth : 360;
  const tooltipWidth = 180;
  const halfWidth = tooltipWidth / 2;
  const clampedX = Math.max(halfWidth + 12, Math.min(screenWidth - halfWidth - 12, position.x));
  const renderBelow = position.y < 190;

  return (
    <div
      className={`fixed z-50 pointer-events-none transform -translate-x-1/2 px-3 py-2 bg-zinc-900/95 dark:bg-zinc-800/95 text-white rounded-xl shadow-xl border border-zinc-700/50 backdrop-blur-xs text-xs w-[180px] transition-all duration-150 ${
        renderBelow ? 'mt-2' : '-translate-y-full mb-2'
      }`}
      style={{
        left: `${clampedX}px`,
        top: `${renderBelow ? position.y + 14 : position.y - 8}px`,
      }}
    >
      <div className="font-semibold text-zinc-100 border-b border-zinc-700/60 pb-1 mb-1.5 flex items-center justify-between">
        <span>{formattedDate}</span>
        {track && (
          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-1.5 py-0.2 rounded">
            {score}/{total}
          </span>
        )}
      </div>

      {!track ? (
        <p className="text-zinc-400 text-[11px]">No data logged</p>
      ) : (
        <ul className="space-y-1 mt-2 text-zinc-300">
          {track.weight && <li className="flex items-center gap-1"><span>⚖️</span> Weight: {track.weight} kg</li>}
          {track.steps && <li className="flex items-center gap-1"><span>👟</span> 8-12k Steps</li>}
          {track.workout && <li className="flex items-center gap-1"><span>💪</span> Workout Completed</li>}
          {track.run && <li className="flex items-center gap-1"><span>🏃‍♂️</span> Run</li>}
          {track.noJunk && <li className="flex items-center gap-1"><span>🥗</span> No Junk/Soft Drink</li>}
          {track.water && <li className="flex items-center gap-1"><span>💧</span> 2-3L Water</li>}
          {track.sleep && <li className="flex items-center gap-1"><span>💤</span> 7-9h Sleep</li>}
        </ul>
      )}
    </div>
  );
}
