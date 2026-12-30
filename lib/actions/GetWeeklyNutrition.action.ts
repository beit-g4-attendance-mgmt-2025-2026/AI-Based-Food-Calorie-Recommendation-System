'use server';

import GetUserAction from '@/lib/actions/user.action';
import prisma from '@/lib/prisma';
import { handleActionErrorResponse } from '@/lib/response';
import {
  formatDateKey,
  getZonedCurrentWeek,
  resolveTimeZone,
} from '@/lib/utils';
import { cookies } from 'next/headers';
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
  elapsedDays: number;
  yesterdayCalories: number;
};

type GetWeeklyNutritionResult = {
  success: boolean;
  data?: WeeklyNutritionData | null;
  message?: string;
  details?: object | null;
};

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

      const timeZone = resolveTimeZone((await cookies()).get('tz')?.value);
      const {
        queryStartDate,
        endDate,
        yesterdayKey,
        elapsedDays,
        days: weekDays,
      } = getZonedCurrentWeek(new Date(), timeZone);

      const days = weekDays.map(({ date, label }) => ({
        date,
        label,
        calories: 0,
        protein: 0,
        carbs: 0,
        fats: 0,
        goal: currentUser.data!.user.dailyGoal ?? 0,
      }));

      const dayByDate = new Map(days.map((day) => [day.date, day]));
      const foodLogs = await prisma.foodLog.findMany({
        where: {
          userId: currentUser.data.user.id,
          createdAt: {
            gte: queryStartDate,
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

      let yesterdayCalories = 0;

      for (const foodLog of foodLogs) {
        const key = formatDateKey(foodLog.createdAt, timeZone);
        const day = dayByDate.get(key);

        for (const food of foodLog.foods) {
          if (key === yesterdayKey) {
            yesterdayCalories += food.calories;
          }

          if (!day) continue;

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
          elapsedDays,
          yesterdayCalories: Math.round(yesterdayCalories),
        },
      };
    } catch (error) {
      return handleActionErrorResponse(error);
    }
  }
);

export default GetWeeklyNutritionAction;
