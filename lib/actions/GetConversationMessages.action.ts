'use server';

import type { UIMessage } from 'ai';

import { ChatRole } from '@/app/generated/prisma/enums';
import { auth } from '@/auth';
import prisma from '@/lib/prisma';
import { handleActionErrorResponse } from '@/lib/response';

type GetConversationMessagesResult = {
  success: boolean;
  data?: {
    messages: UIMessage[];
  } | null;
  message?: string;
  details?: object | null;
};

export async function GetConversationMessagesAction(
  conversationId: string
): Promise<GetConversationMessagesResult> {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return {
        success: false,
        message: 'User is not authenticated',
        details: null,
      };
    }

    const conversation = await prisma.chatConversation.findFirst({
      where: {
        id: conversationId,
        userId: session.user.id,
      },
      select: { id: true },
    });

    if (!conversation) {
      return {
        success: false,
        message: 'Conversation not found',
        details: null,
      };
    }

    const messages = await prisma.chatMessage.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        role: true,
        parts: true,
      },
    });

    const uiMessages: UIMessage[] = messages.map((message) => ({
      id: message.id,
      role: message.role === ChatRole.USER ? 'user' : 'assistant',
      parts: message.parts as UIMessage['parts'],
    }));

    return {
      success: true,
      data: {
        messages: JSON.parse(JSON.stringify(uiMessages)),
      },
      message: 'Conversation messages loaded successfully',
    };
  } catch (error) {
    return handleActionErrorResponse(error);
  }
}
