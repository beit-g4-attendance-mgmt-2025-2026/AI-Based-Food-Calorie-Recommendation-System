'use server';

import { groq } from '@ai-sdk/groq';
import { generateText, Output } from 'ai';

import { AnalyzeAiImageOutputSchema } from '@/schema/AnalyzeAiImageSchema';

import AnalyzeAiImageSchema from '@/schema/AnalyzeAiImageSchema';
import { handleActionErrorResponse } from '../response';
import validateBody from '../validateBody';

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
      data: output,
    };
  } catch (error) {
    return handleActionErrorResponse(error);
  }
}
