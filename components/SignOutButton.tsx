import { signOut } from '@/auth';
import { Button } from '@/components/ui/button';

export default function SignOutButton() {
  return (
    <form
      action={async () => {
        'use server';
        await signOut({ redirectTo: '/' });
      }}
    >
      <Button
        type="submit"
        variant="destructive"
        className="w-full sm:w-auto hover:cursor-pointer"
      >
        Sign out
      </Button>
    </form>
  );
}
