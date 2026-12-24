'use client';

import { TrendingUp } from 'lucide-react';
import { useState } from 'react';

interface DailySummaryProps {
  dailyGoal: number;
  calories: number;
  onGoalChange: (goal: number) => void;
}

export default function DailySummary({
  dailyGoal,
  calories,
  onGoalChange,
}: DailySummaryProps) {
  const [showGoalInput, setShowGoalInput] = useState(false);
  const [newGoal, setNewGoal] = useState(String(dailyGoal));

  const progress = Math.min((calories / dailyGoal) * 100, 100);

  function handleGoalSave() {
    const value = Number(newGoal);

    if (Number.isFinite(value) && value > 0) {
      onGoalChange(value);
      setShowGoalInput(false);
    }
  }

  return (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="font-semibold text-gray-800">Daily Summary</h2>
          <p className="mt-1 text-sm text-gray-500">
            Stay on track with your nutritional targets.
          </p>
        </div>

        <span className="rounded-full bg-[#EAF3E9] px-4 py-2 font-bold text-xs  text-[#56da2b]">
          Today
        </span>
      </div>

      <div className="flex flex-col items-center gap-8 sm:flex-row sm:justify-around">
        {/* Calorie Circle */}
        <div
          className="relative flex size-44 shrink-0 items-center justify-center rounded-full"
          style={{
            background: `conic-gradient(#56da2b ${progress}%, #EAF3E9 ${progress}%)`,
          }}
        >
          <div className="flex size-36 flex-col items-center justify-center rounded-full bg-white">
            <span className="text-2xl font-semibold text-gray-800">
              {calories.toLocaleString()}
            </span>
            <span className="text-sm text-gray-500">kcal consumed</span>
          </div>
        </div>

        {/* Goal Details */}
        <div className="w-full max-w-xs space-y-5">
          <div>
            <div className="mb-2 flex justify-between text-sm">
              <span className="font-medium text-gray-600">Goal</span>
              <span className="font-medium text-gray-800">
                {dailyGoal.toLocaleString()} kcal
              </span>
            </div>

            <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-[#56da2b] transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <TrendingUp size={19} className="text-[#56da2b]" />
            <span className="font-semibold text-[#56da2b]">+2%</span>
            <span className="text-gray-500">from yesterday</span>
          </div>

          {showGoalInput && (
            <div className="flex gap-2">
              <input
                type="number"
                min="1"
                value={newGoal}
                onChange={(e) => setNewGoal(e.target.value)}
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[#EAF3E9]"
              />
              <button
                onClick={handleGoalSave}
                className="rounded-lg bg-[#56da2b] px-4 text-sm font-medium text-white"
              >
                Save
              </button>
            </div>
          )}

          <button
            onClick={() => {
              setNewGoal(String(dailyGoal));
              setShowGoalInput(!showGoalInput);
            }}
            className="w-full rounded-full border border-[#56da2b] px-5 py-3 text-sm font-semibold text-[#56da2b] transition hover:bg-[#56da2b] hover:text-white cursor-pointer"
          >
            Adjust Daily Goal
          </button>
        </div>
      </div>
    </div>
  );
}
