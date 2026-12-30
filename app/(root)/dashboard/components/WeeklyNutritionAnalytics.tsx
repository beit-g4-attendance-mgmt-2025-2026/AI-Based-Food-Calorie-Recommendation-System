'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import type { WeeklyNutritionDay } from '@/lib/actions/GetWeeklyNutrition.action';

type WeeklyNutritionAnalyticsProps = {
  days: WeeklyNutritionDay[];
  elapsedDays: number;
};

export default function WeeklyNutritionAnalytics({
  days,
  elapsedDays,
}: WeeklyNutritionAnalyticsProps) {
  const divisor = Math.min(Math.max(elapsedDays, 1), days.length || 1);
  const averageCalories =
    days.length > 0
      ? Math.round(
          days
            .slice(0, divisor)
            .reduce((total, day) => total + day.calories, 0) / divisor
        )
      : 0;

  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm lg:p-8">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-semibold text-gray-800">
            Weekly Nutrition Analytics
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Calories consumed compared with your daily goal.
          </p>
        </div>

        <p className="text-sm font-medium text-[#56da2b]">
          Average: {averageCalories.toLocaleString()} kcal/day
        </p>
      </div>

      <div className="mt-6 h-64 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={days}
            margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
          >
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} />
            <YAxis tickLine={false} axisLine={false} width={65} />
            <Tooltip
              cursor={{ fill: '#EAF3E9' }}
              contentStyle={{
                borderRadius: '12px',
                border: 'none',
                boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
              }}
              formatter={(value, name) => [
                `${Number(value).toLocaleString()} kcal`,
                name === 'calories' ? 'Consumed' : 'Goal',
              ]}
            />
            <Bar dataKey="goal" fill="#DCE8D9" radius={[6, 6, 0, 0]} />
            <Bar dataKey="calories" fill="#56da2b" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
