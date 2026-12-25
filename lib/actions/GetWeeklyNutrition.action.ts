'use server';

import GetUserAction from '@/lib/actions/user.action';
import prisma from '@/lib/prisma';
import { handleActionErrorResponse } from '@/lib/response';
import { cache } from 'react';

export type WeeklyNutritionDay = {
  date: string;
  label: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  goal: number;
};

export type WeeklyNutritionData = {
  days: WeeklyNutritionDay[];
};

type GetWeeklyNutritionResult = {
  success: boolean;
  data?: WeeklyNutritionData | null;
  message?: string;
  details?: object | null;
};

function formatDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

const GetWeeklyNutritionAction = cache(
  async (): Promise<GetWeeklyNutritionResult> => {
    try {
      const currentUser = await GetUserAction();

      if (!currentUser.success || !currentUser.data?.user.id) {
        return {
          success: false,
          message: currentUser.message ?? 'User is not authenticated',
          details: currentUser.details ?? null,
        };
      }

      const startDate = new Date();
      startDate.setHours(0, 0, 0, 0);
      startDate.setDate(startDate.getDate() - 6);

      const endDate = new Date();
      endDate.setHours(0, 0, 0, 0);
      endDate.setDate(endDate.getDate() + 1);

      const days = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + index);

        return {
          date: formatDateKey(date),
          label: date.toLocaleDateString('en-US', { weekday: 'short' }),
          calories: 0,
          protein: 0,
          carbs: 0,
          fats: 0,
          goal: currentUser.data!.user.dailyGoal ?? 0,
        };
      });

      const dayByDate = new Map(days.map((day) => [day.date, day]));
      const foodLogs = await prisma.foodLog.findMany({
        where: {
          userId: currentUser.data.user.id,
          createdAt: {
            gte: startDate,
            lt: endDate,
          },
        },
        select: {
          createdAt: true,
          foods: {
            select: {
              calories: true,
              protein: true,
              carbs: true,
              fats: true,
            },
          },
        },
      });

      for (const foodLog of foodLogs) {
        const day = dayByDate.get(formatDateKey(foodLog.createdAt));

        if (!day) continue;

        for (const food of foodLog.foods) {
          day.calories += food.calories;
          day.protein += food.protein;
          day.carbs += food.carbs;
          day.fats += food.fats;
        }
      }

      return {
        success: true,
        data: {
          days: days.map((day) => ({
            ...day,
            calories: Math.round(day.calories),
            protein: Number(day.protein.toFixed(1)),
            carbs: Number(day.carbs.toFixed(1)),
            fats: Number(day.fats.toFixed(1)),
          })),
        },
      };
    } catch (error) {
      return handleActionErrorResponse(error);
    }
  }
);

export default GetWeeklyNutritionAction;
