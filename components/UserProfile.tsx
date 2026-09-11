import { auth } from '@/auth';
import Image from 'next/image';

const UserProfile = async () => {
  const session = await auth();
  const user = session?.user;

  return (
    <div>
      <h1>{user?.name}</h1>
      {user?.image && (
        <Image src={user.image} width={100} height={100} alt="img" />
      )}
    </div>
  );
};

export default UserProfile;
