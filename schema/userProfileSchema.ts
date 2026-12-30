import {
  ActivityLevel,
  Gender,
  WeightGoal,
} from '@/app/generated/prisma/enums';
import { z } from 'zod';

export const userProfileSchema = z.object({
  age: z
    .string()
    .trim()
    .min(1, { message: 'Age is required' })
    .regex(/^\d+$/, { message: 'Age must be a valid number' })
    .transform(Number)
    .pipe(
      z
        .number()
        .int()
        .min(1, { message: 'Age must be at least 1' })
        .max(120, { message: 'Age must be less than 120' })
    ),

  height: z
    .string()
    .trim()
    .min(1, { message: 'Height is required' })
    .regex(/^\d+(\.\d+)?$/, {
      message: 'Height must be a valid number',
    })
    .transform(Number)
    .pipe(
      z
        .number()
        .min(50, { message: 'Height must be at least 50 cm' })
        .max(300, { message: 'Height must be less than 300 cm' })
    ),

  gender: z.enum([Gender.male, Gender.female], {
    message: 'Please select a valid gender',
  }),

  weight: z
    .string()
    .trim()
    .min(1, { message: 'Weight is required' })
    .regex(/^\d+(\.\d+)?$/, {
      message: 'Weight must be a valid number',
    })
    .transform(Number)
    .pipe(
      z
        .number()
        .positive({ message: 'Weight must be greater than 0' })
        .max(1000, { message: 'Weight must be less than 1000 lb' })
    ),
  activity_level: z.enum(
    [
      ActivityLevel.lightly_active,
      ActivityLevel.moderately_active,
      ActivityLevel.sedentary,
      ActivityLevel.very_active,
    ],
    {
      message: 'Please select your activity level',
    }
  ),
  weight_goal: z.enum([WeightGoal.lose, WeightGoal.maintain, WeightGoal.gain], {
    message: 'Please select your goal',
  }),
});

export type UserProfileFormValues = z.input<typeof userProfileSchema>;
export type UserProfileData = z.output<typeof userProfileSchema>;
