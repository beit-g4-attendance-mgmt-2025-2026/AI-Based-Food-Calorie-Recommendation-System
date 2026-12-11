import GetUserAction from '@/lib/actions/user.action';
import { isProfileComplete } from '@/lib/profile';
import { redirect } from 'next/navigation';

export default async function HomePage() {
  const { data } = await GetUserAction();

  if (!data?.user) {
    redirect('/login');
  }

  if (!isProfileComplete(data.user)) {
    redirect('/onboarding');
  }

  redirect('/dashboard');
}
