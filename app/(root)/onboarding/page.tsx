import SignOutButton from '@/components/SignOutButton';
import { getCurrentUser } from '@/lib/actions/user.action';
import { isProfileComplete } from '@/lib/profile';
import { redirect } from 'next/navigation';

export default async function OnboardingPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/');
  }

  if (isProfileComplete(user)) {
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
            Profile editing will be added next.
          </p>
        </div>

        <div className="grid gap-3 rounded-xl bg-muted p-4 text-sm sm:grid-cols-2">
          <p>Gender: {user?.gender ?? 'Not set'}</p>
          <p>Age: {user?.age ?? 'Not set'}</p>
          <p>Height: {user?.height ?? 'Not set'}</p>
          <p>Weight: {user?.weight ?? 'Not set'}</p>
          <p>Activity level: {user?.activityLevel ?? 'Not set'}</p>
        </div>

        <SignOutButton />
      </section>
    </main>
  );
}
