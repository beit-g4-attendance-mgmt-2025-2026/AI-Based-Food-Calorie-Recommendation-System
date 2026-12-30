'use server';

import GetUserAction from '@/lib/actions/user.action';
import prisma from '@/lib/prisma';
import { handleActionErrorResponse } from '@/lib/response';
import { getZonedDateRanges, resolveTimeZone } from '@/lib/utils';
import { cookies } from 'next/headers';
import { cache } from 'react';

type GetFoodResult = {
  success: boolean;
  data?: {
    foodLogs: Array<{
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
    }>;
    consumed: {
      calories: number;
      protein: number;
      carbs: number;
      fats: number;
    };
  } | null;
  message?: string;
  details?: object | null;
};

const GetFoodAction = cache(async (): Promise<GetFoodResult> => {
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
    const { startOfToday, startOfTomorrow } = getZonedDateRanges(
      new Date(),
      timeZone
    );

    const foodLogs = await prisma.foodLog.findMany({
      where: {
        userId: currentUser.data.user.id,
        createdAt: {
          gte: startOfToday,
          lt: startOfTomorrow,
        },
      },
      orderBy: { createdAt: 'desc' },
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

    const consumed = foodLogs
      .flatMap((foodLog) => foodLog.foods)
      .reduce(
        (totals, food) => ({
          calories: totals.calories + food.calories,
          protein: totals.protein + food.protein,
          carbs: totals.carbs + food.carbs,
          fats: totals.fats + food.fats,
        }),
        { calories: 0, protein: 0, carbs: 0, fats: 0 }
      );

    return {
      success: true,
      data: {
        foodLogs: JSON.parse(JSON.stringify(foodLogs)),
        consumed: {
          calories: Math.round(consumed.calories),
          protein: Number(consumed.protein.toFixed(1)),
          carbs: Number(consumed.carbs.toFixed(1)),
          fats: Number(consumed.fats.toFixed(1)),
        },
      },
    };
  } catch (error) {
    return handleActionErrorResponse(error);
  }
});

export default GetFoodAction;
