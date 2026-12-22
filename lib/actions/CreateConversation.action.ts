'use server';

import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import { handleActionErrorResponse } from '@/lib/response';

type CreateConversationResult = {
  success: boolean;
  data?: {
    conversation: {
      id: string;
      title: string;
      createdAt: string;
    };
  } | null;
  message?: string;
  details?: object | null;
};

export async function CreateConversationAction(): Promise<CreateConversationResult> {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return {
        success: false,
        message: 'User is not authenticated',
        details: null,
      };
    }

    const existingConversation = await prisma.chatConversation.findFirst({
      where: { userId: session.user.id },
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        title: true,
        createdAt: true,
      },
    });

    const conversation =
      existingConversation ??
      (await prisma.chatConversation.create({
        data: {
          userId: session.user.id,
          title: 'New Chat',
        },
        select: {
          id: true,
          title: true,
          createdAt: true,
        },
      }));

    return {
      success: true,
      data: {
        conversation: JSON.parse(JSON.stringify(conversation)),
      },
      message: 'Conversation created successfully',
    };
  } catch (error) {
    return handleActionErrorResponse(error);
  }
}
