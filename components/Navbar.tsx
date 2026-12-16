import { auth } from '@/auth';
import Link from 'next/link';

import SignOutButton from '@/components/SignOutButton';
import { Button } from '@/components/ui/button';
import ROUTES from '@/routes';
import { UserIcon } from './icons/UserIcon';
import { SidebarTrigger } from './ui/sidebar';

const Navbar = async () => {
  const session = await auth();
  const user = session?.user;

  return (
    <nav className="flex justify-between items-center mx-3 md:mx-0 md:px-5  py-4 shadow-lg bg-[#EAF3E9]">
      <div className="font-bold flex items-center justify-center cursor-pointer">
        <div className="flex  justify-between items-center gap-2 md:gap-5">
          <SidebarTrigger className="cursor-pointer hover:bg-[#EAF3E9]" />
          <div className="text-[#56da2b]">VitalityTrack</div>
        </div>
      </div>

      <div className="flex justify-between items-center gap-2 md:gap-5">
        {!user && (
          <Link
            href={ROUTES.LOGIN}
            className="text-sm font-semibold text-blue-500"
          >
            Login
          </Link>
        )}

        {user && (
          <>
            <Link href={ROUTES.LOG_FOOD}>
              <Button
                variant={'outline'}
                className="cursor-pointer bg-[#56da2b] text-white font-semibold hover:bg-[#a1ee87] hover:text-white"
              >
                Log Food
              </Button>
            </Link>
            <SignOutButton />
            <UserIcon />
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
