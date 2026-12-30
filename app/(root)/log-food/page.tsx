import FoodUploadForm from '@/components/FoodUploadForm';
import GetUserAction from '@/lib/actions/user.action';
import { isProfileComplete } from '@/lib/profile';
import ROUTES from '@/routes';
import { redirect } from 'next/navigation';

const page = async () => {
  const { data } = await GetUserAction();

  if (!data?.user) {
    redirect(ROUTES.LOGIN);
  }

  if (!isProfileComplete(data.user)) {
    redirect('/onboarding');
  }

  return (
    <main className="min-h-screen max-w-full mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <FoodUploadForm />
    </main>
  );
};

export default page;
