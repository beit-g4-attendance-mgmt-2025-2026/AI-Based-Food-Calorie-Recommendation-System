import OAuthBtn from '@/components/OAuthButton';
import UserProfile from '@/components/UserProfile';
import GetUserAction from '@/lib/actions/user.action';
import { isProfileComplete } from '@/lib/profile';
import Link from 'next/link';
import { redirect } from 'next/navigation';

export default async function Home() {
  const { data } = await GetUserAction();

  if (data?.user && !isProfileComplete(data.user)) {
    redirect('/onboarding');
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6">
      <section className="flex w-full max-w-3xl flex-col gap-8 rounded-2xl border bg-background p-6 shadow-sm sm:p-10">
        <div className="max-w-2xl space-y-3">
          <p className="text-sm font-medium uppercase tracking-wide text-cyan-600">
            Nutrition companion
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            AI Based Food and Calories Recommendation System
          </h1>
          <p className="text-muted-foreground">
            Track meals, understand your daily nutrition, and build healthier
            habits.
          </p>
        </div>

        <UserProfile user={data?.user} />

        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center">
          {data?.user ? (
            <Link
              href="/dashboard"
              className="inline-flex h-9 w-full items-center justify-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80 sm:w-auto"
            >
              Open dashboard
            </Link>
          ) : (
            <OAuthBtn />
          )}
        </div>
      </section>
    </main>
  );
}
