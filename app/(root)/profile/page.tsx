import { CountChart } from '@/components/CountChart';
import { InputForm } from '@/components/Form';
import { MatricIcon } from '@/components/icons/MatricIcon';
import { UserIcon } from '@/components/icons/UserIcon';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { GoalIcon, RefreshCw } from 'lucide-react';

const page = () => {
  return (
    <div className="min-h-screen max-w-full mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <div className="flex items-center gap-4 ">
          <UserIcon />
          <div>
            <h1 className="text-2xl font-black">John Doe</h1>
            <span className="text-muted-foreground text-sm">
              johndoe@gmail.com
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
            {/* <div className=""> */}
            {/* <div>Age</div>
              <div>Gender</div> */}
            <InputForm />
            {/* </div> */}
          </div>
          {/* right content */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-4 rounded-lg border bg-card p-4">
              <CountChart />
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
                  2,450 <span className="text-muted-foreground">kcal</span>
                </h1>
                <Progress currentValue={1800} targetValue={2450} />
              </div>
              <Button
                variant={'outline'}

                className="cursor-pointer bg-[#56da2b] w-full text-white font-semibold hover:bg-[#a1ee87] hover:text-white"
              >
                <RefreshCw /> Recalculate Goal
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default page;
