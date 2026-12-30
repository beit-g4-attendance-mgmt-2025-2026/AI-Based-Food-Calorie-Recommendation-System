'use server';

import { auth } from '@/auth';
import { checkRateLimit } from '@/lib/ai/rateLimit';
import { mergeIngredients } from '@/lib/utils/calories';
import { groq } from '@ai-sdk/groq';
import { generateText, Output } from 'ai';

import AnalyzeAiImageSchema, {
  AnalyzeAiImageOutputSchema,
} from '@/schema/AnalyzeAiImageSchema';
import { handleActionErrorResponse } from '../response';
import validateBody from '../validateBody';

const DATA_URL_PREFIX_REGEX = /^data:(image\/(?:jpeg|png|webp));base64$/;

export async function AnalyzeAiImageAction(params: { image: string }) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return {
        success: false,
        message: 'User is not authenticated',
      };
    }

    const rateLimit = checkRateLimit(`image:${session.user.id}`, 10, 60_000);

    if (!rateLimit.allowed) {
      return {
        success: false,
        message: `Too many image analyses. Try again in ${rateLimit.retryAfterSec}s.`,
      };
    }

    const validatedData = validateBody(params, AnalyzeAiImageSchema);

    const { image } = validatedData.data;
    const commaIndex = image.indexOf(',');
    const prefixMatch =
      commaIndex > 0
        ? image.slice(0, commaIndex).match(DATA_URL_PREFIX_REGEX)
        : null;
    const base64Data = commaIndex > 0 ? image.slice(commaIndex + 1) : '';

    if (!prefixMatch || !base64Data) {
      return {
        success: false,
        message: 'Invalid image format.',
      };
    }

    const [, mediaType] = prefixMatch;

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
