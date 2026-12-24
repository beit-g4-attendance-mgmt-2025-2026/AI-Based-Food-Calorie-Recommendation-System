import { auth } from '@/auth';
import { DrawerCard } from '@/components/DrawerCard';
import Navbar from '@/components/Navbar';
import { ReactNode } from 'react';

const layout = async ({ children }: { children: ReactNode }) => {
  const session = await auth();

  return (
    <>
      <Navbar />
      <div className="">
        <div className="">{children}</div>
      </div>
      <DrawerCard userId={session?.user?.id ?? null} />
    </>
  );
};

export default layout;
