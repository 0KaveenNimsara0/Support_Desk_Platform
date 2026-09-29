import React, { useState } from 'react';
import { Send, Lock } from 'lucide-react';
import { Button, Textarea } from '../common';
import { useAuth } from '../../hooks';

interface SendMessageFormProps {
  ticketStatus: string;
  onSendMessage: (message: string) => Promise<void>;
  draftText?: string;
  onDraftTextChange?: (text: string) => void;
}

export const SendMessageForm: React.FC<SendMessageFormProps> = ({
  ticketStatus,
  onSendMessage,
  draftText,
  onDraftTextChange,
}) => {
  const { isCustomer } = useAuth();
  const [internalMessage, setInternalMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Controlled or uncontrolled message
  const message = draftText !== undefined ? draftText : internalMessage;
  const setMessage = onDraftTextChange ? onDraftTextChange : setInternalMessage;

  const isClosed = ticketStatus.toLowerCase() === 'closed';

  if (isCustomer && isClosed) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-100 p-4 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
        <Lock className="w-4 h-4 text-slate-400" />
        This ticket is closed. Replies are disabled for closed tickets.
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onSendMessage(message.trim());
      setMessage('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <Textarea
        placeholder="Type your message or response here..."
        rows={4}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        required
      />

      <div className="flex items-center justify-between">
        <p className="text-[11px] text-slate-400">
          Markdown and line breaks are preserved in messages.
        </p>

        <Button
          type="submit"
          variant="primary"
          size="sm"
          isLoading={isSubmitting}
          disabled={!message.trim()}
          icon={<Send className="w-3.5 h-3.5" />}
        >
          Send Message
        </Button>
      </div>
    </form>
  );
};
