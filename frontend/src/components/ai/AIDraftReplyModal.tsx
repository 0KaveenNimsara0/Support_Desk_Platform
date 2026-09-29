import React, { useState } from 'react';
import { Sparkles, Copy, Check, ArrowRight } from 'lucide-react';
import { aiApi } from '../../api';
import { useToast } from '../../hooks';
import { Button, Modal, Textarea } from '../common';

interface AIDraftReplyModalProps {
  isOpen: boolean;
  onClose: () => void;
  ticketId: number;
  onInsertDraft: (draftText: string) => void;
}

export const AIDraftReplyModal: React.FC<AIDraftReplyModalProps> = ({
  isOpen,
  onClose,
  ticketId,
  onInsertDraft,
}) => {
  const { error, success } = useToast();
  const [draft, setDraft] = useState('');
  const [modelName, setModelName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasCopied, setHasCopied] = useState(false);

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const data = await aiApi.generateDraftReply(ticketId);
      setDraft(data.draft_reply);
      setModelName(data.model_name);
      success('AI draft reply generated from Knowledge Base context.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to draft reply';
      error(msg, 'AI Draft Error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft);
      setHasCopied(true);
      setTimeout(() => setHasCopied(false), 2000);
      success('Copied draft reply to clipboard.');
    } catch {
      error('Failed to copy to clipboard.');
    }
  };

  const handleApply = () => {
    if (!draft.trim()) return;
    onInsertDraft(draft);
    success('Draft reply inserted into message editor.');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="AI Draft Reply Assistant"
      description="Leverages relevant Knowledge Base articles to generate a contextual response."
      maxWidth="lg"
      footer={
        <div className="flex items-center justify-between w-full">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopy}
            disabled={!draft}
            icon={hasCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          >
            {hasCopied ? 'Copied' : 'Copy'}
          </Button>

          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleApply}
              disabled={!draft.trim()}
              icon={<ArrowRight className="w-3.5 h-3.5" />}
              iconPosition="right"
              className="bg-slate-900 hover:bg-black text-white"
            >
              Insert into Message
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-500 font-medium">
            Review and edit the draft below before sending it to the customer.
          </p>
          <Button
            type="button"
            size="sm"
            onClick={handleGenerate}
            isLoading={isLoading}
            icon={<Sparkles className="w-3.5 h-3.5" />}
            className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            {draft ? 'Regenerate Draft' : 'Generate Draft'}
          </Button>
        </div>

        <Textarea
          placeholder="Click 'Generate Draft' above to automatically craft a response based on knowledge base articles..."
          rows={9}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="text-sm font-sans"
        />

        {modelName && (
          <p className="text-[11px] text-slate-400">
            Drafted with model: <span className="font-mono text-slate-600">{modelName}</span>
          </p>
        )}
      </div>
    </Modal>
  );
};
