import { Droplet } from 'lucide-react';

import {
  calculateMacroGoals,
  DAILY_WATER_TARGET_ML,
} from '@/lib/utils/calories';

import type { NutritionTotals } from '@/types/food-logs';

type NutritionSummaryProps = {
  nutrition: NutritionTotals;
  dailyGoal: number;
};

type WaterIntakeCardProps = {
  waterMl: number;
  errorMessage?: string;
};

const macroStyles = {
  pink: {
    card: 'border-[#f8d5e9] bg-[#fff7fb]',
    label: 'text-[#df3f9d]',
    track: 'bg-[#f8dcec]',
    fill: 'bg-[#df3f9d]',
  },
  blue: {
    card: 'border-[#d7eef6] bg-[#f3fbfe]',
    label: 'text-[#139dc4]',
    track: 'bg-[#dceff5]',
    fill: 'bg-[#169fc4]',
  },
  purple: {
    card: 'border-[#e8ddf2] bg-[#faf7fc]',
    label: 'text-[#8e5db5]',
    track: 'bg-[#e9e1f0]',
    fill: 'bg-[#8e5db5]',
  },
} as const;

const MacroCard = ({
  label,
  value,
  goal,
  tone,
}: {
  label: string;
  value: number;
  goal: number;
  tone: keyof typeof macroStyles;
}) => {
  const styles = macroStyles[tone];
  const progress = Math.min((value / Math.max(goal, 1)) * 100, 100);

  return (
    <div
      className={`min-w-0 rounded-[17px] border px-3 py-3 sm:px-3.5 sm:py-3.5 ${styles.card}`}
    >
      <p
        className={`text-[8px] font-extrabold uppercase tracking-[0.17em] ${styles.label}`}
      >
        {label}
      </p>
      <p className="mt-1 text-xl font-extrabold leading-none text-[#29243b] sm:text-2xl">
        {Math.round(value)}
        <span className="ml-0.5 text-[10px] font-semibold text-[#81758a]">
          g
        </span>
      </p>
      <p className="mt-1 text-[9px] font-medium text-[#a292a6]">of {goal}g</p>
      <div
        className={`mt-2 h-1.5 overflow-hidden rounded-full ${styles.track}`}
      >
        <div
          className={`h-full rounded-full ${styles.fill}`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};

const FoodLogNutritionSummary = ({
  nutrition,
  dailyGoal,
}: NutritionSummaryProps) => {
  const calorieProgress = Math.min(
    (nutrition.calories / Math.max(dailyGoal, 1)) * 100,
    100
  );
  const goals = calculateMacroGoals(dailyGoal);

  return (
    <section
      aria-label="Daily nutrition summary"
      className="grid grid-cols-2 gap-2.5 rounded-[22px] border border-[#f5e8f2] bg-white p-3.5 shadow-[0_3px_10px_rgba(79,47,84,0.06)] sm:grid-cols-[minmax(116px,0.8fr)_repeat(3,minmax(0,1fr))] sm:gap-3 sm:p-4"
    >
      <div className="col-span-2 flex items-center justify-center gap-3 rounded-2xl bg-[#fffafd] px-2 py-2.5 sm:col-span-1 sm:flex-col sm:gap-1 sm:bg-transparent sm:py-0">
        <div
          className="grid size-17 shrink-0 place-items-center rounded-full p-1.5 sm:size-19"
          style={{
            background: `conic-gradient(#e73a9b ${calorieProgress}%, #f8e4f1 ${calorieProgress}% 100%)`,
          }}
          aria-label={`${nutrition.calories} calories consumed`}
        >
          <div className="grid size-full place-content-center rounded-full bg-white text-center">
            <span className="text-lg font-extrabold leading-none text-[#30253f]">
              {nutrition.calories.toLocaleString('en-US')}
            </span>
            <span className="mt-1 text-[8px] font-bold uppercase tracking-wider text-[#a48c9f]">
              of {dailyGoal.toLocaleString('en-US')} kcal
            </span>
          </div>
        </div>
        <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#9c4b8e] sm:mt-1">
          Daily calories
        </p>
      </div>
      <MacroCard
        label="Protein"
        value={nutrition.protein}
        goal={goals.protein}
        tone="pink"
      />
      <MacroCard
        label="Carbs"
        value={nutrition.carbs}
        goal={goals.carbs}
        tone="blue"
      />
      <MacroCard
        label="Fats"
        value={nutrition.fats}
        goal={goals.fats}
        tone="purple"
      />
    </section>
  );
};

const FoodLogWaterCard = ({ waterMl, errorMessage }: WaterIntakeCardProps) => {
  const progress = Math.min((waterMl / DAILY_WATER_TARGET_ML) * 100, 100);

  return (
    <section
      aria-label="Water intake"
      className="rounded-[22px] border border-[#f1e5f1] bg-white p-5 shadow-[0_3px_10px_rgba(79,47,84,0.06)] sm:p-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#916ba5]">
            Selected day
          </p>
          <h2 className="mt-1 text-sm font-bold text-[#30283f]">
            Water intake
          </h2>
        </div>
        <span className="grid size-9 place-items-center rounded-full bg-[#f1e7fb] text-[#8c54ba]">
          <Droplet size={17} aria-hidden="true" />
        </span>
      </div>
      {errorMessage ? (
        <p role="alert" className="mt-5 text-xs text-red-600">
          {errorMessage}
        </p>
      ) : (
        <>
          <div className="mt-5 flex justify-center gap-2">
            {Array.from({ length: 5 }, (_, index) => (
              <span
                key={index}
                className={`grid size-9 place-items-center rounded-full border ${progress >= ((index + 1) / 5) * 100 ? 'border-[#a276d1] bg-[#f5effb] text-[#8854b7]' : 'border-[#eee7f2] bg-white text-[#d9cddd]'}`}
                aria-hidden="true"
              >
                <Droplet size={15} fill="currentColor" />
              </span>
            ))}
          </div>
          <div className="mt-5 text-center">
            <p className="text-sm font-bold text-[#30283f]">
              {waterMl.toLocaleString('en-US')}
              <span className="ml-1 text-[10px] font-semibold text-[#93849a]">
                ml of {DAILY_WATER_TARGET_ML.toLocaleString('en-US')} ml
              </span>
            </p>
            <div
              className="mt-3 h-2 overflow-hidden rounded-full bg-[#f2eaf7]"
              role="progressbar"
              aria-label="Water intake progress"
              aria-valuemin={0}
              aria-valuemax={DAILY_WATER_TARGET_ML}
              aria-valuenow={Math.min(waterMl, DAILY_WATER_TARGET_ML)}
            >
              <div
                className="h-full rounded-full bg-[#9766c5] transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-2 text-[9px] font-medium text-[#a292a6]">
              {Math.round(progress)}% of daily target
            </p>
          </div>
        </>
      )}
    </section>
  );
};

export { FoodLogNutritionSummary, FoodLogWaterCard };
