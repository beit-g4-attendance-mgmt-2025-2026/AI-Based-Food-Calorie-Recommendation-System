'use client';

import { Label, Pie, PieChart } from 'recharts';

import { ChartContainer, type ChartConfig } from '@/components/ui/chart';

const currentBMI = 25.4;
const maxBMI = 32;

const chartData = [
  {
    name: 'current_bmi',
    value: Math.min(currentBMI, maxBMI),
    fill: '#56da2b',
  },
  {
    name: 'remaining',
    value: Math.max(maxBMI - currentBMI, 0),
    fill: '#EAF3E9',
  },
];

const chartConfig = {
  value: {
    label: 'BMI',
  },
} satisfies ChartConfig;

export function CountChart() {
  return (
    <div className="grid w-full min-w-0 grid-cols-1 gap-4">
      <h1 className="text-base font-semibold uppercase tracking-wide text-muted-foreground">
        Current BMI
      </h1>

      <ChartContainer
        config={chartConfig}
        className="mx-auto aspect-square w-full max-h-36 max-w-46"
      >
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            innerRadius="75%"
            outerRadius="90%"
            startAngle={90}
            endAngle={-270}
            stroke="none"
            cornerRadius={10}
            paddingAngle={0}
          >
            <Label
              content={({ viewBox }) => {
                if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                  return (
                    <text
                      x={viewBox.cx}
                      y={viewBox.cy}
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      <tspan
                        x={viewBox.cx}
                        y={viewBox.cy}
                        className="fill-foreground text-3xl font-bold"
                      >
                        {currentBMI.toFixed(1)}
                      </tspan>

                      <tspan
                        x={viewBox.cx}
                        y={(viewBox.cy || 0) + 23}
                        className="fill-[#56da2b] text-sm font-semibold uppercase"
                      >
                        Health
                      </tspan>
                    </text>
                  );
                }

                return null;
              }}
            />
          </Pie>
        </PieChart>
      </ChartContainer>
    </div>
  );
}
