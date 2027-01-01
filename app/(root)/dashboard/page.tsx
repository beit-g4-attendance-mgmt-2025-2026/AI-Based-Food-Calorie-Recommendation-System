import GetFoodAction from '@/lib/actions/GetFood.action';
import GetFoodLogsAction from '@/lib/actions/GetFoodLogs.action';
import GetWeeklyNutritionAction from '@/lib/actions/GetWeeklyNutrition.action';
import { GetWaterAction } from '@/lib/actions/WaterLog.action';
import GetUserAction from '@/lib/actions/user.action';
import { cookies } from 'next/headers';

import { isProfileComplete } from '@/lib/profile';
import { formatFoodLogDateTime, resolveTimeZone } from '@/lib/utils';
import ROUTES from '@/routes';
import { redirect } from 'next/navigation';
import Dashboard from './components/Dashboard';

export default async function DashboardPage() {
  const [
    { data },
    foodResult,
    weeklyNutritionResult,
    waterResult,
    recentLogsResult,
  ] = await Promise.all([
    GetUserAction(),
    GetFoodAction(),
    GetWeeklyNutritionAction(),
    GetWaterAction(),
    GetFoodLogsAction(3),
  ]);

  if (!data?.user) {
    redirect(ROUTES.LOGIN);
  }

  if (!isProfileComplete(data.user)) {
    redirect('/onboarding');
  }

  if (!foodResult.data) {
    throw new Error(foodResult.message ?? 'Unable to load food data');
  }

  if (!weeklyNutritionResult.data) {
    throw new Error(
      weeklyNutritionResult.message ?? 'Unable to load weekly nutrition data'
    );
  }

  const timeZone = resolveTimeZone((await cookies()).get('tz')?.value);
  const recentFoodLogs = (recentLogsResult.data?.foodLogs ?? []).map((log) => ({
    ...log,
    formattedDateTime: formatFoodLogDateTime(new Date(log.createdAt), timeZone),
  }));

  return (
    <Dashboard
      dailyGoal={data.user.dailyGoal ?? 2000}
      consumed={foodResult.data.consumed}
      weeklyNutrition={weeklyNutritionResult.data.days}
      weeklyElapsedDays={weeklyNutritionResult.data.elapsedDays}
      yesterdayCalories={weeklyNutritionResult.data.yesterdayCalories}
      initialWaterIntake={waterResult.data?.totalMl ?? 0}
      initialWaterCount={waterResult.data?.entryCount ?? 0}
      recentFoodLogs={recentFoodLogs}
      recentLogsError={
        recentLogsResult.success
          ? undefined
          : (recentLogsResult.message ?? 'Unable to load recent logs.')
      }
    />
  );
}
