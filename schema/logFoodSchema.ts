import { z } from 'zod';

export const logFoodSchema = z.object({
  foodName: z.string().trim().min(1, { message: 'Food name is required' }),

  mealType: z.enum(['breakfast', 'lunch', 'dinner', 'snack'], {
    message: 'Meal type is required',
  }),

  protein: z
    .string()
    .trim()
    .min(1, { message: 'Protein is required' })
    .regex(/^\d+(\.\d+)?$/, {
      message: 'Protein must be a valid number',
    })
    .transform(Number)
    .pipe(z.number().min(0, { message: 'Protein cannot be negative' })),

  carbs: z
    .string()
    .trim()
    .min(1, { message: 'Carbs is required' })
    .regex(/^\d+(\.\d+)?$/, {
      message: 'Carbs must be a valid number',
    })
    .transform(Number)
    .pipe(z.number().min(0, { message: 'Carbs cannot be negative' })),

  weight: z
    .string()
    .trim()
    .min(1, { message: 'Weight is required' })
    .regex(/^\d+(\.\d+)?$/, {
      message: 'Weight must be a valid number',
    })
    .transform(Number)
    .pipe(z.number().positive({ message: 'Weight must be greater than 0' })),

  fats: z
    .string()
    .trim()
    .min(1, { message: 'Fats is required' })
    .regex(/^\d+(\.\d+)?$/, {
      message: 'Fats must be a valid number',
    })
    .transform(Number)
    .pipe(z.number().min(0, { message: 'Fats cannot be negative' })),

  calories: z
    .string()
    .trim()
    .min(1, { message: 'Calories is required' })
    .regex(/^\d+(\.\d+)?$/, {
      message: 'Calories must be a valid number',
    })
    .transform(Number)
    .pipe(z.number().min(0, { message: 'Calories cannot be negative' })),
});

export type LogFoodFormValues = z.input<typeof logFoodSchema>;
export type LogFoodData = z.output<typeof logFoodSchema>;
