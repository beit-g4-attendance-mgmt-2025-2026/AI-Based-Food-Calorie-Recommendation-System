'use client';

import { DAILY_WATER_TARGET_ML } from '@/lib/utils/calories';
import { Droplet, Plus } from 'lucide-react';

interface HydrationCardProps {
  waterIntake: number;
  isSaving?: boolean;
  onAddWater: () => void;
}

export default function HydrationCard({
  waterIntake,
  isSaving = false,
  onAddWater,
}: HydrationCardProps) {
  const target = DAILY_WATER_TARGET_ML;
  const progress = Math.min((waterIntake / target) * 100, 100);

  const bars = [35, 55, 90, 60, 48, 55];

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
          onClick={onAddWater}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-cyan-600 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:opacity-50 cursor-pointer"
        >
          <Plus size={17} />
          250ml
        </button>
      </div>
    </div>
  );
}
