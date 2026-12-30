'use client';

import ChatInput from '@/components/ai-assistant/ChatInput';
import ChatForm from '@/components/ChatForm';
import { Button } from '@/components/ui/button';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, type UIMessage } from 'ai';
import { Trash2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

type ChatPanelProps = {
  storageKey: string;
};

function isStoredMessage(value: unknown): value is UIMessage {
  if (!value || typeof value !== 'object') return false;

  const message = value as Partial<UIMessage>;

  return (
    typeof message.id === 'string' &&
    (message.role === 'user' || message.role === 'assistant') &&
    Array.isArray(message.parts)
  );
}

const ChatPanel = ({ storageKey }: ChatPanelProps) => {
  const [isRestored, setIsRestored] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: '/api/chat',
        body: () => ({
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        }),
      }),
    []
  );

  const { messages, sendMessage, setMessages, status, error, stop } = useChat({
    transport,
  });
  const setMessagesRef = useRef(setMessages);

  useEffect(() => {
    setMessagesRef.current = setMessages;
  }, [setMessages]);

  useEffect(() => {
    let cancelled = false;

    const restoreMessages = async () => {
      await Promise.resolve();
      if (cancelled) return;

      try {
        const storedMessages = window.sessionStorage.getItem(storageKey);

        if (!storedMessages) {
          setIsRestored(true);
          return;
        }

        const parsedMessages: unknown = JSON.parse(storedMessages);

        if (
          !Array.isArray(parsedMessages) ||
          !parsedMessages.every(isStoredMessage)
        ) {
          throw new Error('Invalid temporary chat data');
        }

        setMessagesRef.current(parsedMessages);
      } catch {
        window.sessionStorage.removeItem(storageKey);
        setStorageError('Your temporary chat could not be restored.');
      } finally {
        if (!cancelled) setIsRestored(true);
      }
    };

    void restoreMessages();

    return () => {
      cancelled = true;
    };
  }, [storageKey]);

  useEffect(() => {
    if (!isRestored) return;

    try {
      if (messages.length === 0) {
        window.sessionStorage.removeItem(storageKey);
      } else {
        window.sessionStorage.setItem(storageKey, JSON.stringify(messages));
      }
    } catch {
      // Browser storage can be unavailable in private or restricted contexts.
    }
  }, [isRestored, messages, storageKey]);

  const handleSend = (message: string) => {
    sendMessage({ text: message });
  };

  const isLoading =
    !isRestored || status === 'submitted' || status === 'streaming';

  const clearChat = () => {
    window.sessionStorage.removeItem(storageKey);
    setMessages([]);
    setStorageError(null);
  };

  return (
    <div className="flex h-full min-h-0 flex-col p-5">
      <div className="flex items-center justify-between gap-3 pb-3">
        <p className="text-sm text-muted-foreground">Temporary chat</p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={clearChat}
          disabled={!isRestored || messages.length === 0 || isLoading}
        >
          <Trash2 aria-hidden="true" />
          Clear chat
        </Button>
      </div>

      <div className="min-h-0 flex-1">
        {!isRestored ? (
          <p className="p-4 text-center text-sm text-muted-foreground">
            Restoring temporary chat…
          </p>
        ) : messages.length === 0 ? (
          <p className="p-4 text-center text-sm text-muted-foreground">
            Ask a nutrition question to start a temporary chat.
          </p>
        ) : (
          <ChatForm messages={messages} />
        )}
      </div>

      {storageError && (
        <p className="px-4 py-2 text-sm text-destructive">{storageError}</p>
      )}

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
