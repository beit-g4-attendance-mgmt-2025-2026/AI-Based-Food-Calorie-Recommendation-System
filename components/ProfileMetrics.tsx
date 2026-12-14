'use client';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { ChevronDown } from 'lucide-react';
import { useState, type FormEvent } from 'react';

type Gender = 'male' | 'female';
type MetricKey = 'height' | 'weight' | 'age' | 'gender';
type ProfileMetricsData = {
  age: number | null;
  gender: Gender | null;
  height: number | null;
  weight: number | null;
};

const metricLabels: Record<MetricKey, string> = {
  height: 'Height',
  weight: 'Weight',
  age: 'Age',
  gender: 'Gender',
};

function formatValue(value: ProfileMetricsData[MetricKey]) {
  if (value === null) {
    return 'Not set';
  }

  if (typeof value === 'string') {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  return value;
}

export default function ProfileMetrics({
  initialMetrics,
}: {
  initialMetrics: ProfileMetricsData;
}) {
  const [metrics, setMetrics] = useState(initialMetrics);
  const [draft, setDraft] = useState(initialMetrics);
  const [editing, setEditing] = useState<Set<MetricKey>>(new Set());

  function startEditing(key: MetricKey) {
    setEditing((current) => new Set(current).add(key));
  }

  function updateNumber(key: 'age' | 'height' | 'weight', value: string) {
    setDraft((current) => ({
      ...current,
      [key]: value === '' ? null : Number(value),
    }));
  }

  function cancelEditing() {
    setDraft(metrics);
    setEditing(new Set());
  }

  function saveMetrics(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMetrics(draft);
    setEditing(new Set());
  }

  function renderMetric(key: MetricKey) {
    const label = metricLabels[key];

    return (
      <div key={key} className="min-w-0 space-y-2">
        <p
          id={`profile-${key}-label`}
          className="text-sm font-medium text-muted-foreground"
        >
          {label}
        </p>
        {editing.has(key) ? (
          key === 'gender' ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-between font-normal"
                  aria-label={`Select ${label.toLowerCase()}`}
                  aria-labelledby={`profile-${key}-label`}
                >
                  {formatValue(draft.gender)}
                  <ChevronDown aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuRadioGroup
                  value={draft.gender ?? 'unset'}
                  onValueChange={(value) => {
                    if (
                      value === 'unset' ||
                      value === 'male' ||
                      value === 'female'
                    ) {
                      setDraft((current) => ({
                        ...current,
                        gender: value === 'unset' ? null : value,
                      }));
                    }
                  }}
                >
                  <DropdownMenuRadioItem value="unset">
                    Not set
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="female">
                    Female
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="male">
                    Male
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="relative">
              <Input
                id={`profile-${key}`}
                type="number"
                min={1}
                max={key === 'age' ? 120 : key === 'height' ? 300 : 1000}
                step={key === 'age' ? 1 : 'any'}
                value={draft[key] ?? ''}
                onChange={(event) =>
                  updateNumber(key, event.currentTarget.value)
                }
                aria-labelledby={`profile-${key}-label`}
                className={key === 'age' ? undefined : 'pr-12'}
              />
              {key !== 'age' && (
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground">
                  {key === 'height' ? 'cm' : 'lb'}
                </span>
              )}
            </div>
          )
        ) : (
          <button
            type="button"
            onClick={() => startEditing(key)}
            className="flex min-h-9 w-full items-center rounded-lg border border-transparent px-3 text-left text-sm font-medium transition-colors hover:border-border hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            aria-label={`Edit ${label.toLowerCase()}: ${formatValue(metrics[key])}`}
          >
            <span>{formatValue(metrics[key])}</span>
            {key === 'height' && metrics.height !== null && (
              <span className="ml-1 text-muted-foreground">cm</span>
            )}
            {key === 'weight' && metrics.weight !== null && (
              <span className="ml-1 text-muted-foreground">lb</span>
            )}
          </button>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={saveMetrics} className="w-full">
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
        {(['height', 'weight', 'age', 'gender'] as const).map(renderMetric)}
      </div>

      {editing.size > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button type="submit">Save changes</Button>
          <Button type="button" variant="outline" onClick={cancelEditing}>
            Cancel
          </Button>
        </div>
      )}
    </form>
  );
}
