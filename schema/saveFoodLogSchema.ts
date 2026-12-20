import { z } from 'zod';

const nutritionSchema = z.object({
  weight: z.number().nonnegative(),
  protein: z.number().nonnegative(),
  carbs: z.number().nonnegative(),
  fats: z.number().nonnegative(),
  calories: z.number().nonnegative(),
});

export const saveFoodLogSchema = z.object({
  foodName: z.string().trim().min(1, { message: 'Food name is required' }),
  mealType: z.enum(['breakfast', 'lunch', 'dinner', 'snack'], {
    message: 'Meal type is required',
  }),
  ingredients: z
    .array(
      z.object({
        id: z.string().trim().min(1),
        name: z.string().trim().min(1, { message: 'Ingredient name is required' }),
        removed: z.boolean().optional(),
        nutrition: nutritionSchema,
      })
    )
    .min(1, { message: 'At least one ingredient is required' }),
});

export type SaveFoodLogInput = z.input<typeof saveFoodLogSchema>;
export type SaveFoodLogData = z.output<typeof saveFoodLogSchema>;
