import { signIn } from '@/auth';
import { Button } from '@/components/ui/button';
import googleLogo from '@/public/google1.png';
import Image from 'next/image';

export default function OAuthBtn() {
  return (
    <form
      action={async () => {
        'use server';
        await signIn('google', { redirectTo: '/onboarding' });
      }}
    >
      <Button
        type="submit"
        className="w-full cursor-pointer gap-2 sm:w-auto"
        aria-label="Continue with Google"
      >
        <Image src={googleLogo} alt="google" width={28} height={28} />
        <span>Continue with Google</span>
      </Button>
    </form>
  );
}
