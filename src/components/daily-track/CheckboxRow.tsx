import React, { useState } from 'react';
import type { DailyTrack } from '../../types';

interface CheckboxRowProps {
  label: string;
  field: keyof DailyTrack;
  emoji: string;
  checked: boolean;
  onToggle: (field: keyof DailyTrack, value: boolean) => void;
}

export const CheckboxRow = React.memo(function CheckboxRow({
  label,
  field,
  emoji,
  checked,
  onToggle,
}: CheckboxRowProps) {
  const [justChecked, setJustChecked] = useState(false);

  const handleClick = () => {
    const nextVal = !checked;
    if (nextVal) {
      setJustChecked(true);
      setTimeout(() => setJustChecked(false), 400);
    } else {
      setJustChecked(false);
    }
    onToggle(field, nextVal);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-checked={checked}
      role="checkbox"
      style={{ WebkitTapHighlightColor: 'transparent' }}
      className={`w-full min-h-[48px] flex items-center justify-between py-2.5 px-3 sm:py-3 sm:px-3.5 rounded-xl border text-left cursor-pointer transition-all duration-200 ease-out select-none group active:scale-[0.98] touch-manipulation ${
        checked
          ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200/90 dark:border-emerald-800/50 shadow-xs'
          : 'bg-zinc-50/80 dark:bg-zinc-800/40 border-zinc-200/80 dark:border-zinc-800/80 hover:bg-zinc-100/80 dark:hover:bg-zinc-800/70 hover:border-zinc-300 dark:hover:border-zinc-700'
      }`}
    >
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 pr-2">
        <span
          className={`text-lg sm:text-xl flex-shrink-0 transition-transform duration-200 ease-out ${
            checked ? 'scale-110' : 'scale-100 group-hover:scale-105'
          }`}
        >
          {emoji}
        </span>
        <span
          className={`text-xs sm:text-sm font-medium transition-colors duration-200 leading-snug break-words ${
            checked
              ? 'text-emerald-700 dark:text-emerald-400 line-through decoration-emerald-500/50 decoration-2'
              : 'text-zinc-700 dark:text-zinc-300 group-hover:text-zinc-900 dark:group-hover:text-zinc-100'
          }`}
        >
          {label}
        </span>
      </div>

      <div className="relative flex-shrink-0">
        {justChecked && (
          <span className="absolute -inset-1 rounded-lg bg-emerald-400/35 animate-ping pointer-events-none" />
        )}
        <div
          className={`relative w-5 h-5 rounded-md flex items-center justify-center border transition-all duration-200 ease-out ${
            checked
              ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm shadow-emerald-500/30'
              : 'border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-900 group-hover:border-emerald-400 dark:group-hover:border-emerald-500'
          } ${justChecked ? 'checkbox-pop' : ''}`}
        >
          <svg
            className={`w-3.5 h-3.5 transition-all duration-150 ease-out ${
              checked ? 'opacity-100 scale-100' : 'opacity-0 scale-50'
            }`}
            viewBox="0 0 14 14"
            fill="none"
          >
            <path
              d="M11.6666 3.5L5.24992 9.91667L2.33325 7"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={justChecked ? 'check-path-animate' : ''}
            />
          </svg>
        </div>
      </div>
    </button>
  );
});
