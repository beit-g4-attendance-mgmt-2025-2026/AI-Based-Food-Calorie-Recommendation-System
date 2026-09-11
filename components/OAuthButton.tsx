import { signIn } from '@/auth';
import { Button } from '@/components/ui/button';
import googleLogo from '@/public/google1.png';
import Image from 'next/image';

export default function OAuthBtn() {
  return (
    <form
      action={async () => {
        'use server';
        await signIn('google');
      }}
    >
      <Button type="submit" className="flex items-center gap-2 cursor-pointer">
        <Image src={googleLogo} alt="google" width={28} height={28} />
        <span>Login with Google</span>
      </Button>
    </form>
  );
}
