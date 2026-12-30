'use client';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ArrowUp } from 'lucide-react';
import { FormEvent, useState } from 'react';

type ChatInputProps = {
  onSend: (message: string) => void;
  disabled?: boolean;
};

const ChatInput = ({ onSend, disabled = false }: ChatInputProps) => {
  const [input, setInput] = useState('');

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const message = input.trim();

    if (!message || disabled) return;

    onSend(message);
    setInput('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border bg-background p-3 shadow-sm"
    >
      <Textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Ask anything about your nutrition..."
        disabled={disabled}
        rows={2}
        className="max-h-32 min-h-12 resize-none border-0 shadow-none focus-visible:ring-0"
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            e.currentTarget.form?.requestSubmit();
          }
        }}
      />

      <div className="flex items-center justify-end pt-2">
        <Button
          type="submit"
          size="icon"
          variant={'outline'}
          aria-label="Send message"
          disabled={!input.trim() || disabled}
          className="rounded-full bg-white text-black cursor-pointer"
        >
          <ArrowUp className="size-5" aria-hidden="true" />
        </Button>
      </div>
    </form>
  );
};

export default ChatInput;
