import Navbar from '@/components/Navbar';
import { ReactNode } from 'react';

const layout = ({ children }: { children: ReactNode }) => {
  return (
    <>
      <Navbar />
      <div className="flex flex-col md:flex-row">
        <div className="md:w-3/4 ">{children}</div>
      </div>
    </>
  );
};

export default layout;
