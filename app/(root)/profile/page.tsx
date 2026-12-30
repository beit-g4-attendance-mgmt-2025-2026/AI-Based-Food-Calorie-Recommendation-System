import { BmiChart } from '@/components/BmiChart';
import { ProfileForm } from '@/components/ProfileForm';
import { MatricIcon } from '@/components/icons/MatricIcon';
import { UserIcon } from '@/components/icons/UserIcon';
import { Progress } from '@/components/ui/progress';
import GetFoodAction from '@/lib/actions/GetFood.action';
import GetUserAction from '@/lib/actions/user.action';
import { isProfileComplete } from '@/lib/profile';
import ROUTES from '@/routes';
import { GoalIcon } from 'lucide-react';
import Image from 'next/image';
import { redirect } from 'next/navigation';

const page = async () => {
  const [{ data }, foodResult] = await Promise.all([
    GetUserAction(),
    GetFoodAction(),
  ]);

  if (!data?.user) {
    redirect(ROUTES.LOGIN);
  }

  if (!isProfileComplete(data.user)) {
    redirect('/onboarding');
  }

  const consumedCalories = foodResult.data?.consumed.calories ?? 0;
  const dailyGoal = data.user.dailyGoal ?? 0;

  return (
    <div className="min-h-screen max-w-full mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <div className="flex items-center gap-4 ">
          <div className="relative flex size-20 items-center justify-center overflow-hidden rounded-full border-2 border-border bg-muted">
            {data.user.image ? (
              <Image
                src={data.user.image}
                alt="Profile picture"
                fill
                sizes="96px"
                className="object-cover"
              />
            ) : (
              <UserIcon />
            )}
          </div>
          <div>
            <h1 className="text-2xl font-black">{data.user.name}</h1>
            <span className="text-muted-foreground text-sm">
              {data.user.email}
            </span>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-[2fr_1fr] w-full">
          {/* left content */}
          <div className="flex items-start flex-col gap-4 rounded-lg border bg-card p-4">
            <div className="flex items-center gap-2">
              <MatricIcon />
              <h4>Health Metrics</h4>
            </div>

            <ProfileForm user={data.user} />
          </div>
          {/* right content */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-4 rounded-lg border bg-card p-4">
              <BmiChart bmi={data.user.bmi} />
            </div>
            <div className="flex flex-col items-center gap-4 rounded-lg border bg-card p-4">
              <div className="flex justify-between items-center w-full">
                <h3 className="font-semibold text-sm text-muted-foreground">
                  DAILY GOAL
                </h3>
                <div>
                  <GoalIcon className="text-[#56da2b]" />
                </div>
              </div>
              <div className="flex flex-col gap-2 w-full">
                <h1 className="text-2xl font-medium">
                  {data.user.dailyGoal}
                  <span className="text-muted-foreground">kcal</span>
                </h1>
                <Progress
                  currentValue={consumedCalories}
                  targetValue={dailyGoal}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default page;
