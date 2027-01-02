import Image from 'next/image';

interface LogProps {
  showMealType?: boolean;
  log: {
    id: string;
    name: string;
    mealType: string;
    createdAt: Date;
    formattedDateTime: string;
    calories: number;
    imageUrl: string | null;
  };
}

const Log = ({ log, showMealType = true }: LogProps) => (
  <div className="flex items-center justify-between gap-4 py-5 first:pt-1 last:pb-1">
    <div className="flex min-w-0 items-center gap-4">
      <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-100">
        {log.imageUrl ? (
          <Image
            src={log.imageUrl}
            alt={log.name}
            width={44}
            height={44}
            unoptimized
            className="h-11 w-11 object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="text-xs font-semibold text-gray-400"
          >
            FL
          </span>
        )}
      </div>
      <div className="min-w-0">
        <h3 className="wrap-break-word  text-sm font-semibold text-gray-800">
          {log.name}
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          {showMealType && (
            <>
              <span className="capitalize">{log.mealType}</span>
              <span className="mx-1">·</span>
            </>
          )}
          {log.formattedDateTime}
        </p>
      </div>
    </div>
    <p className="shrink-0 text-sm text-gray-500">
      <span className="font-medium text-[#56da2b]">{log.calories}</span> kcal
    </p>
  </div>
);

export default Log;
