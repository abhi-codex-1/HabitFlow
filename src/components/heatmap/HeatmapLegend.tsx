export function HeatmapLegend() {
  return (
    <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
      <span>Less</span>
      <div className="flex items-center gap-1">
        <div className="w-3 h-3 rounded-xs bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/50 dark:border-zinc-700/50" />
        <div className="w-3 h-3 rounded-xs bg-emerald-200 dark:bg-emerald-950 border border-emerald-300 dark:border-emerald-800" />
        <div className="w-3 h-3 rounded-xs bg-emerald-400 dark:bg-emerald-700" />
        <div className="w-3 h-3 rounded-xs bg-emerald-500 dark:bg-emerald-600" />
        <div className="w-3 h-3 rounded-xs bg-emerald-600 dark:bg-emerald-400" />
      </div>
      <span>More</span>
    </div>
  );
}
