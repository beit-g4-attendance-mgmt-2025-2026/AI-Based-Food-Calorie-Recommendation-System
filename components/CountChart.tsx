'use client';

import { Label, Pie, PieChart } from 'recharts';

import { ChartContainer, type ChartConfig } from '@/components/ui/chart';

// const currentBMI = 25.4;
// const maxBMI = 32;

// const chartData = [
//   {
//     name: 'current_bmi',
//     value: Math.min(currentBMI, maxBMI),
//     fill: '#56da2b',
//   },
//   {
//     name: 'remaining',
//     value: Math.max(maxBMI - currentBMI, 0),
//     fill: '#EAF3E9',
//   },
// ];

const chartConfig = {
  value: {
    label: 'BMI',
  },
} satisfies ChartConfig;

function calculateChartMaxBMI(bmi: number): number {
  return Math.max(25, Math.ceil(bmi / 5) * 5);
}

function getBMICategory(bmi: number): string {
  if (bmi < 18.5) return 'UNDERWEIGHT';
  if (bmi < 25) return 'HEALTHY';
  if (bmi < 30) return 'OVERWEIGHT';
  if (bmi < 35) return 'OBESITY I';
  if (bmi < 40) return 'OBESITY II';
  return 'OBESITY III';
}

export function CountChart({ bmi }: { bmi: number | null }) {
  if (bmi === null) {
    return (
      <div className="grid w-full min-w-0 gap-4">
        <h1 className="text-base font-semibold uppercase tracking-wide text-muted-foreground">
          Current BMI
        </h1>

        <div className="flex aspect-square max-h-36 items-center justify-center text-sm text-muted-foreground">
          No BMI data available
        </div>
      </div>
    );
  }
  const maxBMI = calculateChartMaxBMI(bmi);

  const chartData = [
    {
      name: 'current_bmi',
      value: Math.min(bmi, maxBMI),
      fill: '#56da2b',
    },
    {
      name: 'remaining',
      value: Math.max(maxBMI - bmi, 0),
      fill: '#EAF3E9',
    },
  ];

  const bmiCategory = getBMICategory(bmi);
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
                        {bmi.toFixed(1)}
                      </tspan>

                      <tspan
                        x={viewBox.cx}
                        y={(viewBox.cy || 0) + 23}
                        className="fill-[#56da2b] text-sm font-semibold uppercase"
                      >
                        {bmiCategory}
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
