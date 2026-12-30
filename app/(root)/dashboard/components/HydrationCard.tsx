'use client';

import { DAILY_WATER_TARGET_ML } from '@/lib/utils/calories';
import { Droplet, Plus, RotateCcw } from 'lucide-react';
import { type FormEvent, useState } from 'react';

interface HydrationCardProps {
  waterIntake: number;
  canUndo?: boolean;
  isSaving?: boolean;
  onAddWater: (amountMl: number) => void;
  onUndoWater: () => void;
}

export default function HydrationCard({
  waterIntake,
  canUndo = false,
  isSaving = false,
  onAddWater,
  onUndoWater,
}: HydrationCardProps) {
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customAmount, setCustomAmount] = useState('');
  const [customError, setCustomError] = useState('');

  const target = DAILY_WATER_TARGET_ML;
  const progress = Math.min((waterIntake / target) * 100, 100);
  const bars = [35, 55, 90, 60, 48, 55];

  function handleCustomSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(customAmount);

    if (!Number.isInteger(amount) || amount < 50 || amount > 2000) {
      setCustomError('Enter a whole number between 50 and 2000 ml.');
      return;
    }

    setCustomError('');
    setCustomAmount('');
    setShowCustomInput(false);
    onAddWater(amount);
  }

  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-gray-800">Hydration</h2>

        <Droplet className="text-cyan-500" size={22} />
      </div>

      <div className="mt-7 text-center">
        <p className="text-xl font-semibold text-cyan-600">
          {waterIntake.toLocaleString()} ml
        </p>

        <p className="mt-3 text-sm text-gray-500">
          Target: {target.toLocaleString()} ml
        </p>

        {/* Water Progress */}
        <div className="mt-6 flex h-24 items-end justify-center gap-2">
          {bars.map((height, index) => (
            <div
              key={index}
              className={`w-3 rounded-full ${
                (index + 1) / bars.length <= progress / 100
                  ? 'bg-cyan-500'
                  : 'bg-cyan-100'
              }`}
              style={{ height: `${height}%` }}
            />
          ))}
        </div>

        <div className="mt-5 h-2 overflow-hidden rounded-full bg-cyan-50">
          <div
            className="h-full rounded-full bg-cyan-500 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>

        <button
          type="button"
          disabled={isSaving}
          aria-label="Add 250ml of water"
          onClick={() => onAddWater(250)}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-cyan-600 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:opacity-50 cursor-pointer"
        >
          <Plus size={17} aria-hidden="true" />
          250ml
        </button>

        <div className="mt-2.5 flex gap-2">
          <button
            type="button"
            disabled={isSaving}
            onClick={() => {
              setShowCustomInput((open) => !open);
              setCustomError('');
            }}
            className="flex-1 rounded-full border border-cyan-200 px-3 py-2 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-50 disabled:opacity-50 cursor-pointer"
          >
            Custom
          </button>
          <button
            type="button"
            disabled={isSaving || !canUndo}
            aria-label="Undo last water entry"
            onClick={onUndoWater}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <RotateCcw size={14} aria-hidden="true" />
            Undo
          </button>
        </div>

        {showCustomInput && (
          <form onSubmit={handleCustomSubmit} className="mt-3 space-y-1.5">
            <div className="flex gap-2">
              <input
                type="number"
                min={50}
                max={2000}
                step={10}
                inputMode="numeric"
                aria-label="Custom water amount in milliliters"
                placeholder="ml (50–2000)"
                value={customAmount}
                onChange={(event) => {
                  setCustomAmount(event.target.value);
                  if (customError) setCustomError('');
                }}
                className="min-w-0 flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-cyan-500"
              />
              <button
                type="submit"
                disabled={isSaving}
                className="rounded-lg bg-cyan-600 px-4 text-sm font-medium text-white transition hover:bg-cyan-700 disabled:opacity-50 cursor-pointer"
              >
                Add
              </button>
            </div>
            {customError && (
              <p role="alert" className="text-left text-xs text-destructive">
                {customError}
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
