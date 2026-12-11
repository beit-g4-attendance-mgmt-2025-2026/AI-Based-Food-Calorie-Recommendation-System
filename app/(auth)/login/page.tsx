import OAuthBtn from '@/components/OAuthButton';

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6">
      <section className="w-full max-w-md space-y-6 rounded-2xl border bg-background p-6 shadow-sm sm:p-8">
        <div className="space-y-2">
          <p className="text-sm font-medium uppercase tracking-wide text-cyan-600">
            Welcome to VitalityTrack
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            Sign in to your account
          </h1>
          <p className="text-muted-foreground">
            Continue with Google to track your meals and nutrition.
          </p>
        </div>

        <OAuthBtn />
      </section>
    </main>
  );
}
