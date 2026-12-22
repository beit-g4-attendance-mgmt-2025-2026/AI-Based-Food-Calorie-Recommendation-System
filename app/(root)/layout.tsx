import { DrawerCard } from '@/components/DrawerCard';
import Navbar from '@/components/Navbar';
import { ReactNode } from 'react';

const layout = ({ children }: { children: ReactNode }) => {
  return (
    <>
      <Navbar />
      <div className="">
        <div className="">{children}</div>
      </div>
      <DrawerCard />
    </>
  );
};

export default layout;
