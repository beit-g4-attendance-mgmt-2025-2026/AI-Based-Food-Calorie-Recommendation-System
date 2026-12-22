'use client';

import * as React from 'react';

import ChatPanel from '@/components/ai-assistant/ChatPannel';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import { useIsMobile } from '@/hooks/use-mobile';
import { CreateConversationAction } from '@/lib/actions/CreateConversation.action';
import { MessageCircle } from 'lucide-react';

export function DrawerCard() {
  const isMobile = useIsMobile();
  const [open, setOpen] = React.useState(false);
  const [conversationId, setConversationId] = React.useState<string | null>(
    null
  );
  const [isCreating, setIsCreating] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleOpenChange = async (nextOpen: boolean) => {
    if (!nextOpen) {
      setOpen(false);
      return;
    }

    setOpen(true);
    setError(null);

    // Reuse current conversation
    if (conversationId) return;

    // Prevent duplicate creation
    if (isCreating) return;

    setIsCreating(true);

    try {
      const result = await CreateConversationAction();

      if (!result.success || !result.data?.conversation) {
        setError(result.message ?? 'Unable to create conversation.');
        return;
      }

      setConversationId(result.data.conversation.id);
    } catch (error) {
      console.error('Conversation Creation Error:', error);
      setError('Unable to create conversation. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Drawer
      open={open}
      onOpenChange={handleOpenChange}
      direction={isMobile ? 'bottom' : 'right'}
    >
      <DrawerTrigger asChild>
        <Button
          size="icon"
          variant={'outline'}
          className="fixed bottom-6 right-6 z-50 size-14 rounded-full shadow-lg cursor-pointer bg-[#56da2b] text-white font-semibold hover:bg-[#a1ee87]"
        >
          <MessageCircle className="size-6" />
        </Button>
      </DrawerTrigger>

      <DrawerContent forceMount className="h-[90dvh]">
        <DrawerHeader>
          <DrawerTitle>AI Assistant</DrawerTitle>
          <DrawerDescription>
            Ask anything about your nutrition.
          </DrawerDescription>
        </DrawerHeader>

        <div className="flex min-h-0 flex-1 flex-col">
          {isCreating && (
            <p className="p-4 text-center text-sm text-muted-foreground">
              Creating conversation...
            </p>
          )}

          {error && (
            <div className="flex flex-col items-center gap-3 p-4">
              <p className="text-sm text-destructive">{error}</p>

              <Button
                variant="outline"
                size="sm"
                onClick={() => handleOpenChange(true)}
              >
                Try again
              </Button>
            </div>
          )}

          {conversationId && !isCreating && !error && (
            <ChatPanel key={conversationId} conversationId={conversationId} />
          )}
        </div>

        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant="outline">Close</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
