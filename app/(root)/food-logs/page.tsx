import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';

import GetFoodLogsAction from '@/lib/actions/GetFoodLogs.action';
import GetUserAction from '@/lib/actions/user.action';
import { GetWaterAction } from '@/lib/actions/WaterLog.action';
import {
  formatFoodLogDateTime,
  getZonedDateRanges,
  resolveTimeZone,
} from '@/lib/utils';
import FoodLogsDashboard from './FoodLogsDashboard';
import ROUTES from '@/routes';

export default async function FoodLogsPage() {
  const userResult = await GetUserAction();
  if (!userResult.data?.user) redirect(ROUTES.LOGIN);

  const timeZone = resolveTimeZone((await cookies()).get('tz')?.value);
  const todayKey = getZonedDateRanges(new Date(), timeZone).todayKey;
  const [logsResult, waterResult] = await Promise.all([
    GetFoodLogsAction(undefined, todayKey),
    GetWaterAction(todayKey),
  ]);
  const initialFoodLogs = (logsResult.data?.foodLogs ?? []).map((foodLog) => ({
    ...foodLog,
    formattedDateTime: formatFoodLogDateTime(
      new Date(foodLog.createdAt),
      timeZone
    ),
  }));

  return (
    <FoodLogsDashboard
      todayKey={todayKey}
      initialLogs={initialFoodLogs}
      initialLogError={
        logsResult.success
          ? undefined
          : (logsResult.message ?? 'Unable to load food logs.')
      }
      initialWaterMl={waterResult.data?.totalMl ?? 0}
      initialWaterError={
        waterResult.success
          ? undefined
          : (waterResult.message ?? 'Unable to load water intake.')
      }
      dailyGoal={userResult.data.user.dailyGoal ?? 2000}
      timeZone={timeZone}
    />
  );
}
