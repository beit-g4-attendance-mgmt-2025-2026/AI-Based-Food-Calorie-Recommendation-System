import GetFoodAction from '@/lib/actions/GetFood.action';
import GetUserAction from '@/lib/actions/user.action';

import { isProfileComplete } from '@/lib/profile';
import ROUTES from '@/routes';
import { redirect } from 'next/navigation';
import Dashboard from './components/Dashboard';

export default async function DashboardPage() {
  const [{ data }, foodResult] = await Promise.all([
    GetUserAction(),
    GetFoodAction(),
  ]);
  // console.log('user data: ', data?.user);
  // console.log('calorie data:  ', foodResult.data);

  if (!data?.user) {
    redirect(ROUTES.LOGIN);
  }

  if (!isProfileComplete(data.user)) {
    redirect('/onboarding');
  }

  if (!foodResult.data) {
    throw new Error(foodResult.message ?? 'Unable to load food data');
  }

  return (
    <Dashboard
      dailyGoal={data.user.dailyGoal ?? 2000}
      consumed={foodResult.data.consumed}
    />
  );
}
