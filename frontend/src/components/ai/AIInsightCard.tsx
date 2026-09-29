import React, { useState } from 'react';
import {
  Sparkles,
  Bot,
  Check,
  RotateCw,
  Lightbulb,
  HeartHandshake,
  AlertCircle,
} from 'lucide-react';
import type { AIAnalyzeResult, Ticket } from '../../types';
import { aiApi } from '../../api';
import { useToast, useLookup } from '../../hooks';
import { Button, Badge } from '../common';
import { formatDate, getSentimentStyle, getPriorityStyle } from '../../utils';

interface AIInsightCardProps {
  ticket: Ticket;
  onApplyCategory?: (categoryId: number) => Promise<void>;
  onApplyPriority?: (priorityId: number) => Promise<void>;
}

export const AIInsightCard: React.FC<AIInsightCardProps> = ({
  ticket,
  onApplyCategory,
  onApplyPriority,
}) => {
  const { error, success } = useToast();
  const { categories, priorities } = useLookup();

  const [insight, setInsight] = useState<AIAnalyzeResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [applyingCategory, setApplyingCategory] = useState(false);
  const [applyingPriority, setApplyingPriority] = useState(false);

  const handleAnalyze = async () => {
    setIsLoading(true);
    try {
      const data = await aiApi.analyzeTicket(ticket.ticket_id);
      setInsight(data);
      success('AI analysis generated successfully.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'AI analysis failed';
      error(msg, 'AI Service');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyCategory = async () => {
    if (!insight?.suggested_category || !onApplyCategory) return;
    const cat = categories.find(
      (c) => c.category_name.toLowerCase() === insight.suggested_category?.toLowerCase()
    );
    if (!cat) {
      error(`Category "${insight.suggested_category}" not found in system.`);
      return;
    }
    setApplyingCategory(true);
    try {
      await onApplyCategory(cat.category_id);
      success(`Ticket category updated to ${cat.category_name}.`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to apply category';
      error(msg);
    } finally {
      setApplyingCategory(false);
    }
  };

  const handleApplyPriority = async () => {
    if (!insight?.suggested_priority || !onApplyPriority) return;
    const pri = priorities.find(
      (p) => p.priority_name.toLowerCase() === insight.suggested_priority?.toLowerCase()
    );
    if (!pri) {
      error(`Priority "${insight.suggested_priority}" not found in system.`);
      return;
    }
    setApplyingPriority(true);
    try {
      await onApplyPriority(pri.priority_id);
      success(`Ticket priority updated to ${pri.priority_name}.`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to apply priority';
      error(msg);
    } finally {
      setApplyingPriority(false);
    }
  };

  const sentimentStyle = insight?.sentiment ? getSentimentStyle(insight.sentiment) : null;
  const suggestedPriStyle = insight?.suggested_priority ? getPriorityStyle(insight.suggested_priority) : null;

  return (
    <div className="bg-gradient-to-br from-indigo-50/50 via-white to-blue-50/40 rounded-2xl border border-indigo-100/80 shadow-xs p-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-indigo-100/70">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-xs">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              AI Ticket Copilot
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.2 rounded-sm bg-indigo-100 text-indigo-700">
                Advisory
              </span>
            </h4>
            <p className="text-[11px] text-slate-500">
              Assists support triage with automated classification & insights
            </p>
          </div>
        </div>

        <Button
          variant={insight ? 'outline' : 'primary'}
          size="sm"
          onClick={handleAnalyze}
          isLoading={isLoading}
          icon={insight ? <RotateCw className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
          className={insight ? 'text-xs border-indigo-200' : 'text-xs bg-indigo-600 hover:bg-indigo-700 text-white'}
        >
          {insight ? 'Re-analyze' : 'Analyze Ticket'}
        </Button>
      </div>

      {!insight && !isLoading && (
        <div className="text-center py-6 px-4 bg-white/70 rounded-xl border border-dashed border-indigo-200/80">
          <Lightbulb className="w-8 h-8 text-indigo-400 mx-auto mb-2" />
          <p className="text-xs font-semibold text-slate-700 mb-1">
            No AI analysis has been generated yet for this ticket.
          </p>
          <p className="text-[11px] text-slate-500 max-w-sm mx-auto mb-3">
            Click &ldquo;Analyze Ticket&rdquo; to evaluate customer sentiment, summarize the problem, and suggest classification.
          </p>
        </div>
      )}

      {insight && (
        <div className="space-y-4">
          {/* Summary Box */}
          {insight.summary && (
            <div className="bg-white rounded-xl border border-indigo-100 p-3.5 shadow-2xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 mb-1 block">
                Issue Summary
              </span>
              <p className="text-xs text-slate-700 leading-relaxed font-medium">
                {insight.summary}
              </p>
            </div>
          )}

          {/* Suggestions Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Suggested Category */}
            <div className="bg-white rounded-xl border border-slate-200/80 p-3 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-medium text-slate-400 block mb-1">Suggested Category</span>
                <span className="text-xs font-bold text-slate-800">
                  {insight.suggested_category || 'N/A'}
                </span>
              </div>
              {insight.suggested_category &&
                insight.suggested_category.toLowerCase() !== ticket.category_name.toLowerCase() && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleApplyCategory}
                    isLoading={applyingCategory}
                    icon={<Check className="w-3 h-3" />}
                    className="mt-2 text-[11px] py-1 h-7 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border-indigo-200"
                  >
                    Accept
                  </Button>
                )}
            </div>

            {/* Suggested Priority */}
            <div className="bg-white rounded-xl border border-slate-200/80 p-3 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-medium text-slate-400 block mb-1">Suggested Priority</span>
                {suggestedPriStyle ? (
                  <Badge
                    bg={suggestedPriStyle.bg}
                    text={suggestedPriStyle.text}
                    border={suggestedPriStyle.border}
                    dotColor={suggestedPriStyle.dot}
                    size="sm"
                  >
                    {insight.suggested_priority}
                  </Badge>
                ) : (
                  <span className="text-xs font-bold text-slate-800">
                    {insight.suggested_priority || 'N/A'}
                  </span>
                )}
              </div>
              {insight.suggested_priority &&
                insight.suggested_priority.toLowerCase() !== ticket.priority_name.toLowerCase() && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleApplyPriority}
                    isLoading={applyingPriority}
                    icon={<Check className="w-3 h-3" />}
                    className="mt-2 text-[11px] py-1 h-7 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border-indigo-200"
                  >
                    Accept
                  </Button>
                )}
            </div>

            {/* Sentiment */}
            <div className="bg-white rounded-xl border border-slate-200/80 p-3 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-medium text-slate-400 block mb-1">Customer Sentiment</span>
                {sentimentStyle ? (
                  <Badge
                    bg={sentimentStyle.bg}
                    text={sentimentStyle.text}
                    border={sentimentStyle.border}
                    dotColor={sentimentStyle.dot}
                    size="sm"
                  >
                    <HeartHandshake className="w-3 h-3 mr-0.5 inline" />
                    {insight.sentiment}
                  </Badge>
                ) : (
                  <span className="text-xs font-bold text-slate-800">
                    {insight.sentiment || 'N/A'}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Rationale / Reason */}
          {insight.suggestion_reason && (
            <div className="bg-indigo-50/40 rounded-xl border border-indigo-100 p-3 text-xs text-slate-600 leading-relaxed">
              <strong className="font-semibold text-slate-800 mr-1">Rationale:</strong>
              {insight.suggestion_reason}
            </div>
          )}

          {/* Disclaimer & Footer */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 text-[11px] text-slate-400">
            <div className="flex items-center gap-1">
              <AlertCircle className="w-3 h-3 text-amber-500" />
              <span>AI suggestions are advisory and require human confirmation.</span>
            </div>
            {insight.created_at && (
              <div>
                Generated {formatDate(insight.created_at)}
                {insight.model_name && ` (${insight.model_name})`}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
