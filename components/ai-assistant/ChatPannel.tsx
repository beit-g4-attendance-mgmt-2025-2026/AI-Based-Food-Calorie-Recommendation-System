'use client';

import ChatInput from '@/components/ai-assistant/ChatInput';
import ChatForm from '@/components/ChatForm';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { useEffect, useMemo, useRef, useState } from 'react';

import { GetConversationMessagesAction } from '@/lib/actions/GetConversationMessages.action';

type ChatPanelProps = {
  conversationId?: string;
};

const ChatPanel = ({ conversationId }: ChatPanelProps) => {
  const [historyState, setHistoryState] = useState<{
    conversationId: string | null;
    error: string | null;
  }>({ conversationId: null, error: null });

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

  const { messages, sendMessage, setMessages, status, error, stop } = useChat({
    transport,
  });
  const setMessagesRef = useRef(setMessages);

  useEffect(() => {
    setMessagesRef.current = setMessages;
  }, [setMessages]);

  useEffect(() => {
    if (!conversationId) return;

    let cancelled = false;

    GetConversationMessagesAction(conversationId)
      .then((result) => {
        if (cancelled) return;

        if (!result.success || !result.data) {
          setHistoryState({
            conversationId,
            error: result.message ?? 'Unable to load conversation history.',
          });
          return;
        }

        setMessagesRef.current(result.data.messages);
        setHistoryState({ conversationId, error: null });
      })
      .catch(() => {
        if (!cancelled) {
          setHistoryState({
            conversationId,
            error: 'Unable to load conversation history.',
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [conversationId]);

  const handleSend = (message: string) => {
    sendMessage({ text: message });
  };

  const isLoadingHistory = Boolean(
    conversationId && historyState.conversationId !== conversationId
  );
  const historyError =
    historyState.conversationId === conversationId ? historyState.error : null;
  const isLoading =
    isLoadingHistory || status === 'submitted' || status === 'streaming';

  return (
    <div className="flex h-full min-h-0 flex-col p-5">
      <div className="min-h-0 flex-1">
        {isLoadingHistory ? (
          <p className="p-4 text-center text-sm text-muted-foreground">
            Loading conversation…
          </p>
        ) : (
          <ChatForm messages={messages} />
        )}
      </div>

      {historyError && (
        <p className="px-4 py-2 text-sm text-destructive">{historyError}</p>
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
