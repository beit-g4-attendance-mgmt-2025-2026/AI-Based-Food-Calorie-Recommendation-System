import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function getZonedParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);

  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour'),
    minute: get('minute'),
    second: get('second'),
  };
}

function partsToUtcMs(parts: ReturnType<typeof getZonedParts>): number {
  return Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second
  );
}

function getZonedMidnight(
  year: number,
  month: number,
  day: number,
  timeZone: string
): Date {
  const utcGuess = Date.UTC(year, month - 1, day, 0, 0, 0, 0);
  const candidate =
    utcGuess -
    (partsToUtcMs(getZonedParts(new Date(utcGuess), timeZone)) - utcGuess);
  const second = getZonedParts(new Date(candidate), timeZone);

  // If DST skipped 00:00 (e.g. spring-forward at midnight), candidate is already the first instant of that day.
  if (
    second.year === year &&
    second.month === month &&
    second.day === day &&
    second.hour > 0
  ) {
    return new Date(candidate);
  }

  return new Date(utcGuess - (partsToUtcMs(second) - candidate));
}

/** Validate an IANA time zone name, falling back to UTC. */
export function resolveTimeZone(timeZone?: string | null): string {
  if (!timeZone) return 'UTC';

  try {
    new Intl.DateTimeFormat('en-US', { timeZone });
    return timeZone;
  } catch {
    return 'UTC';
  }
}

/** Format log timestamps in the user's saved time zone with a stable locale. */
export function formatFoodLogDateTime(date: Date, timeZone?: string | null) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: resolveTimeZone(timeZone),
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

/** Format a Date as YYYY-MM-DD in the given IANA time zone, or runtime local time when omitted. */
export function formatDateKey(date: Date, timeZone?: string): string {
  const { year, month, day } = timeZone
    ? getZonedParts(date, resolveTimeZone(timeZone))
    : {
        year: date.getFullYear(),
        month: date.getMonth() + 1,
        day: date.getDate(),
      };

  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** Compute today, tomorrow, and month-start UTC Date boundaries for a given IANA time zone. */
export function getZonedDateRanges(now: Date, timeZone: string) {
  const zone = resolveTimeZone(timeZone);
  const { year, month, day } = getZonedParts(now, zone);

  return {
    todayKey: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    monthKey: `${year}-${String(month).padStart(2, '0')}`,
    startOfToday: getZonedMidnight(year, month, day, zone),
    startOfTomorrow: getZonedMidnight(year, month, day + 1, zone),
    startOfMonth: getZonedMidnight(year, month, 1, zone),
  };
}

/** Compute a selected calendar day's UTC boundaries in the given IANA time zone. */
export function getZonedDateRangesForKey(dateKey: string, timeZone: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
    throw new Error('Date must use YYYY-MM-DD format.');
  }

  const [year, month, day] = dateKey.split('-').map(Number);
  const anchor = new Date(Date.UTC(year, month - 1, day, 12));
  if (formatDateKey(anchor, 'UTC') !== dateKey) {
    throw new Error('Date is invalid.');
  }

  const zone = resolveTimeZone(timeZone);
  const observedKey = formatDateKey(anchor, zone);
  const requestedDay = Date.parse(`${dateKey}T00:00:00.000Z`);
  const observedDay = Date.parse(`${observedKey}T00:00:00.000Z`);
  const dayOffset = (observedDay - requestedDay) / 86_400_000;
  const instantInRequestedDay = new Date(
    anchor.getTime() - dayOffset * 86_400_000
  );

  return getZonedDateRanges(instantInRequestedDay, zone);
}

/** Compute the current Monday–Sunday calendar week and UTC query boundaries for a given IANA time zone. */
export function getZonedCurrentWeek(now: Date, timeZone: string) {
  const zone = resolveTimeZone(timeZone);
  const { year, month, day } = getZonedParts(now, zone);
  const weekdayIndex = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const daysSinceMonday = (weekdayIndex + 6) % 7;
  const mondayDay = day - daysSinceMonday;
  const weekdayFormatter = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    timeZone: zone,
  });

  const days = Array.from({ length: 7 }, (_, index) => {
    const dayStart = getZonedMidnight(year, month, mondayDay + index, zone);

    return {
      date: formatDateKey(dayStart, zone),
      label: weekdayFormatter.format(dayStart),
    };
  });

  const startDate = getZonedMidnight(year, month, mondayDay, zone);
  const yesterdayStart = getZonedMidnight(year, month, day - 1, zone);

  return {
    startDate,
    queryStartDate: daysSinceMonday === 0 ? yesterdayStart : startDate,
    endDate: getZonedMidnight(year, month, day + 1, zone),
    yesterdayKey: formatDateKey(yesterdayStart, zone),
    elapsedDays: daysSinceMonday + 1,
    days,
  };
}
