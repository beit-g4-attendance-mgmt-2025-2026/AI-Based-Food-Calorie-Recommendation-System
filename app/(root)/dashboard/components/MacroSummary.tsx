type MacroValues = {
  protein: number;
  carbs: number;
  fats: number;
};

interface MacroSummaryProps {
  consumed: MacroValues;
  goals: MacroValues;
}

export default function MacroSummary({ consumed, goals }: MacroSummaryProps) {
  const macros = [
    {
      name: 'Protein',
      consumed: consumed.protein,
      goal: goals.protein,
      color: 'bg-[#56da2b]',
    },
    {
      name: 'Carbs',
      consumed: consumed.carbs,
      goal: goals.carbs,
      color: 'bg-purple-500',
    },
    {
      name: 'Fats',
      consumed: consumed.fats,
      goal: goals.fats,
      color: 'bg-cyan-500',
    },
  ];

  return (
    <div className="flex h-full flex-col justify-center gap-7">
      <h2 className="font-semibold text-gray-800">Macros</h2>

      {macros.map((macro) => {
        const progress =
          macro.goal > 0
            ? Math.min(Math.max((macro.consumed / macro.goal) * 100, 0), 100)
            : 0;

        return (
          <div key={macro.name}>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-gray-500">{macro.name}</span>

              <span className="text-sm font-semibold text-gray-800">
                {Math.round(macro.consumed)}g / {Math.round(macro.goal)}g
              </span>
            </div>

            <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
              <div
                className={`h-full rounded-full ${macro.color} transition-all`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
