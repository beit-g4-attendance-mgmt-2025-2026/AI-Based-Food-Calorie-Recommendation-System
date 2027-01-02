'use client';

import {
  ArrowLeft,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cookie,
  Droplet,
  Plus,
  Search,
  Soup,
  Sun,
  Sunrise,
} from 'lucide-react';
import Link from 'next/link';
import { type FormEvent, useState, useTransition } from 'react';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import GetFoodLogsAction, {
  type FoodLogRecord,
} from '@/lib/actions/GetFoodLogs.action';
import { GetWaterAction } from '@/lib/actions/WaterLog.action';
import { formatFoodLogDateTime } from '@/lib/utils';
import {
  calculateMacroGoals,
  DAILY_WATER_TARGET_ML,
} from '@/lib/utils/calories';
import ROUTES from '@/routes';
import Log from '../dashboard/components/Log';

type DisplayFoodLog = FoodLogRecord & { formattedDateTime: string };

type FoodLogsDashboardProps = {
  todayKey: string;
  initialLogs: DisplayFoodLog[];
  initialLogError?: string;
  initialWaterMl: number;
  initialWaterError?: string;
  dailyGoal: number;
  timeZone: string;
};

const mealSections = [
  { key: 'breakfast', label: 'Breakfast', Icon: Sunrise, color: 'pink' },
  { key: 'lunch', label: 'Lunch', Icon: Sun, color: 'violet' },
  { key: 'dinner', label: 'Dinner', Icon: Soup, color: 'sky' },
  { key: 'snack', label: 'Snacks', Icon: Cookie, color: 'rose' },
] as const;

