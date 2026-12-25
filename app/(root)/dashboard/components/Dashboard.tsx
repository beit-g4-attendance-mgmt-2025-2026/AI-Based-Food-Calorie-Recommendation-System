'use client';
import { useState } from 'react';
import DailySummary from './DailySummary';
import HydrationCard from './HydrationCard';
import MacroSummary from './MacroSummary';
import WeightTrendChart from './WeightTrendChart';
import WeeklyNutritionAnalytics from './WeeklyNutritionAnalytics';

import type { WeeklyNutritionDay } from '@/lib/actions/GetWeeklyNutrition.action';

type MacroTotals = {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
};

type DashboardProps = {
  dailyGoal: number;
  consumed: MacroTotals;
  weeklyNutrition: WeeklyNutritionDay[];
};

const Dashboard = ({
  dailyGoal: initialDailyGoal,
  consumed,
  weeklyNutrition,
}: DashboardProps) => {
  const [dailyGoal, setDailyGoal] = useState(initialDailyGoal);
  const [waterIntake, setWaterIntake] = useState(1750);

  const macroGoals = {
    protein: (dailyGoal * 0.3) / 4,
    carbs: (dailyGoal * 0.4) / 4,
    fats: (dailyGoal * 0.3) / 9,
  };

  return (
    <main className="min-h-screen max-w-full mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
            <p className="mt-1 text-sm text-gray-500">
              Track your nutrition and health progress.
            </p>
          </div>
        </header>

        <section className="grid grid-cols-1 gap-6 rounded-3xl bg-white p-6 shadow-sm lg:grid-cols-12 lg:p-8">
          <div className="lg:col-span-8">
            <DailySummary
              dailyGoal={dailyGoal}
              calories={consumed.calories}
              onGoalChange={setDailyGoal}
            />
          </div>

          <div className="lg:col-span-4">
            <MacroSummary consumed={consumed} goals={macroGoals} />
          </div>
        </section>

        <WeeklyNutritionAnalytics days={weeklyNutrition} />

        {/* Hydration,  and Weight */}
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <HydrationCard
            waterIntake={waterIntake}
            onAddWater={() => setWaterIntake((prev) => prev + 250)}
          />

          <WeightTrendChart />
        </section>
      </div>
    </main>
  );
};

export default Dashboard;
