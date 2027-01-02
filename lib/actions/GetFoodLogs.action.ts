'use server';

import GetUserAction from '@/lib/actions/user.action';
import prisma from '@/lib/prisma';
import { handleActionErrorResponse } from '@/lib/response';
import {
  formatDateKey,
  getZonedDateRangesForKey,
  resolveTimeZone,
} from '@/lib/utils';
import { cache } from 'react';
import { cookies } from 'next/headers';

export type FoodLogRecord = {
  id: string;
  name: string;
  mealType: string;
  totalCal: number;
  imageUrl: string | null;
  createdAt: Date;
  foods: Array<{
    id: string;
    name: string;
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    weightG: number;
  }>;
};

export type GetFoodLogsResult = {
  success: boolean;
  data?: { foodLogs: FoodLogRecord[] } | null;
  message?: string;
  details?: object | null;
};

const GetFoodLogsAction = cache(
  async (
    limit?: number,
    selectedDateKey?: string,
    searchTerm?: string
  ): Promise<GetFoodLogsResult> => {
    try {
      const currentUser = await GetUserAction();

      if (!currentUser.success || !currentUser.data?.user.id) {
        return {
          success: false,
          message: currentUser.message ?? 'User is not authenticated',
          details: currentUser.details ?? null,
        };
      }

      const timeZone = resolveTimeZone((await cookies()).get('tz')?.value);
      const today = formatDateKey(new Date(), timeZone);

      if (selectedDateKey && selectedDateKey > today) {
        return {
          success: false,
          message: 'Food logs cannot be viewed for a future date.',
        };
      }

      const dateRanges = selectedDateKey
        ? getZonedDateRangesForKey(selectedDateKey, timeZone)
        : undefined;
      const normalizedSearch = searchTerm?.trim();
      const foodLogs = await prisma.foodLog.findMany({
        where: {
          userId: currentUser.data.user.id,
          ...(dateRanges
            ? {
                createdAt: {
                  gte: dateRanges.startOfToday,
                  lt: dateRanges.startOfTomorrow,
                },
              }
            : {}),
          ...(normalizedSearch
            ? {
                OR: [
                  {
                    name: {
                      contains: normalizedSearch,
                      mode: 'insensitive' as const,
                    },
                  },
                  {
                    foods: {
                      some: {
                        name: {
                          contains: normalizedSearch,
                          mode: 'insensitive' as const,
                        },
                      },
                    },
                  },
                ],
              }
            : {}),
        },
        orderBy: { createdAt: 'desc' },
        ...(limit ? { take: limit } : {}),
        select: {
          id: true,
          name: true,
          mealType: true,
          totalCal: true,
          imageUrl: true,
          createdAt: true,
          foods: {
            select: {
              id: true,
              name: true,
              calories: true,
              protein: true,
              carbs: true,
              fats: true,
              weightG: true,
            },
          },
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
