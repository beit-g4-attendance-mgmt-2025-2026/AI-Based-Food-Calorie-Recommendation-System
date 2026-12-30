import { ProfileForm } from '@/components/ProfileForm';
import SignOutButton from '@/components/SignOutButton';
import GetUserAction from '@/lib/actions/user.action';
import { isProfileComplete } from '@/lib/profile';
import ROUTES from '@/routes';
import { redirect } from 'next/navigation';

export default async function OnboardingPage() {
  const { data } = await GetUserAction();

  if (!data?.user) {
    redirect(ROUTES.LOGIN);
  }

  if (isProfileComplete(data.user)) {
    redirect('/dashboard');
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6">
      <section className="w-full max-w-2xl space-y-6 rounded-2xl border bg-background p-6 shadow-sm sm:p-10">
        <div className="space-y-2">
          <p className="text-sm font-medium uppercase tracking-wide text-cyan-600">
            Welcome
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            Complete your profile
          </h1>
          <p className="text-muted-foreground">
            Add your health details to calculate your daily calorie target.
          </p>
        </div>

        <ProfileForm />

        <SignOutButton />
      </section>
    </main>
  );
}
