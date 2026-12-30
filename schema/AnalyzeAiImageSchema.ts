import { z } from 'zod';

export const MAX_BASE64_IMAGE_LENGTH = 7 * 1024 * 1024;

const AnalyzeAiImageSchema = z.object({
  image: z
    .string()
    .min(1, 'Image is required')
    .max(MAX_BASE64_IMAGE_LENGTH, 'Image must be smaller than 5 MB')
    .regex(/^data:image\/(jpeg|png|webp);base64,/, 'Invalid image format'),
});

export const AnalyzeAiImageOutputSchema = z.object({
  foodName: z
    .string()
    .trim()
    .min(1, 'A food name is required for every analyzed image'),
  ingredients: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      portion: z.string(),
      nutrition: z.object({
        weight: z.number().nonnegative(),
        protein: z.number().nonnegative(),
        carbs: z.number().nonnegative(),
        fats: z.number().nonnegative(),
        calories: z.number().nonnegative(),
      }),
    })
  ),
});

export type AnalyzeAiImageOutput = z.infer<typeof AnalyzeAiImageOutputSchema>;

export default AnalyzeAiImageSchema;
