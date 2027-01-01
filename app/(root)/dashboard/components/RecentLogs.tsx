import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { FoodLogRecord } from '@/lib/actions/GetFoodLogs.action';
import Log from './Log';

type RecentLogsProps = {
  logs: Array<FoodLogRecord & { formattedDateTime: string }>;
  errorMessage?: string;
};

export default function RecentLogs({ logs, errorMessage }: RecentLogsProps) {
  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm sm:p-8 mt-10">
      {/* Header */}
      <div className="mb-7 flex items-center justify-between">
        <h2 className="text-base font-semibold text-gray-800">Recent Logs</h2>

        <Link
          href="/food-logs"
          className="flex items-center gap-1 text-sm font-semibold text-[#56da2b] transition hover:text-[#89e76a]"
        >
          View All History
          <ArrowRight size={16} />
        </Link>
      </div>

      {/* Food Logs */}
      <div className="divide-y divide-gray-100">
        {errorMessage ? (
          <p className="py-5 text-sm text-red-600">{errorMessage}</p>
        ) : logs.length === 0 ? (
          <p className="py-5 text-sm text-gray-500">No food logs yet.</p>
        ) : (
          logs.map((log) => (
            <Log
              key={log.id}
              log={{
                id: log.id,
                name: log.name,
                mealType: log.mealType,
                createdAt: log.createdAt,
                formattedDateTime: log.formattedDateTime,
                calories: log.totalCal,
                imageUrl: log.imageUrl,
              }}
            />
          ))
        )}
      </div>
    </section>
  );
}