function addCalendarDays(dateKey: string, amount: number) {
  const date = new Date(`${dateKey}T12:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

function formatDayHeading(dateKey: string) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(`${dateKey}T12:00:00.000Z`));
}

function withFormattedDate(logs: FoodLogRecord[], timeZone: string) {
  return logs.map((log) => ({
    ...log,
    formattedDateTime: formatFoodLogDateTime(new Date(log.createdAt), timeZone),
  }));
}

function getNutrition(logs: FoodLogRecord[]) {
  return logs.reduce(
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
}

export default function FoodLogsDashboard({
  todayKey,
  initialLogs,
  initialLogError,
  initialWaterMl,
  initialWaterError,
  dailyGoal,
  timeZone,
}: FoodLogsDashboardProps) {
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const [logs, setLogs] = useState(initialLogs);
  const [waterMl, setWaterMl] = useState(initialWaterMl);
  const [logError, setLogError] = useState(initialLogError);
  const [waterError, setWaterError] = useState(initialWaterError);
  const [searchInput, setSearchInput] = useState('');
  const [submittedSearch, setSubmittedSearch] = useState('');
  const [searchResults, setSearchResults] = useState<DisplayFoodLog[] | null>(
    null
  );
  const [searchError, setSearchError] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(
    () => new Date(`${todayKey}T12:00:00.000Z`)
  );

  const nutrition = getNutrition(logs);
  const calorieProgress = Math.min(
    (nutrition.calories / Math.max(dailyGoal, 1)) * 100,
    100
  );
  const macroGoals = calculateMacroGoals(dailyGoal);
  const waterProgress = Math.min((waterMl / DAILY_WATER_TARGET_ML) * 100, 100);

  function loadDate(dateKey: string) {
    if (dateKey > todayKey || isPending) return;
    setLogError(undefined);
    setWaterError(undefined);

    startTransition(async () => {
      const [logsResult, waterResult] = await Promise.all([
        GetFoodLogsAction(undefined, dateKey),
        GetWaterAction(dateKey),
      ]);

      if (!logsResult.success || !logsResult.data) {
        setLogError(logsResult.message ?? 'Unable to load food logs.');
        return;
      }

      setSelectedDateKey(dateKey);
      setLogs(withFormattedDate(logsResult.data.foodLogs, timeZone));
      setLogError(undefined);
      setWaterMl(waterResult.data?.totalMl ?? 0);
      setWaterError(
        waterResult.success
          ? undefined
          : (waterResult.message ?? 'Unable to load water intake.')
      );
      setSubmittedSearch('');
      setSearchResults(null);
      setSearchError(undefined);
      setSearchInput('');
    });
  }

  function handleCalendarOpenChange(open: boolean) {
    setIsCalendarOpen(open);
    if (open) {
      setCalendarMonth(new Date(`${selectedDateKey}T12:00:00.000Z`));
    }
  }

  function handleCalendarSelect(date: Date) {
    const dateKey = date.toISOString().slice(0, 10);
    if (dateKey > todayKey) return;

    setIsCalendarOpen(false);
    loadDate(dateKey);
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = searchInput.trim();
    if (!query) {
      setSubmittedSearch('');
      setSearchResults(null);
      setSearchError(undefined);
      return;
    }

    setSubmittedSearch(query);
    setSearchResults(null);
    setSearchError(undefined);
    startTransition(async () => {
      const result = await GetFoodLogsAction(undefined, undefined, query);
      if (!result.success || !result.data) {
        setSearchError(result.message ?? 'Unable to search food logs.');
        setSearchResults(null);
        setSubmittedSearch(query);
        return;
      }

      setSubmittedSearch(query);
      setSearchResults(withFormattedDate(result.data.foodLogs, timeZone));
      setSearchError(undefined);
    });
  }

  return (
    <main className="min-h-screen bg-[#fff8fd] px-3 py-5 sm:px-5 lg:px-8">
      <div className="mx-auto max-w-360">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h1 className="mt-1 text-xl font-bold tracking-tight text-[#27233d] sm:text-2xl">
            Food Log
          </h1>

          <Link
            href={ROUTES.DASHBOARD}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#f2d9ec] bg-white px-4 text-xs font-semibold text-[#6f6480] shadow-sm transition hover:border-[#e3a9d0] hover:text-[#c12c8a]"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            Dashboard
          </Link>
        </header>

        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(230px,300px)] xl:gap-5">
          <div className="min-w-0 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="inline-flex w-fit items-center rounded-full border border-[#f2ddec] bg-white p-1 shadow-sm">
                <button
                  type="button"
                  aria-label="Previous day"
                  disabled={isPending}
                  onClick={() => loadDate(addCalendarDays(selectedDateKey, -1))}
                  className="grid size-8 place-items-center rounded-full text-[#9c4a8a] transition hover:bg-[#fff1fa] disabled:opacity-50"
                >
                  <ChevronLeft size={17} />
                </button>
                <Popover
                  open={isCalendarOpen}
                  onOpenChange={handleCalendarOpenChange}
                >
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={isPending}
                      aria-label={`Choose date, currently ${formatDayHeading(selectedDateKey)}`}
                      className="relative h-auto min-w-36 flex-col gap-0 rounded-full px-2 py-1 hover:bg-[#fff7fc]"
                    >
                      <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#d43b9b]">
                        {selectedDateKey === todayKey
                          ? 'Today'
                          : 'Selected day'}
                      </span>
                      <span className="text-xs font-bold text-[#29243c] sm:text-sm">
                        {formatDayHeading(selectedDateKey)}
                      </span>
                      <CalendarDays
                        size={12}
                        aria-hidden="true"
                        className="absolute right-2 text-[#a77a9d]"
                      />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent
                    align="center"
                    className="w-[min(19rem,calc(100vw-2rem))] p-3"
                  >
                    <Calendar
                      month={calendarMonth}
                      selected={new Date(`${selectedDateKey}T12:00:00.000Z`)}
                      disabled={(date) =>
                        date.toISOString().slice(0, 10) > todayKey
                      }
                      onMonthChange={setCalendarMonth}
                      onSelect={handleCalendarSelect}
                    />
                  </PopoverContent>
                </Popover>
                <button
                  type="button"
                  aria-label="Next day"
                  disabled={isPending || selectedDateKey >= todayKey}
                  onClick={() => loadDate(addCalendarDays(selectedDateKey, 1))}
                  className="grid size-8 place-items-center rounded-full text-[#9c4a8a] transition hover:bg-[#fff1fa] disabled:opacity-30"
                >
                  <ChevronRight size={17} />
                </button>
              </div>

              <form
                onSubmit={handleSearch}
                className="flex h-10 w-full max-w-sm items-center gap-2 rounded-full border border-[#f1e3ef] bg-white px-3.5 shadow-sm focus-within:border-[#d989bf]"
                role="search"
              >
                <Search size={16} className="shrink-0 text-[#a88ca4]" />
                <input
                  type="search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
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
                goal={macroGoals.protein}
                color="pink"
              />
              <MacroCard
                label="Carbs"
                value={nutrition.carbs}
                goal={macroGoals.carbs}
                color="blue"
              />
              <MacroCard
                label="Fats"
                value={nutrition.fats}
                goal={macroGoals.fats}
                color="purple"
              />
            </section>

            {submittedSearch ? (
              <section className="overflow-hidden rounded-[20px] border border-[#f2e4f0] bg-white shadow-[0_3px_10px_rgba(79,47,84,0.05)]">
                <div className="flex items-center justify-between gap-3 border-b border-[#f6eef5] px-4 py-3.5 sm:px-5">
                  <div>
                    <h2 className="text-sm font-bold text-[#302a3f]">
                      Search results
                    </h2>
                    <p className="mt-0.5 text-[11px] text-[#9a8b9b]">
                      Matches for “{submittedSearch}”
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedSearch('');
                      setSearchResults(null);
                      setSearchError(undefined);
                      setSearchInput('');
                    }}
                    className="text-[10px] font-bold uppercase tracking-wider text-[#c63791] hover:text-[#9e2773]"
                  >
                    Clear
                  </button>
                </div>
                {searchError ? (
                  <p role="alert" className="px-4 py-6 text-sm text-red-600">
                    {searchError}
                  </p>
                ) : isPending && searchResults === null ? (
                  <p className="px-4 py-6 text-sm text-[#938396]">
                    Searching your food history...
                  </p>
                ) : searchResults?.length ? (
                  <div className="divide-y divide-[#f6eef5] px-4 sm:px-5">
                    {searchResults.map((log) => (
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
            ) : (
              <section
                aria-label="Meals for selected day"
                aria-busy={isPending}
                className="space-y-2.5"
              >
                {logError ? (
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
                  mealSections.map((meal) => {
                    const mealLogs = logs.filter(
                      (log) => log.mealType === meal.key
                    );
                    const mealNutrition = getNutrition(mealLogs);
                    const Icon = meal.Icon;

                    return (
                      <details
                        key={meal.key}
                        // open={index === 0 && mealLogs.length > 0}
                        className="group overflow-hidden rounded-[19px] border border-[#f2e5f0] bg-white shadow-[0_2px_7px_rgba(79,47,84,0.04)]"
                      >
                        <summary className="flex min-h-17 cursor-pointer list-none items-center gap-3 px-3.5 py-3 marker:hidden sm:px-4 [&::-webkit-details-marker]:hidden">
                          <span
                            className={`grid size-9 shrink-0 place-items-center rounded-full ${meal.color === 'pink' ? 'bg-[#fce1f1] text-[#dc3e9b]' : meal.color === 'violet' ? 'bg-[#eee3ff] text-[#8c55c4]' : meal.color === 'sky' ? 'bg-[#d9f2fc] text-[#25a6d1]' : 'bg-[#fff0f7] text-[#d84e9c]'}`}
                          >
                            <Icon size={17} aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <h2 className="text-[13px] font-bold text-[#30283f]">
                              {meal.label}
                            </h2>
                            <p className="mt-0.5 text-[10px] text-[#9a8b9b]">
                              {mealLogs.length === 0
                                ? 'No items logged yet'
                                : `${mealLogs.length} ${mealLogs.length === 1 ? 'item' : 'items'} · ${mealNutrition.calories.toLocaleString('en-US')} kcal`}
                            </p>
                          </div>
                          {mealLogs.length > 0 && (
                            <div className="flex flex-wrap justify-end gap-1">
                              <MacroPill
                                label="P"
                                value={mealNutrition.protein}
                                tone="pink"
                              />
                              <MacroPill
                                label="C"
                                value={mealNutrition.carbs}
                                tone="blue"
                              />
                              <MacroPill
                                label="F"
                                value={mealNutrition.fats}
                                tone="purple"
                              />
                            </div>
                          )}
                          <ChevronDown
                            size={15}
                            className="shrink-0 text-[#8d7c8f] transition-transform group-open:rotate-180"
                            aria-hidden="true"
                          />
                        </summary>
                        <div className="border-t border-[#f7f0f6] px-3.5 pb-3.5 sm:px-4">
                          {mealLogs.length === 0 ? (
                            <p className="py-4 text-xs text-[#9a8b9b]">
                              Nothing recorded for this meal.
                            </p>
                          ) : (
                            <div className="divide-y divide-[#f7f1f6]">
                              {mealLogs.map((log) => (
                                <Log
                                  key={log.id}
                                  showMealType={false}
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
                  })
                )}
              </section>
            )}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-5">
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
              {waterError ? (
                <p role="alert" className="mt-5 text-xs text-red-600">
                  {waterError}
                </p>
              ) : (
                <>
                  <div className="mt-5 flex justify-center gap-2">
                    {Array.from({ length: 5 }, (_, index) => (
                      <span
                        key={index}
                        className={`grid size-9 place-items-center rounded-full border ${waterProgress >= ((index + 1) / 5) * 100 ? 'border-[#a276d1] bg-[#f5effb] text-[#8854b7]' : 'border-[#eee7f2] bg-white text-[#d9cddd]'}`}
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
                        style={{ width: `${waterProgress}%` }}
                      />
                    </div>
                    <p className="mt-2 text-[9px] font-medium text-[#a292a6]">
                      {Math.round(waterProgress)}% of daily target
                    </p>
                  </div>
                </>
              )}
            </section>

            <Link
              href={ROUTES.LOG_FOOD}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#d83b9a] px-4 text-xs font-bold text-white shadow-[0_4px_12px_rgba(216,59,154,0.22)] transition hover:bg-[#c42f89]"
            >
              <Plus size={15} aria-hidden="true" /> Log Food
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}

function MacroCard({
  label,
  value,
  goal,
  color,
}: {
  label: string;
  value: number;
  goal: number;
  color: 'pink' | 'blue' | 'purple';
}) {
  const styles = {
    pink: 'border-[#f8d5e9] bg-[#fff7fb] text-[#df3f9d] bg-[#f8dcec]',
    blue: 'border-[#d7eef6] bg-[#f3fbfe] text-[#139dc4] bg-[#dceff5]',
    purple: 'border-[#e8ddf2] bg-[#faf7fc] text-[#8e5db5] bg-[#e9e1f0]',
  }[color].split(' ');

  return (
    <div
      className={`min-w-0 rounded-[17px] border px-3 py-3 ${styles[0]} ${styles[1]} sm:px-3.5 sm:py-3.5`}
    >
      <p
        className={`text-[8px] font-extrabold uppercase tracking-[0.17em] ${styles[2]}`}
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
      <div className={`mt-2 h-1.5 overflow-hidden rounded-full ${styles[3]}`}>
        <div
          className={`h-full rounded-full ${color === 'pink' ? 'bg-[#df3f9d]' : color === 'blue' ? 'bg-[#169fc4]' : 'bg-[#8e5db5]'}`}
          style={{
            width: `${Math.min((value / Math.max(goal, 1)) * 100, 100)}%`,
          }}
        />
      </div>
    </div>
  );
}

function MacroPill({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: 'pink' | 'blue' | 'purple';
}) {
  const toneClass = {
    pink: 'bg-[#fff0f8] text-[#cb398d]',
    blue: 'bg-[#edf9fd] text-[#168eaf]',
    purple: 'bg-[#f5effa] text-[#8052a5]',
  }[tone];

  return (
    <span
      className={`rounded-full px-2 py-1 text-[9px] font-bold ${toneClass}`}
    >
      {Math.round(value)} {label} g
    </span>
  );
}
