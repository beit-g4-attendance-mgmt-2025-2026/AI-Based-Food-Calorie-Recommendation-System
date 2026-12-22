'use client';

import * as React from 'react';

import ChatForm from '@/components/ChatForm';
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
import { MessageCircle } from 'lucide-react';

export function DrawerCard() {
  const isMobile = useIsMobile();
  const [open, setOpen] = React.useState(false);

  return (
    <Drawer
      open={open}
      onOpenChange={setOpen}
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

      <DrawerContent className="h-[90dvh]">
        <DrawerHeader>
          <DrawerTitle>AI Assistant</DrawerTitle>
          <DrawerDescription>
            Ask anything about your nutrition.
          </DrawerDescription>
        </DrawerHeader>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <ChatForm
            messages={[
              {
                id: '1',
                role: 'user',
                content: 'Hello, have a great day!',
              },
              {
                id: '2',
                role: 'assistant',
                content: 'Hello! How can I help you with your nutrition today?',
              },
            ]}
          />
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
