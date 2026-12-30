import { auth } from '@/auth';
import { DrawerCard } from '@/components/DrawerCard';
import Navbar from '@/components/Navbar';
import { TimezoneCookieSync } from '@/components/TimezoneCookieSync';
import { ReactNode } from 'react';

const layout = async ({ children }: { children: ReactNode }) => {
  const session = await auth();

  return (
    <>
      <TimezoneCookieSync />
      <Navbar />
      <div className="">
        <div className="">{children}</div>
      </div>
      <DrawerCard userId={session?.user?.id ?? null} />
    </>
  );
};

export default layout;
