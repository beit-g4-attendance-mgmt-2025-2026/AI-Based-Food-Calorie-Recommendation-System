'use client';

import { cn } from '@/lib/utils';
import { Progress as ProgressPrimitive } from 'radix-ui';
import * as React from 'react';

type CustomProgressProps = Omit<
  React.ComponentProps<typeof ProgressPrimitive.Root>,
  'value' | 'max'
> & {
  currentValue: number;
  targetValue: number;
};

function Progress({
  className,
  // value,
  currentValue,
  targetValue,
  ...props
}: CustomProgressProps) {
  const percentage =
    targetValue > 0 ? Math.min((currentValue / targetValue) * 100, 100) : 0;

  return (
    <ProgressPrimitive.Root
      value={percentage}
      max={100}
      data-slot="progress"
      className={cn(
        'relative flex h-2 w-full items-center overflow-x-hidden rounded-full bg-muted',
        className
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className="size-full flex-1 bg-[#56da2b] transition-all"
        style={{
          transform: `translateX(-${100 - percentage}%)`,
        }}
      />
    </ProgressPrimitive.Root>
  );
}

export { Progress };
