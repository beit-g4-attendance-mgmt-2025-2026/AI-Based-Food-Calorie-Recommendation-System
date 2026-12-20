'use server';

import { revalidatePath } from 'next/cache';

import { MealType } from '@/app/generated/prisma/enums';
import GetUserAction from '@/lib/actions/user.action';
import prisma from '@/lib/prisma';
import { handleActionErrorResponse } from '@/lib/response';
import validateBody from '@/lib/validateBody';
import {
  saveFoodLogSchema,
  type SaveFoodLogData,
  type SaveFoodLogInput,
} from '@/schema/saveFoodLogSchema';

type SaveFoodLogResult = {
  success: boolean;
  data?: {
    foodLog: {
      id: string;
      name: string;
      mealType: MealType;
      totalCal: number;
      imageUrl: string | null;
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
  } | null;
  message?: string;
  details?: object | null;
};

const SaveFoodLogAction = async (
  input: SaveFoodLogInput
): Promise<SaveFoodLogResult> => {
  try {
    const currentUser = await GetUserAction();

    if (!currentUser.success || !currentUser.data?.user.id) {
      return {
        success: false,
        message: currentUser.message ?? 'User is not authenticated',
        details: currentUser.details ?? null,
      };
    }

    const validatedData = validateBody(input, saveFoodLogSchema)
      .data as SaveFoodLogData;
    const userId = currentUser.data.user.id;
    const activeIngredients = validatedData.ingredients.filter(
      (ingredient) => !ingredient.removed
    );

    if (activeIngredients.length === 0) {
      return {
        success: false,
        message: 'At least one active ingredient is required',
        details: null,
      };
    }

    const totalCal = Math.round(
      activeIngredients.reduce(
        (total, ingredient) => total + ingredient.nutrition.calories,
        0
      )
    );

    const foodLog = await prisma.$transaction(async (transaction) =>
      transaction.foodLog.create({
        data: {
          userId,
          name: validatedData.foodName,
          mealType: validatedData.mealType,
          totalCal,
          imageUrl: null,
          foods: {
            create: activeIngredients.map((ingredient) => ({
              name: ingredient.name,
              calories: Math.round(ingredient.nutrition.calories),
              protein: ingredient.nutrition.protein,
              carbs: ingredient.nutrition.carbs,
              fats: ingredient.nutrition.fats,
              weightG: ingredient.nutrition.weight,
            })),
          },
        },
        include: { foods: true },
      })
    );

    revalidatePath('/log-food');
    revalidatePath('/dashboard');

    return {
      success: true,
      data: { foodLog },
      message: 'Food log saved successfully',
    };
  } catch (error) {
    return handleActionErrorResponse(error);
  }
};

export default SaveFoodLogAction;
