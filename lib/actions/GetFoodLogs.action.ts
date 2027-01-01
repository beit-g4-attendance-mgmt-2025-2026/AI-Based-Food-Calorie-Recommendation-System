'use server';

import GetUserAction from '@/lib/actions/user.action';
import prisma from '@/lib/prisma';
import { handleActionErrorResponse } from '@/lib/response';
import { cache } from 'react';

export type FoodLogRecord = {
  id: string;
  name: string;
  mealType: string;
  totalCal: number;
  imageUrl: string | null;
  createdAt: Date;
};

export type GetFoodLogsResult = {
  success: boolean;
  data?: { foodLogs: FoodLogRecord[] } | null;
  message?: string;
  details?: object | null;
};

const GetFoodLogsAction = cache(
  async (limit?: number): Promise<GetFoodLogsResult> => {
    try {
      const currentUser = await GetUserAction();

      if (!currentUser.success || !currentUser.data?.user.id) {
        return {
          success: false,
          message: currentUser.message ?? 'User is not authenticated',
          details: currentUser.details ?? null,
        };
      }

      const foodLogs = await prisma.foodLog.findMany({
        where: { userId: currentUser.data.user.id },
        orderBy: { createdAt: 'desc' },
        ...(limit ? { take: limit } : {}),
        select: {
          id: true,
          name: true,
          mealType: true,
          totalCal: true,
          imageUrl: true,
          createdAt: true,
        },
      });

      return {
        success: true,
        data: { foodLogs: JSON.parse(JSON.stringify(foodLogs)) },
      };
    } catch (error) {
      return handleActionErrorResponse(error);
    }
  }
);

export default GetFoodLogsAction;
