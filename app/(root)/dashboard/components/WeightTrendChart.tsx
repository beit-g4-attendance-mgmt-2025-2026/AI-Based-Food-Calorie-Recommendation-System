'use client';

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';

import { TrendingDown } from 'lucide-react';

const weightData = [
  { day: '1', weight: 80 },
  { day: '5', weight: 80.5 },
  { day: '9', weight: 81 },
  { day: '13', weight: 79 },
  { day: '17', weight: 78 },
  { day: '21', weight: 77.5 },
  { day: '25', weight: 77 },
  { day: '27', weight: 76.8 },
  { day: '29', weight: 76.4 },
];

export default function WeightTrendChart() {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-gray-800">Weight Trend</h2>

          <p className="mt-1 text-xs text-gray-400">Last 30 Days</p>
        </div>

        <TrendingDown size={20} className="text-pink-500" />
      </div>

      <div className="mt-8 h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={weightData}
            margin={{ top: 5, right: 0, left: 0, bottom: 0 }}
          >
            <XAxis dataKey="day" hide />

            <Tooltip
              cursor={{ fill: '#fce7f3' }}
              contentStyle={{
                borderRadius: '12px',
                border: 'none',
                boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
              }}
              formatter={(value) => [`${value} kg`, 'Weight']}
              labelFormatter={(label) => `Day ${label}`}
            />

            <Bar
              dataKey="weight"
              fill="#e75aaf"
              radius={[10, 10, 10, 10]}
              barSize={20}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-gray-400">
        <span>30 days ago</span>
        <span>Today</span>
      </div>
    </div>
  );
}
