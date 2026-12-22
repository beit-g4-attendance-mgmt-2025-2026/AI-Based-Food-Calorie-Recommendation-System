import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import { createGroq } from '@ai-sdk/groq';
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from 'ai';
import { NextResponse } from 'next/server';
import { z } from 'zod';

import { handleErrorResponse } from '@/lib/response';
import validateBody from '@/lib/validateBody';

export const runtime = 'nodejs';

const groq = createGroq({
  apiKey: process.env.GROQ_API_KEY,
});

const RequestSchema = z.object({
  conversationId: z.string().min(1),
  messages: z
    .array(
      z.object({
        id: z.string(),
        role: z.enum(['user', 'assistant']),
        parts: z.array(z.unknown()),
      })
    )
    .min(1),
});

type ChatRequest = z.infer<typeof RequestSchema>;

function createErrorResponse(
  message: string,
  status: number,
  details: object | null = null
) {
  return NextResponse.json(
    { message, success: false, details, status },
    { status }
  );
}

export async function POST(req: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return createErrorResponse('User is not authenticated', 401);
    }

    let input: unknown;

    try {
      input = await req.json();
    } catch {
      return createErrorResponse('Invalid JSON request body', 400);
    }

    const validatedData = validateBody(input, RequestSchema)
      .data as ChatRequest;

    const { conversationId, messages } = validatedData;
    const userId = session.user.id;

    const lastMessage = messages[messages.length - 1];

    if (lastMessage.role !== 'user') {
      return createErrorResponse('A user message is required', 400);
    }

    const text = lastMessage.parts
      .filter(
        (part): part is { type: 'text'; text: string } =>
          typeof part === 'object' &&
          part !== null &&
          'type' in part &&
          part.type === 'text' &&
          'text' in part &&
          typeof part.text === 'string'
      )
      .map((part) => part.text)
      .join('')
      .trim();

    if (!text) {
      return createErrorResponse('Message cannot be empty', 400);
    }

    const conversation = await prisma.chatConversation.findFirst({
      where: {
        id: conversationId,
        userId,
      },
    });

    if (!conversation) {
      return createErrorResponse('Conversation not found', 404);
    }

    const previousMessages = await prisma.chatMessage.findMany({
      where: {
        conversationId,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    const userMessage: UIMessage = {
      id: lastMessage.id,
      role: 'user',
      parts: lastMessage.parts as UIMessage['parts'],
    };

    const history: UIMessage[] = previousMessages.map((message) => ({
      id: message.id,
      role: message.role === 'USER' ? 'user' : 'assistant',
      parts: message.parts as UIMessage['parts'],
    }));

    const uiMessages = [...history, userMessage];

    await prisma.chatMessage.create({
      data: {
        conversationId,
        role: 'USER',
        parts: JSON.parse(JSON.stringify(userMessage.parts)),
      },
    });

    const result = streamText({
      model: groq('qwen/qwen3.8-27b'),
      system: `
        You are a helpful AI nutrition assistant.

        Your responsibilities:
        - Help users understand nutrition and calories.
        - Provide practical and healthy food recommendations.
        - Use the user's language, Burmese or English.
        - Keep answers clear and easy to understand.
        - Never invent personal health data.
        - Do not claim to diagnose or treat medical conditions.
      `,
      messages: await convertToModelMessages(uiMessages),
      abortSignal: req.signal,
      maxOutputTokens: 1000,
      temperature: 0.7,
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({
        stream: result.stream,
        originalMessages: uiMessages,

        onEnd: async ({ responseMessage, isAborted }) => {
          if (isAborted || responseMessage.parts.length === 0) {
            return;
          }

          await prisma.$transaction(async (transaction) => {
            await transaction.chatMessage.create({
              data: {
                conversationId,
                role: 'ASSISTANT',
                parts: JSON.parse(JSON.stringify(responseMessage.parts)),
              },
            });

            await transaction.chatConversation.update({
              where: {
                id: conversationId,
              },
              data: {
                updatedAt: new Date(),
              },
            });
          });
        },
      }),
    });
  } catch (error) {
    // console.error('Chat API Error:', error);
    return handleErrorResponse(error);
  }
}
