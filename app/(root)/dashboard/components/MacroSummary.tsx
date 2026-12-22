const macros = [
  {
    name: 'Protein',
    consumed: 120,
    goal: 150,
    color: 'bg-pink-500',
  },
  {
    name: 'Carbs',
    consumed: 145,
    goal: 220,
    color: 'bg-purple-500',
  },
  {
    name: 'Fats',
    consumed: 48,
    goal: 70,
    color: 'bg-cyan-500',
  },
];

export default function MacroSummary() {
  return (
    <div className="flex h-full flex-col justify-center gap-7">
      <h2 className="font-semibold text-gray-800">Macros</h2>

      {macros.map((macro) => {
        const progress = (macro.consumed / macro.goal) * 100;

        return (
          <div key={macro.name}>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-gray-500">{macro.name}</span>

              <span className="text-sm font-semibold text-gray-800">
                {macro.consumed}g / {macro.goal}g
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
