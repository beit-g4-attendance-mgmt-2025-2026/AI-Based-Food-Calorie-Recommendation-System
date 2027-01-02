import type { FoodLogRecord } from '@/lib/actions/GetFoodLogs.action';
import type { FormEvent } from 'react';

export type DisplayFoodLog = FoodLogRecord & {
  formattedDateTime: string;
};

export type NutritionTotals = {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
};

export type FoodLogsDashboardProps = {
  todayKey: string;
  initialLogs: DisplayFoodLog[];
  initialLogError?: string;
  initialWaterMl: number;
  initialWaterError?: string;
  dailyGoal: number;
  timeZone: string;
};

export type FoodLogDatePickerProps = {
  selectedDateKey: string;
  todayKey: string;
  isPending: boolean;
  onDateChange: (dateKey: string) => void;
};

export type FoodLogToolbarProps = {
  selectedDateKey: string;
  todayKey: string;
  onDateChange: (dateKey: string) => void;
  isPending: boolean;
  searchInput: string;
  onSearchInputChange: (value: string) => void;
  onSearch: (event: FormEvent<HTMLFormElement>) => void;
};

export type FoodLogMealsProps = {
  logs: DisplayFoodLog[];
  logError?: string;
  isPending: boolean;
  submittedSearch: string;
  searchResults: DisplayFoodLog[] | null;
  searchError?: string;
  onClearSearch: () => void;
};
