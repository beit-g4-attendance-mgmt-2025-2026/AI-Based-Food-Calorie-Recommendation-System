'use server';

import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import { handleActionErrorResponse } from '@/lib/response';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const updateDailyGoalSchema = z.object({
  dailyGoal: z.number().int().min(1200).max(10000),
});

type UpdateDailyGoalResult = {
  success: boolean;
  data?: { dailyGoal: number } | null;
  message?: string;
  details?: object | null;
};

export async function UpdateDailyGoalAction(
  dailyGoal: number
): Promise<UpdateDailyGoalResult> {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return {
        success: false,
        message: 'User is not authenticated',
        details: null,
      };
    }

    const parsed = updateDailyGoalSchema.parse({ dailyGoal });

    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: { dailyGoal: parsed.dailyGoal },
      select: { dailyGoal: true },
    });

    revalidatePath('/dashboard');
    revalidatePath('/profile');

    return {
      success: true,
      data: { dailyGoal: user.dailyGoal ?? parsed.dailyGoal },
    };
  } catch (error) {
    return handleActionErrorResponse(error);
  }
}
