import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';

import GetFoodLogsAction from '@/lib/actions/GetFoodLogs.action';
import GetUserAction from '@/lib/actions/user.action';
import ROUTES from '@/routes';
import { formatFoodLogDateTime, resolveTimeZone } from '@/lib/utils';
import Log from '../dashboard/components/Log';

export default async function FoodLogsPage() {
  const userResult = await GetUserAction();
  if (!userResult.data?.user) redirect(ROUTES.LOGIN);

  const result = await GetFoodLogsAction();
  const foodLogs = result.data?.foodLogs ?? [];
  const timeZone = resolveTimeZone((await cookies()).get('tz')?.value);

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          href={ROUTES.DASHBOARD}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#56da2b] hover:text-[#89e76a]"
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
        <h1 className="mt-5 text-2xl font-bold text-gray-800">Food History</h1>
        <p className="mt-1 text-sm text-gray-500">
          Your recorded meals, newest first.
        </p>
      </div>

      <section
        className="rounded-3xl bg-white p-6 shadow-sm sm:p-8"
        aria-label="Food history"
      >
        {!result.success ? (
          <p role="alert" className="py-5 text-sm text-red-600">
            {result.message ?? 'Unable to load food history.'}
          </p>
        ) : foodLogs.length === 0 ? (
          <p className="py-5 text-sm text-gray-500">
            No food logs yet. Your meals will appear here after you log them.
          </p>
        ) : (
          <div className="divide-y divide-gray-100">
            {foodLogs.map((foodLog) => (
              <Log
                key={foodLog.id}
                log={{
                  id: foodLog.id,
                  name: foodLog.name,
                  mealType: foodLog.mealType,
                  createdAt: foodLog.createdAt,
                  formattedDateTime: formatFoodLogDateTime(
                    new Date(foodLog.createdAt),
                    timeZone
                  ),
                  calories: foodLog.totalCal,
                  imageUrl: foodLog.imageUrl,
                }}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
