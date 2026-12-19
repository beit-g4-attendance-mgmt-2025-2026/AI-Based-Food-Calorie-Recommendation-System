'use server';

import { groq } from '@ai-sdk/groq';
import { generateText, Output } from 'ai';

import { AnalyzeAiImageOutputSchema } from '@/schema/AnalyzeAiImageSchema';

import AnalyzeAiImageSchema, {
  type AnalyzeAiImageOutput,
} from '@/schema/AnalyzeAiImageSchema';
import { handleActionErrorResponse } from '../response';
import validateBody from '../validateBody';

function mergeIngredients(ingredients: AnalyzeAiImageOutput['ingredients']) {
  const grouped = new Map<string, AnalyzeAiImageOutput['ingredients'][number]>();

  for (const ingredient of ingredients) {
    const name = ingredient.name.trim();
    const key = name.toLowerCase();
    const existing = grouped.get(key);

    if (!existing) {
      grouped.set(key, {
        ...ingredient,
        name,
        nutrition: {
          weight: Number(ingredient.nutrition.weight.toFixed(1)),
          protein: Number(ingredient.nutrition.protein.toFixed(1)),
          carbs: Number(ingredient.nutrition.carbs.toFixed(1)),
          fats: Number(ingredient.nutrition.fats.toFixed(1)),
          calories: Math.round(ingredient.nutrition.calories),
        },
        portion: `${Number(ingredient.nutrition.weight.toFixed(1))} g`,
      });
      continue;
    }

    const nutrition = {
      weight: existing.nutrition.weight + ingredient.nutrition.weight,
      protein: existing.nutrition.protein + ingredient.nutrition.protein,
      carbs: existing.nutrition.carbs + ingredient.nutrition.carbs,
      fats: existing.nutrition.fats + ingredient.nutrition.fats,
      calories: existing.nutrition.calories + ingredient.nutrition.calories,
    };

    grouped.set(key, {
      ...existing,
      nutrition: {
        weight: Number(nutrition.weight.toFixed(1)),
        protein: Number(nutrition.protein.toFixed(1)),
        carbs: Number(nutrition.carbs.toFixed(1)),
        fats: Number(nutrition.fats.toFixed(1)),
        calories: Math.round(nutrition.calories),
      },
      portion: `${Number(nutrition.weight.toFixed(1))} g`,
    });
  }

  return Array.from(grouped.values());
}

export async function AnalyzeAiImageAction(params: { image: string }) {
  try {
    const validatedData = validateBody(params, AnalyzeAiImageSchema);

    const { image } = validatedData.data;

    const match = image.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);

    if (!match) {
      return {
        success: false,
        message: 'Invalid image format.',
      };
    }

    const [, mediaType, base64Data] = match;

    const { output } = await generateText({
      model: groq('qwen/qwen3.8-27b'),

      output: Output.object({
        schema: AnalyzeAiImageOutputSchema,
      }),

      system: `
        You are a professional food nutrition analysis assistant.

        Analyze the provided food image and identify each visible food ingredient separately.

        Rules:
        - Always return a concise foodName for the overall meal or dish.
        - If the exact dish is uncertain, use the most likely general name, such as "Mixed meal" or "Unidentified meal".
        - Return each ingredient separately.
        - Estimate portion weight in grams.
        - Estimate protein, carbohydrates, fats in grams.
        - Estimate calories in kcal.
        - Use realistic nutritional estimates.
        - Do not invent ingredients that are not visible.
        - If the image contains no identifiable food, return an empty ingredients array.
        - All nutritional values are estimates.
        - Do not include markdown or additional explanations.
      `,

      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Analyze this food image and return its ingredients with estimated nutrition.',
            },
            {
              type: 'image',
              image: Buffer.from(base64Data, 'base64'),
              mediaType,
            },
          ],
        },
      ],
    });

    return {
      success: true,
      data: output
        ? {
            ...output,
            ingredients: mergeIngredients(output.ingredients),
          }
        : output,
    };
  } catch (error) {
    return handleActionErrorResponse(error);
  }
}
