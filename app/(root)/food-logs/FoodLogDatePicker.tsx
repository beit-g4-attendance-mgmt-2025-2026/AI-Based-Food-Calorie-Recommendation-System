'use client';

import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

import type { FoodLogDatePickerProps } from '@/types/food-logs';
import {
  addCalendarDays,
  dateFromKey,
  dateKeyFromDate,
  formatDayHeading,
} from '@/lib/foodLogs';

const FoodLogDatePicker = ({
  selectedDateKey,
  todayKey,
  isPending,
  onDateChange,
}: FoodLogDatePickerProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() =>
    dateFromKey(selectedDateKey)
  );

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open) setCalendarMonth(dateFromKey(selectedDateKey));
  };

  const handleSelectDate = (date: Date) => {
    const dateKey = dateKeyFromDate(date);
    if (dateKey <= todayKey) {
      onDateChange(dateKey);
      setIsOpen(false);
    }
  };

  return (
    <div className="inline-flex w-fit items-center rounded-full border border-[#f2ddec] bg-white p-1 shadow-sm">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Previous day"
        disabled={isPending}
        onClick={() => onDateChange(addCalendarDays(selectedDateKey, -1))}
        className="rounded-full text-[#9c4a8a] hover:bg-[#fff1fa]"
      >
        <ChevronLeft aria-hidden="true" />
      </Button>
      <Popover open={isOpen} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            disabled={isPending}
            aria-label={`Choose date, currently ${formatDayHeading(selectedDateKey)}`}
            className="relative h-auto min-w-36 flex-col gap-0 rounded-full px-2 py-1 hover:bg-[#fff7fc]"
          >
            <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-[#d43b9b]">
              {selectedDateKey === todayKey ? 'Today' : 'Selected day'}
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
            selected={dateFromKey(selectedDateKey)}
            disabled={(date) => dateKeyFromDate(date) > todayKey}
            onMonthChange={setCalendarMonth}
            onSelect={handleSelectDate}
          />
        </PopoverContent>
      </Popover>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Next day"
        disabled={isPending || selectedDateKey >= todayKey}
        onClick={() => onDateChange(addCalendarDays(selectedDateKey, 1))}
        className="rounded-full text-[#9c4a8a] hover:bg-[#fff1fa]"
      >
        <ChevronRight aria-hidden="true" />
      </Button>
    </div>
  );
};

export default FoodLogDatePicker;
