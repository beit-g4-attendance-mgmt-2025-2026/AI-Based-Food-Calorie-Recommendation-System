import SignOutButton from '@/components/SignOutButton';
import GetUserAction from '@/lib/actions/user.action';

import { isProfileComplete } from '@/lib/profile';
import ROUTES from '@/routes';
import Link from 'next/link';
import { redirect } from 'next/navigation';

export default async function DashboardPage() {
  const { data } = await GetUserAction();

  if (!data?.user) {
    redirect(ROUTES.LOGIN);
  }

  if (!isProfileComplete(data.user)) {
    redirect('/onboarding');
  }

  const activityLevel = data?.user.activityLevel ?? 'unknown';

  return (
    <main className="min-h-screen max-w-full mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-wide text-cyan-600">
              Dashboard
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Welcome back{data?.user.name ? `, ${data?.user.name}` : ''}
            </h1>
          </div>
          <Link
            href="/"
            className="text-sm font-medium text-cyan-700 hover:underline"
          >
            Back to home
          </Link>
          <SignOutButton />
        </header>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <article className="rounded-xl border bg-card p-5 shadow-sm">
            <p className="text-sm text-muted-foreground">Daily calorie goal</p>
            <p className="mt-2 text-3xl font-semibold">
              {data?.user.dailyGoal ?? '—'}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">Calories</p>
          </article>
          <article className="rounded-xl border bg-card p-5 shadow-sm">
            <p className="text-sm text-muted-foreground">Meals logged</p>
            <p className="mt-2 text-3xl font-semibold">0</p>
            <p className="mt-1 text-sm text-muted-foreground">Today</p>
          </article>
          <article className="rounded-xl border bg-card p-5 shadow-sm">
            <p className="text-sm text-muted-foreground">Water intake</p>
            <p className="mt-2 text-3xl font-semibold">0</p>
            <p className="mt-1 text-sm text-muted-foreground">ml today</p>
          </article>
          <article className="rounded-xl border bg-card p-5 shadow-sm">
            <p className="text-sm text-muted-foreground">Activity level</p>
            <p className="mt-2 wrap-break-word text-xl font-semibold capitalize">
              {activityLevel.replaceAll('_', ' ')}
            </p>
          </article>
        </section>

        <section className="rounded-xl border bg-card p-6 shadow-sm">
          <h2 className="text-xl font-semibold">
            Your nutrition dashboard is ready
          </h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Meal logging, water tracking, and personalized recommendations will
            appear here as those features are implemented.
          </p>
        </section>
      </div>
    </main>
  );
}
