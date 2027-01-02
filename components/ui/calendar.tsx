'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

import { Button } from '@/components/ui/button';

type CalendarProps = {
  month: Date;
  selected?: Date;
  disabled?: (date: Date) => boolean;
  onMonthChange: (month: Date) => void;
  onSelect: (date: Date) => void;
};

const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const dateKey = (date: Date) => date.toISOString().slice(0, 10);

const getMonthLabel = (month: Date) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(month);

const getCalendarDays = (month: Date) => {
  const year = month.getUTCFullYear();
  const monthIndex = month.getUTCMonth();
  const firstWeekday = new Date(Date.UTC(year, monthIndex, 1, 12)).getUTCDay();
  const daysInMonth = new Date(
    Date.UTC(year, monthIndex + 1, 0, 12)
  ).getUTCDate();

  return Array.from({ length: 42 }, (_, index) => {
    const day = index - firstWeekday + 1;
    return day < 1 || day > daysInMonth
      ? null
      : new Date(Date.UTC(year, monthIndex, day, 12));
  });
};

const changeMonth = (month: Date, amount: number) =>
  new Date(
    Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + amount, 1, 12)
  );

const Calendar = ({
  month,
  selected,
  disabled,
  onMonthChange,
  onSelect,
}: CalendarProps) => {
  const selectedKey = selected ? dateKey(selected) : undefined;
  const days = getCalendarDays(month);

  return (
    <div className="w-full select-none" aria-label="Choose a date">
      <div className="mb-2 flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Previous month"
          onClick={() => onMonthChange(changeMonth(month, -1))}
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        <p className="text-sm font-semibold text-foreground">
          {getMonthLabel(month)}
        </p>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Next month"
          onClick={() => onMonthChange(changeMonth(month, 1))}
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1" role="grid">
        {weekdays.map((weekday) => (
          <span
            key={weekday}
            role="columnheader"
            className="grid h-8 place-items-center text-[10px] font-semibold text-muted-foreground"
          >
            {weekday}
          </span>
        ))}
        {days.map((date, index) => {
          if (!date) {
            return <span key={`empty-${index}`} aria-hidden="true" />;
          }

          const key = dateKey(date);
          const isDisabled = disabled?.(date) ?? false;
          const isSelected = selectedKey === key;

          return (
            <Button
              key={key}
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={isDisabled}
              aria-label={new Intl.DateTimeFormat('en-US', {
                dateStyle: 'full',
                timeZone: 'UTC',
              }).format(date)}
              aria-pressed={isSelected}
              onClick={() => onSelect(date)}
              className={`mx-auto rounded-full text-xs aria-disabled:opacity-30 ${isSelected ? 'bg-[#d83b9a] text-white hover:bg-[#c42f89] hover:text-white' : ''}`}
            >
              {date.getUTCDate()}
            </Button>
          );
        })}
      </div>
    </div>
  );
};

export { Calendar };
export type { CalendarProps };
