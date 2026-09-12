import { useCallback } from 'react';
import { type DailyTrack } from '../../types';
import { CheckboxRow } from './CheckboxRow';

interface DailyTrackFormProps {
  date: string;
  track: DailyTrack | null;
  onChange: (field: keyof DailyTrack, value: any) => void;
}

type ScheduleSection = { title: string; items: { label: string; field: keyof DailyTrack; emoji: string }[] };
type DayConfig = { title: string; color: string; sections: ScheduleSection[] };

export const WEEKLY_SCHEDULE: Record<number, DayConfig> = {
  1: { // Monday
    title: '🟢 MONDAY — FULL BODY + RUN',
    color: 'emerald',
    sections: [
      {
        title: 'Warm-up',
        items: [
          { label: 'Jumping Jacks × 30', field: 'jumpingJacks', emoji: '🦘' },
          { label: 'High Knees × 30 sec', field: 'highKnees', emoji: '🏃‍♂️' },
          { label: 'Arm Circles × 20', field: 'armCircles', emoji: '🔄' },
          { label: 'Bodyweight Squats × 15', field: 'bodyweightSquats', emoji: '🦵' },
        ]
      },
      {
        title: 'Strength — 3 rounds initially',
        items: [
          { label: 'Squats × 15–20', field: 'squats', emoji: '🏋️‍♂️' },
          { label: 'Push-ups × 10–15', field: 'pushups', emoji: '🙌' },
          { label: 'Reverse Lunges × 10/leg', field: 'reverseLunges', emoji: '🦵' },
          { label: 'Glute Bridge × 20', field: 'gluteBridge', emoji: '🌉' },
          { label: 'Mountain Climbers × 20', field: 'mountainClimbers', emoji: '🧗‍♂️' },
          { label: 'Plank × 30–45 sec', field: 'plank', emoji: '⏱️' },
        ]
      },
      {
        title: 'Cardio & Finish',
        items: [
          { label: 'Run 30 min', field: 'run', emoji: '🏃‍♂️' },
          { label: 'Cool-down 5 min', field: 'cooldown', emoji: '🧘‍♂️' },
        ]
      }
    ]
  },
  2: { // Tuesday
    title: '🔵 TUESDAY — RUN + ABS',
    color: 'blue',
    sections: [
      {
        title: 'Workout',
        items: [
          { label: 'Warm-up 5 min', field: 'warmup', emoji: '🤸‍♂️' },
          { label: 'Run 35–40 min', field: 'run', emoji: '🏃‍♂️' },
          { label: 'Mountain Climbers × 30 × 3', field: 'mountainClimbers', emoji: '🧗‍♂️' },
          { label: 'Reverse Crunch × 15 × 3', field: 'reverseCrunch', emoji: '🔄' },
          { label: 'Dead Bug × 10/side × 3', field: 'deadBug', emoji: '🪲' },
          { label: 'Plank × 45 sec × 3', field: 'plank', emoji: '⏱️' },
          { label: 'Leg Raises × 10–12 × 3', field: 'legRaises', emoji: '🦵' },
          { label: 'Cool-down 5 min', field: 'cooldown', emoji: '🧘‍♂️' },
        ]
      }
    ]
  },
  3: { // Wednesday
    title: '🟢 WEDNESDAY — FULL BODY + CHEST',
    color: 'emerald',
    sections: [
      {
        title: 'Warm-up',
        items: [
          { label: 'Jumping Jacks × 30', field: 'jumpingJacks', emoji: '🦘' },
          { label: 'High Knees × 30 sec', field: 'highKnees', emoji: '🏃‍♂️' },
          { label: 'Arm Circles × 20', field: 'armCircles', emoji: '🔄' },
        ]
      },
      {
        title: '3 rounds',
        items: [
          { label: 'Squats × 20', field: 'squats', emoji: '🏋️‍♂️' },
          { label: 'Push-ups × 10–15', field: 'pushups', emoji: '🙌' },
          { label: 'Wide Push-ups × 8–12', field: 'widePushups', emoji: '🙌' },
          { label: 'Reverse Lunges × 10/leg', field: 'reverseLunges', emoji: '🦵' },
          { label: 'Glute Bridge × 20', field: 'gluteBridge', emoji: '🌉' },
          { label: 'Mountain Climbers × 25', field: 'mountainClimbers', emoji: '🧗‍♂️' },
          { label: 'Plank × 45 sec', field: 'plank', emoji: '⏱️' },
        ]
      },
      {
        title: 'Cardio & Finish',
        items: [
          { label: 'Run 30 min', field: 'run', emoji: '🏃‍♂️' },
          { label: 'Cool-down', field: 'cooldown', emoji: '🧘‍♂️' },
        ]
      }
    ]
  },
  4: { // Thursday
    title: '🟡 THURSDAY — ACTIVE RECOVERY',
    color: 'amber',
    sections: [
      {
        title: 'Recovery',
        items: [
          { label: 'Easy/brisk walk 45–60 min', field: 'easyWalk', emoji: '🚶‍♂️' },
          { label: 'Plank × 30 sec × 2', field: 'plank', emoji: '⏱️' },
          { label: 'Dead Bug × 10/side × 2', field: 'deadBug', emoji: '🪲' },
          { label: 'Light stretching × 10 min', field: 'stretching', emoji: '🧘‍♂️' },
        ]
      }
    ]
  },
  5: { // Friday
    title: '🟢 FRIDAY — FULL BODY + RUN',
    color: 'emerald',
    sections: [
      {
        title: '3 rounds',
        items: [
          { label: 'Squats × 20', field: 'squats', emoji: '🏋️‍♂️' },
          { label: 'Push-ups × 10–15', field: 'pushups', emoji: '🙌' },
          { label: 'Reverse Lunges × 12/leg', field: 'reverseLunges', emoji: '🦵' },
          { label: 'Glute Bridge × 20', field: 'gluteBridge', emoji: '🌉' },
          { label: 'Mountain Climbers × 30', field: 'mountainClimbers', emoji: '🧗‍♂️' },
          { label: 'Reverse Crunch × 15', field: 'reverseCrunch', emoji: '🔄' },
          { label: 'Plank × 45 sec', field: 'plank', emoji: '⏱️' },
        ]
      },
      {
        title: 'Cardio & Finish',
        items: [
          { label: 'Run 30–35 min', field: 'run', emoji: '🏃‍♂️' },
          { label: 'Cool-down', field: 'cooldown', emoji: '🧘‍♂️' },
        ]
      }
    ]
  },
  6: { // Saturday
    title: '🔥 SATURDAY — LONG RUN + CORE',
    color: 'orange',
    sections: [
      {
        title: 'Warm-up & Cardio',
        items: [
          { label: 'Warm-up 5 min', field: 'warmup', emoji: '🤸‍♂️' },
          { label: 'Run 40 min', field: 'run', emoji: '🏃‍♂️' },
        ]
      },
      {
        title: 'Core — 3 rounds',
        items: [
          { label: 'Reverse Crunch × 15', field: 'reverseCrunch', emoji: '🔄' },
          { label: 'Leg Raises × 10–12', field: 'legRaises', emoji: '🦵' },
          { label: 'Mountain Climbers × 30', field: 'mountainClimbers', emoji: '🧗‍♂️' },
          { label: 'Plank × 45–60 sec', field: 'plank', emoji: '⏱️' },
          { label: 'Dead Bug × 10/side', field: 'deadBug', emoji: '🪲' },
        ]
      },
      {
        title: 'Finish',
        items: [
          { label: 'Cool-down 5–10 min', field: 'cooldown', emoji: '🧘‍♂️' },
        ]
      }
    ]
  },
  0: { // Sunday
    title: '🔵 SUNDAY — RECOVERY',
    color: 'blue',
    sections: [
      {
        title: 'Recovery',
        items: [
          { label: 'Easy walk 45–60 min', field: 'easyWalk', emoji: '🚶‍♂️' },
          { label: 'Full-body stretching 10–15 min', field: 'stretching', emoji: '🧘‍♂️' },
          { label: 'Light mobility', field: 'lightMobility', emoji: '🤸‍♂️' },
        ]
      }
    ]
  },
};

