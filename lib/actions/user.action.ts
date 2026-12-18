'use server';

import {
  ActivityLevel,
  Gender,
  WeightGoal,
} from '@/app/generated/prisma/enums';
import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import { handleActionErrorResponse } from '@/lib/response';
import { cache } from 'react';

export type CurrentUser = {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  gender: Gender | null;
  age: number | null;
  height: number | null;
  weight: number | null;
  activityLevel: ActivityLevel | null;
  weightGoal: WeightGoal | null;
  bmi: number | null;
  dailyGoal: number | null;
};

const GetUserAction = cache(
  async (): Promise<{
    success: boolean;
    data?: {
      user: CurrentUser;
    } | null;
    message?: string;
    details?: object | null;
  }> => {
    try {
      const session = await auth();

      if (!session?.user?.id) {
        return handleActionErrorResponse('User is not authenticated');
      }

      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          gender: true,
          age: true,
          height: true,
          weight: true,
          activityLevel: true,
          weightGoal: true,
          bmi: true,
          dailyGoal: true,
        },
      });

      if (!user) {
        return handleActionErrorResponse('User not found');
      }

      return {
        success: true,
        data: {
          user: JSON.parse(JSON.stringify(user)),
        },
      };
    } catch (err) {
      return handleActionErrorResponse(err);
    }
  }
);

export default GetUserAction;
