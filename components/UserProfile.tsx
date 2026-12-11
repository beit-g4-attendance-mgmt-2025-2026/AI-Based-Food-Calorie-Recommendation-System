import SignOutButton from '@/components/SignOutButton';
import type { CurrentUser } from '@/lib/actions/user.action';
import Image from 'next/image';

const UserProfile = ({ user }: { user: CurrentUser | null | undefined }) => {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4 rounded-xl border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      {user ? (
        <div className="flex min-w-0 items-center gap-3">
          {user.image ? (
            <Image
              src={user.image}
              width={48}
              height={48}
              alt={`${user.name ?? 'User'} profile picture`}
              className="rounded-full"
            />
          ) : null}
          <div className="min-w-0">
            <p className="truncate font-medium">{user.name ?? 'Google user'}</p>
            <p className="truncate text-sm text-muted-foreground">
              {user.email}
            </p>
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">You are not signed in.</p>
      )}

      {user ? <SignOutButton /> : null}
    </div>
  );
};

export default UserProfile;
