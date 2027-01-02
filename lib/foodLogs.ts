import type { FoodLogRecord } from '@/lib/actions/GetFoodLogs.action';
import { formatFoodLogDateTime } from '@/lib/utils';

import type { DisplayFoodLog, NutritionTotals } from '@/types/food-logs';

export const addCalendarDays = (dateKey: string, amount: number): string => {
  const date = new Date(`${dateKey}T12:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
};

export const dateFromKey = (dateKey: string): Date =>
  new Date(`${dateKey}T12:00:00.000Z`);

export const dateKeyFromDate = (date: Date): string =>
  date.toISOString().slice(0, 10);

export const formatDayHeading = (dateKey: string): string =>
  new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(dateFromKey(dateKey));

export const withFormattedDate = (
  logs: FoodLogRecord[],
  timeZone: string
): DisplayFoodLog[] =>
  logs.map((log) => ({
    ...log,
    formattedDateTime: formatFoodLogDateTime(new Date(log.createdAt), timeZone),
  }));

export const getNutrition = (logs: FoodLogRecord[]): NutritionTotals =>
  logs.reduce<NutritionTotals>(
    (totals, log) => {
      totals.calories += log.totalCal;
      for (const food of log.foods) {
        totals.protein += food.protein;
        totals.carbs += food.carbs;
        totals.fats += food.fats;
      }
      return totals;
    },
    { calories: 0, protein: 0, carbs: 0, fats: 0 }
  );

export const formatGrams = (value: number): string =>
  `${Number(value.toFixed(1))}g`;