const colorMap: Record<string, { bg: string; border: string; text: string }> = {
  emerald: { bg: 'bg-emerald-50/50 dark:bg-emerald-900/10', border: 'border-emerald-200 dark:border-emerald-800/30', text: 'text-emerald-700 dark:text-emerald-400' },
  blue: { bg: 'bg-blue-50/50 dark:bg-blue-900/10', border: 'border-blue-200 dark:border-blue-800/30', text: 'text-blue-700 dark:text-blue-400' },
  amber: { bg: 'bg-amber-50/50 dark:bg-amber-900/10', border: 'border-amber-200 dark:border-amber-800/30', text: 'text-amber-700 dark:text-amber-400' },
  orange: { bg: 'bg-orange-50/50 dark:bg-orange-900/10', border: 'border-orange-200 dark:border-orange-800/30', text: 'text-orange-700 dark:text-orange-400' },
};

export function getDailyTrackScore(track: DailyTrack | null | undefined, date: string): { score: number, total: number } {
  const dayOfWeek = new Date(`${date}T00:00:00`).getDay();
  const dayConfig = WEEKLY_SCHEDULE[dayOfWeek];
  
  const baseItems = ['morningWalk', 'breakfast', 'lunch', 'snack', 'dinner', 'noJunk', 'water', 'sleep', 'steps', 'workout'];
  let total = baseItems.length;
  let score = 0;

  dayConfig.sections.forEach(section => {
    total += section.items.length;
  });

  if (!track) return { score: 0, total };

  baseItems.forEach(field => {
    if (track[field as keyof DailyTrack]) score++;
  });

  dayConfig.sections.forEach(section => {
    section.items.forEach(item => {
      if (track[item.field]) score++;
    });
  });

  return { score, total };
}

