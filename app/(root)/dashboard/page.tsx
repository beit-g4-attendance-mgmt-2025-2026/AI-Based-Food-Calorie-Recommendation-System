import GetUserAction from '@/lib/actions/user.action';

import { isProfileComplete } from '@/lib/profile';
import ROUTES from '@/routes';
import { redirect } from 'next/navigation';
import Dashboard from './components/Dashboard';

export default async function DashboardPage() {
  const { data } = await GetUserAction();

  if (!data?.user) {
    redirect(ROUTES.LOGIN);
  }

  if (!isProfileComplete(data.user)) {
    redirect('/onboarding');
  }

  return <Dashboard />;
}
