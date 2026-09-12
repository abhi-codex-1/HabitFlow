export function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center min-h-[200px]">
      <div className="w-8 h-8 border-3 border-neutral-200 border-t-emerald-500 rounded-full animate-spin dark:border-neutral-700 dark:border-t-emerald-400" />
    </div>
  );
}

export function FullPageSpinner() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-neutral-50 dark:bg-neutral-950">
      <div className="text-center">
        <div className="w-10 h-10 border-3 border-neutral-200 border-t-emerald-500 rounded-full animate-spin mx-auto mb-4 dark:border-neutral-700 dark:border-t-emerald-400" />
        <p className="text-neutral-500 dark:text-neutral-400 text-sm">Loading...</p>
      </div>
    </div>
  );
}
