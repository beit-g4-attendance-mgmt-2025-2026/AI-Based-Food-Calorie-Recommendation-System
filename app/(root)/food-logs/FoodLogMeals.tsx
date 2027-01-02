'use client';

import {
  ChevronDown,
  Cookie,
  Plus,
  Search,
  Soup,
  Sun,
  Sunrise,
  Utensils,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import ROUTES from '@/routes';
import Log from '../dashboard/components/Log';
import FoodLogDatePicker from './FoodLogDatePicker';
import type {
  DisplayFoodLog,
  FoodLogMealsProps,
  FoodLogToolbarProps,
  NutritionTotals,
} from '@/types/food-logs';
import { formatGrams, getNutrition } from '@/lib/foodLogs';

const mealSections = [
  { key: 'breakfast', label: 'Breakfast', Icon: Sunrise, color: 'pink' },
  { key: 'lunch', label: 'Lunch', Icon: Sun, color: 'violet' },
  { key: 'dinner', label: 'Dinner', Icon: Soup, color: 'sky' },
  { key: 'snack', label: 'Snacks', Icon: Cookie, color: 'rose' },
] as const;

const mealColorClasses = {
  pink: 'bg-[#fce1f1] text-[#dc3e9b]',
  violet: 'bg-[#eee3ff] text-[#8c55c4]',
  sky: 'bg-[#d9f2fc] text-[#25a6d1]',
  rose: 'bg-[#fff0f7] text-[#d84e9c]',
} as const;

const macroPillClasses = {
  pink: 'bg-[#fff0f8] text-[#cb398d]',
  blue: 'bg-[#edf9fd] text-[#168eaf]',
  purple: 'bg-[#f5effa] text-[#8052a5]',
} as const;

const MacroPill = ({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: keyof typeof macroPillClasses;
}) => (
  <span
    className={`rounded-full px-2 py-1 text-[9px] font-bold ${macroPillClasses[tone]}`}
  >
    {Math.round(value)} {label} g
  </span>
);

const FoodImage = ({
  imageUrl,
  alt,
}: {
  imageUrl: string | null;
  alt: string;
}) => (
  <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-xl border border-[#f1e9ee] bg-[#faf7fa] text-[#b7a9b7]">
    {imageUrl ? (
      <Image
        src={imageUrl}
        alt={alt}
        width={36}
        height={36}
        unoptimized
        className="size-9 object-cover"
      />
    ) : (
      <Utensils size={15} aria-hidden="true" />
    )}
  </span>
);

const MealFoodRows = ({ log }: { log: DisplayFoodLog }) => (
  <div className="py-2.5 first:pt-3">
    {log.foods.length > 1 && (
      <p className="mb-2 text-[10px] font-semibold text-[#8c7e90]">
        {log.name}
      </p>
    )}
    {log.foods.length ? (
      <div className="space-y-2">
        {log.foods.map((food) => (
          <div key={food.id} className="flex min-w-0 items-center gap-2.5">
            <FoodImage imageUrl={log.imageUrl} alt={food.name} />
            <div className="min-w-0 flex-1">
              <p className="wrap-break-word text-xs font-bold text-[#312b3e]">
                {food.name}
              </p>
              <p className="mt-0.5 text-[10px] text-[#9a8b9b]">
                {formatGrams(food.weightG)}
              </p>
            </div>
            <p className="shrink-0 text-right text-xs font-bold text-[#d63392]">
              {food.calories.toLocaleString('en-US')}
              <span className="block text-[8px] font-semibold uppercase tracking-wider text-[#aa91a6]">
                kcal
              </span>
            </p>
          </div>
        ))}
      </div>
    ) : (
      <div className="flex items-center gap-2.5">
        <FoodImage imageUrl={log.imageUrl} alt={log.name} />
        <p className="min-w-0 flex-1 wrap-break-word text-xs font-bold text-[#312b3e]">
          {log.name}
        </p>
        <p className="shrink-0 text-xs font-bold text-[#d63392]">
          {log.totalCal.toLocaleString('en-US')} kcal
        </p>
      </div>
    )}
  </div>
);

const MealSection = ({
  meal,
  logs,
  isFirst,
}: {
  meal: (typeof mealSections)[number];
  logs: DisplayFoodLog[];
  isFirst: boolean;
}) => {
  const mealNutrition: NutritionTotals = getNutrition(logs);
  const ingredientCount = logs.reduce(
    (count, log) => count + Math.max(log.foods.length, 1),
    0
  );
  const Icon = meal.Icon;

  return (
    <details
      open={isFirst && logs.length > 0}
      className="group overflow-hidden rounded-[19px] border border-[#f2e5f0] bg-white shadow-[0_2px_7px_rgba(79,47,84,0.04)]"
    >
      <summary className="flex min-h-17 cursor-pointer list-none items-center gap-2.5 px-3.5 py-3 marker:hidden sm:gap-3 sm:px-4 [&::-webkit-details-marker]:hidden">
        <span
          className={`grid size-9 shrink-0 place-items-center rounded-full ${mealColorClasses[meal.color]}`}
        >
          <Icon size={17} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[13px] font-bold text-[#30283f]">{meal.label}</h2>
          <p className="mt-0.5 text-[10px] text-[#9a8b9b]">
            {logs.length === 0
              ? 'No items logged yet'
              : `${ingredientCount} ${ingredientCount === 1 ? 'item' : 'items'} · ${mealNutrition.calories.toLocaleString('en-US')} kcal`}
          </p>
        </div>
        {logs.length > 0 && (
          <div className="flex shrink-0 flex-wrap justify-end gap-1">
            <MacroPill label="P" value={mealNutrition.protein} tone="pink" />
            <MacroPill label="C" value={mealNutrition.carbs} tone="blue" />
            <MacroPill label="F" value={mealNutrition.fats} tone="purple" />
          </div>
        )}
        <ChevronDown
          size={15}
          className="shrink-0 text-[#8d7c8f] transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div className="border-t border-[#f7f0f6] px-3.5 pb-3.5 sm:px-4">
        {logs.length === 0 ? (
          <p className="py-4 text-xs text-[#9a8b9b]">
            Nothing recorded for this meal.
          </p>
        ) : (
          <div className="divide-y divide-[#f7f1f6]">
            {logs.map((log) => (
              <MealFoodRows key={log.id} log={log} />
            ))}
          </div>
        )}
        <Link
          href={ROUTES.LOG_FOOD}
          className="mt-2 inline-flex min-h-8 items-center gap-1.5 rounded-full px-2 text-[9px] font-bold uppercase tracking-[0.16em] text-[#d53696] transition hover:bg-[#fff2fa]"
        >
          <Plus size={12} aria-hidden="true" /> Add Item
        </Link>
      </div>
    </details>
  );
};

const SearchResults = ({
  query,
  logs,
  errorMessage,
  isPending,
  onClear,
}: {
  query: string;
  logs: DisplayFoodLog[] | null;
  errorMessage?: string;
  isPending: boolean;
  onClear: () => void;
}) => (
  <section className="overflow-hidden rounded-[20px] border border-[#f2e4f0] bg-white shadow-[0_3px_10px_rgba(79,47,84,0.05)]">
    <div className="flex items-center justify-between gap-3 border-b border-[#f6eef5] px-4 py-3.5 sm:px-5">
      <div>
        <h2 className="text-sm font-bold text-[#302a3f]">Search results</h2>
        <p className="mt-0.5 text-[11px] text-[#9a8b9b]">
          Matches for “{query}”
        </p>
      </div>
      <button
        type="button"
        onClick={onClear}
        className="text-[10px] font-bold uppercase tracking-wider text-[#c63791] hover:text-[#9e2773]"
      >
        Clear
      </button>
    </div>
    {errorMessage ? (
      <p role="alert" className="px-4 py-6 text-sm text-red-600">
        {errorMessage}
      </p>
    ) : isPending && logs === null ? (
      <p className="px-4 py-6 text-sm text-[#938396]">
        Searching your food history...
      </p>
    ) : logs?.length ? (
      <div className="divide-y divide-[#f6eef5] px-4 sm:px-5">
        {logs.map((log) => (
          <Log
            key={log.id}
            log={{
              id: log.id,
              name: log.name,
              mealType: log.mealType,
              createdAt: log.createdAt,
              formattedDateTime: log.formattedDateTime,
              calories: log.totalCal,
              imageUrl: log.imageUrl,
            }}
          />
        ))}
      </div>
    ) : (
      <p className="px-4 py-6 text-sm text-[#938396]">
        No food logs match this search.
      </p>
    )}
  </section>
);

export const FoodLogToolbar = ({
  selectedDateKey,
  todayKey,
  isPending,
  searchInput,
  onDateChange,
  onSearchInputChange,
  onSearch,
}: FoodLogToolbarProps) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <FoodLogDatePicker
      selectedDateKey={selectedDateKey}
      todayKey={todayKey}
      isPending={isPending}
      onDateChange={onDateChange}
    />
    <form
      onSubmit={onSearch}
      className="flex h-10 w-full max-w-sm items-center gap-2 rounded-full border border-[#f1e3ef] bg-white px-3.5 shadow-sm focus-within:border-[#d989bf]"
      role="search"
    >
      <Search size={16} className="shrink-0 text-[#a88ca4]" />
      <input
        type="search"
        value={searchInput}
        onChange={(event) => onSearchInputChange(event.target.value)}
        placeholder="Search past logs..."
        aria-label="Search past food logs"
        className="min-w-0 flex-1 bg-transparent text-xs text-[#302a3f] outline-none placeholder:text-[#b8aab7]"
      />
      {searchInput && (
        <button
          type="submit"
          disabled={isPending}
          className="rounded-full px-2 text-[10px] font-bold text-[#c63791] disabled:opacity-50"
        >
          Search
        </button>
      )}
    </form>
  </div>
);

const FoodLogMeals = ({
  logs,
  logError,
  isPending,
  submittedSearch,
  searchResults,
  searchError,
  onClearSearch,
}: FoodLogMealsProps) => (
  <div className="min-w-0">
    {submittedSearch ? (
      <SearchResults
        query={submittedSearch}
        logs={searchResults}
        errorMessage={searchError}
        isPending={isPending}
        onClear={onClearSearch}
      />
    ) : logError ? (
      <div
        role="alert"
        className="rounded-2xl border border-red-100 bg-white p-5 text-sm text-red-600"
      >
        {logError}
      </div>
    ) : isPending ? (
      <div className="rounded-2xl border border-[#f2e4f0] bg-white p-6 text-sm text-[#938396]">
        Loading this day’s food logs...
      </div>
    ) : (
      <section aria-label="Meals for selected day" className="space-y-2.5">
        {mealSections.map((meal, index) => (
          <MealSection
            key={meal.key}
            meal={meal}
            logs={logs.filter((log) => log.mealType === meal.key)}
            isFirst={index === 0}
          />
        ))}
      </section>
    )}
  </div>
);

export default FoodLogMeals;