export function DailyTrackForm({ date, track, onChange }: DailyTrackFormProps) {
  const dayOfWeek = new Date(`${date}T00:00:00`).getDay();
  const dayConfig = WEEKLY_SCHEDULE[dayOfWeek];
  const themeColors = colorMap[dayConfig.color] || colorMap.emerald;

  const getVal = <K extends keyof DailyTrack>(field: K, defaultVal: DailyTrack[K]): DailyTrack[K] => {
    return track?.[field] ?? defaultVal;
  };

  const handleToggle = useCallback((field: keyof DailyTrack, value: boolean) => {
    onChange(field, value);
  }, [onChange]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
      {/* Diet & Wellness Section */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-4 sm:p-6 shadow-sm">
        <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-3.5 sm:mb-4 flex items-center gap-2">
          <span className="bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 p-1.5 rounded-lg">
            <svg className="w-4 sm:w-5 h-4 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </span>
          Diet & Wellness
        </h3>

        <div className="space-y-2.5 sm:space-y-3">
          <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700/50 flex flex-col gap-2">
            <label className="text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
              <span>⚖️</span> Weight (kg)
            </label>
            <input 
              type="number"
              inputMode="decimal"
              step="0.1"
              value={getVal('weight', '')}
              onChange={(e) => onChange('weight', e.target.value ? parseFloat(e.target.value) : '')}
              placeholder="e.g. 70.5"
              className="bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <CheckboxRow label="Morning Walk" field="morningWalk" emoji="🌅" checked={Boolean(track?.morningWalk)} onToggle={handleToggle} />
          <CheckboxRow label="Breakfast" field="breakfast" emoji="🍳" checked={Boolean(track?.breakfast)} onToggle={handleToggle} />
          <CheckboxRow label="Lunch" field="lunch" emoji="🍱" checked={Boolean(track?.lunch)} onToggle={handleToggle} />
          <CheckboxRow label="Snack" field="snack" emoji="🍎" checked={Boolean(track?.snack)} onToggle={handleToggle} />
          <CheckboxRow label="Dinner" field="dinner" emoji="🍲" checked={Boolean(track?.dinner)} onToggle={handleToggle} />
          <CheckboxRow label="No Junk / Soft Drink" field="noJunk" emoji="🥗" checked={Boolean(track?.noJunk)} onToggle={handleToggle} />
          <CheckboxRow label="Water 2-3L" field="water" emoji="💧" checked={Boolean(track?.water)} onToggle={handleToggle} />
          <CheckboxRow label="Sleep 7-9h" field="sleep" emoji="💤" checked={Boolean(track?.sleep)} onToggle={handleToggle} />
        </div>
      </div>

      {/* Dynamic Workout Section */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-4 sm:p-6 shadow-sm flex flex-col">
        <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-3.5 sm:mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 p-1.5 rounded-lg">
              <svg className="w-4 sm:w-5 h-4 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </span>
            Workout Schedule
          </div>
        </h3>
        
        <div className={`p-2.5 sm:p-3 rounded-xl border mb-4 sm:mb-6 ${themeColors.bg} ${themeColors.border}`}>
           <h4 className={`text-xs sm:text-sm font-bold ${themeColors.text}`}>
             {dayConfig.title}
           </h4>
        </div>

        <div className="space-y-4 sm:space-y-6 flex-1">
          {/* Universal Daily Activity */}
          <div>
            <h4 className="text-[10px] sm:text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2 px-1">
              Daily Base Activity
            </h4>
            <div className="space-y-2">
              <CheckboxRow label="8-12k Steps" field="steps" emoji="👟" checked={Boolean(track?.steps)} onToggle={handleToggle} />
              <CheckboxRow label="Workout Completed" field="workout" emoji="💪" checked={Boolean(track?.workout)} onToggle={handleToggle} />
            </div>
          </div>

          {dayConfig.sections.map((section, idx) => (
            <div key={idx}>
              <h4 className="text-[10px] sm:text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2 px-1">
                {section.title}
              </h4>
              <div className="space-y-2">
                {section.items.map((item) => (
                  <CheckboxRow
                    key={item.field}
                    label={item.label}
                    field={item.field}
                    emoji={item.emoji}
                    checked={Boolean(track?.[item.field])}
                    onToggle={handleToggle}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Notes Section spanning both columns */}
      <div className="md:col-span-2 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-4 sm:p-6 shadow-sm">
        <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-3 sm:mb-4 flex items-center gap-2">
          <span className="bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 p-1.5 rounded-lg">
            <svg className="w-4 sm:w-5 h-4 sm:h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </span>
          Daily Notes & Reflections
        </h3>
        
        <textarea 
          value={getVal('notes', '')}
          onChange={(e) => onChange('notes', e.target.value)}
          placeholder="How did you feel today? Any wins, challenges, or energy levels?"
          className="w-full h-28 sm:h-32 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none transition-shadow"
        />
      </div>
    </div>
  );
}
