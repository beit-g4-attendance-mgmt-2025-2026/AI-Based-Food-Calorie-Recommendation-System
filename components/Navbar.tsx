import { auth } from '@/auth';
import Link from 'next/link';

import SignOutButton from '@/components/SignOutButton';
import { SidebarTrigger } from './ui/sidebar';

const Navbar = async () => {
  const session = await auth();
  const user = session?.user;

  return (
    <nav className="flex justify-between items-center mx-3 md:mx-0 md:px-5  py-4">
      <div className="font-bold flex items-center justify-center cursor-pointer">
        <div className="flex  justify-between items-center gap-2 md:gap-5">
          <SidebarTrigger className="cursor-pointer" />
          <div>VitalityTrack</div>
        </div>
      </div>

      <div className="flex justify-between items-center gap-2 md:gap-5">
        {!user && (
          <Link href={'#'} className="text-sm font-semibold text-blue-500">
            Login
          </Link>
        )}

        {user && <SignOutButton />}
      </div>
    </nav>
  );
};

export default Navbar;
