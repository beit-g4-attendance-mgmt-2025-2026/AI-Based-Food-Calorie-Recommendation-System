'use client';

import { Bubble, BubbleContent } from '@/components/ui/bubble';
import { Message, MessageContent } from '@/components/ui/message';
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '@/components/ui/message-scroller';
import type { UIMessage } from 'ai';

type ChatFormProps = {
  messages?: UIMessage[];
};

const ChatForm = ({ messages }: ChatFormProps) => {
  return (
    <MessageScrollerProvider autoScroll>
      <MessageScroller className="h-full">
        <MessageScrollerViewport>
          <MessageScrollerContent>
            {messages?.map((message) => {
              if (message.role !== 'user' && message.role !== 'assistant') {
                return null;
              }

              const content = message.parts
                .filter((part) => part.type === 'text')
                .map((part) => part.text)
                .join('');

              return (
                <MessageScrollerItem
                  key={message.id}
                  messageId={message.id}
                  scrollAnchor
                >
                  <Message align={message.role === 'user' ? 'end' : 'start'}>
                    <MessageContent>
                      <Bubble
                        align={message.role === 'user' ? 'end' : 'start'}
                        variant={message.role === 'user' ? 'default' : 'tinted'}
                      >
                        <BubbleContent>{content}</BubbleContent>
                      </Bubble>
                    </MessageContent>
                  </Message>
                </MessageScrollerItem>
              );
            })}
          </MessageScrollerContent>
        </MessageScrollerViewport>

        <MessageScrollerButton />
      </MessageScroller>
    </MessageScrollerProvider>
  );
};

export default ChatForm;
