'use client';

import ChatInput from '@/components/ai-assistant/ChatInput';
import ChatForm from '@/components/ChatForm';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { useMemo } from 'react';

type ChatPanelProps = {
  conversationId?: string;
};

const ChatPanel = ({ conversationId }: ChatPanelProps) => {
  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: '/api/chat',
        body: {
          conversationId,
        },
      }),
    [conversationId]
  );

  const { messages, sendMessage, status, error, stop } = useChat({
    transport,
  });

  const handleSend = (message: string) => {
    sendMessage({ text: message });
  };

  const isLoading = status === 'submitted' || status === 'streaming';

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1">
        <ChatForm messages={messages} />
      </div>

      {error && (
        <p className="px-4 py-2 text-sm text-destructive">{error.message}</p>
      )}

      <div className="border-t p-4">
        <ChatInput onSend={handleSend} disabled={isLoading} />

        {status === 'streaming' && (
          <button
            type="button"
            onClick={stop}
            className="mt-2 text-xs text-muted-foreground"
          >
            Stop generating
          </button>
        )}
      </div>
    </div>
  );
};

export default ChatPanel;
