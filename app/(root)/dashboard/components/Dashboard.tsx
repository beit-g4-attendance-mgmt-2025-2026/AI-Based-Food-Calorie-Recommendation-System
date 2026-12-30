'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';

import type { WeeklyNutritionDay } from '@/lib/actions/GetWeeklyNutrition.action';
import { UpdateDailyGoalAction } from '@/lib/actions/UpdateDailyGoal.action';
import { AddWaterLogAction } from '@/lib/actions/WaterLog.action';
import DailySummary from './DailySummary';
import HydrationCard from './HydrationCard';
import MacroSummary from './MacroSummary';
import WeeklyNutritionAnalytics from './WeeklyNutritionAnalytics';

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
  weeklyElapsedDays: number;
  yesterdayCalories: number;
  initialWaterIntake: number;
};

const Dashboard = ({
  dailyGoal: initialDailyGoal,
  consumed,
  weeklyNutrition,
  weeklyElapsedDays,
  yesterdayCalories,
  initialWaterIntake,
}: DashboardProps) => {
  const [dailyGoal, setDailyGoal] = useState(initialDailyGoal);
  const [waterIntake, setWaterIntake] = useState(initialWaterIntake);
  const [isSavingGoal, startGoalTransition] = useTransition();
  const [isSavingWater, startWaterTransition] = useTransition();

  const macroGoals = {
    protein: (dailyGoal * 0.3) / 4,
    carbs: (dailyGoal * 0.4) / 4,
    fats: (dailyGoal * 0.3) / 9,
  };

  function handleGoalChange(nextGoal: number) {
    const previousGoal = dailyGoal;
    setDailyGoal(nextGoal);

    startGoalTransition(async () => {
      const result = await UpdateDailyGoalAction(nextGoal);

      if (!result.success) {
        setDailyGoal(previousGoal);
        toast.error(result.message ?? 'Unable to update daily goal.');
        return;
      }

      toast.success('Daily calorie goal updated.');
    });
  }

  function handleAddWater() {
    const previousWater = waterIntake;
    setWaterIntake((prev) => prev + 250);

    startWaterTransition(async () => {
      const result = await AddWaterLogAction(250);

      if (!result.success) {
        setWaterIntake(previousWater);
        toast.error(result.message ?? 'Unable to log water intake.');
      }
    });
  }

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
              yesterdayCalories={yesterdayCalories}
              isSavingGoal={isSavingGoal}
              onGoalChange={handleGoalChange}
            />
          </div>

          <div className="lg:col-span-4">
            <MacroSummary consumed={consumed} goals={macroGoals} />
          </div>
        </section>

        <WeeklyNutritionAnalytics
          days={weeklyNutrition}
          elapsedDays={weeklyElapsedDays}
        />

        <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          <HydrationCard
            waterIntake={waterIntake}
            isSaving={isSavingWater}
            onAddWater={handleAddWater}
          />
        </section>
      </div>
    </main>
  );
};

export default Dashboard;
