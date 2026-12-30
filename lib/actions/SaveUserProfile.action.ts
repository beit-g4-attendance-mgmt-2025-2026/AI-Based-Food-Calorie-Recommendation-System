'use server';

import { auth } from '@/auth';
import type { CurrentUser } from '@/lib/actions/user.action';
import prisma from '@/lib/prisma';
import { handleActionErrorResponse } from '@/lib/response';
import {
  calculateBMI,
  calculateBMR,
  calculateDailyCaloriesGoal,
  calculateTDEE,
} from '@/lib/utils/calories';
import validateBody from '@/lib/validateBody';
import {
  UserProfileFormValues,
  userProfileSchema,
} from '@/schema/userProfileSchema';
import { revalidatePath } from 'next/cache';

type SaveUserProfileResult = {
  success: boolean;
  data?: {
    user: CurrentUser;
  } | null;
  message?: string;
  details?: object | null;
};

const SaveUserProfile = async (
  input: UserProfileFormValues
): Promise<SaveUserProfileResult> => {
  const session = await auth();

  if (!session?.user?.id) {
    return {
      success: false,
      message: 'User is not authenticated',
      details: null,
    };
  }

  try {
    const validatedData = validateBody(input, userProfileSchema);
    const { age, height, weight, gender, activity_level, weight_goal } =
      validatedData.data;

    const bmi = calculateBMI(weight, height);
    const bmr = calculateBMR({
      gender,
      age,
      weightInLb: weight,
      heightInCm: height,
    });
    const tdee = calculateTDEE(bmr, activity_level);
    const dailyGoal = calculateDailyCaloriesGoal(tdee, weight_goal);

    const user = await prisma.$transaction(async (transaction) => {
      return transaction.user.update({
        where: { id: session.user.id },
        data: {
          age,
          height,
          weight,
          gender,
          activityLevel: activity_level,
          weightGoal: weight_goal,
          bmi,
          dailyGoal,
        },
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
    });
    revalidatePath('/dashboard');
    revalidatePath('/onboarding');
    revalidatePath('/profile');

    return {
      success: true,
      data: { user },
    };
  } catch (error) {
    return handleActionErrorResponse(error);
  }
};

export default SaveUserProfile;
