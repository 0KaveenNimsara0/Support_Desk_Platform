import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  User as UserIcon,
  Edit,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { ticketApi } from '../../api';
import type { Ticket, TicketUpdatePayload } from '../../types';
import { useAuth, useToast } from '../../hooks';
import { Spinner } from '../../components/common';
import {
  MessageThread,
  SendMessageForm,
  UpdateTicketModal,
} from '../../components/tickets';
import { AIInsightCard, AIDraftReplyModal } from '../../components/ai';
import { adminApi } from '../../api/adminApi';
import { formatDate, getPriorityStyle, getStatusStyle } from '../../utils';
import type { SupportAgentOption } from '../../types';

export const TicketDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const ticketId = Number(id);

  const { isStaff, isAdmin, user } = useAuth();
  const { error, success } = useToast();

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isAiDraftModalOpen, setIsAiDraftModalOpen] = useState(false);
  const [draftReplyText, setDraftReplyText] = useState('');
  const [supportAgents, setSupportAgents] = useState<SupportAgentOption[]>([]);
  const [hasLoadedAgents, setHasLoadedAgents] = useState(false);
  const [isAssigningAgent, setIsAssigningAgent] = useState(false);
  const isLoadingAgents = isAdmin && !hasLoadedAgents;

  const fetchTicket = useCallback(async () => {
    if (!ticketId || isNaN(ticketId)) {
      navigate('/tickets');
      return;
    }
    setIsLoading(true);
    try {
      const data = await ticketApi.getTicketById(ticketId);
      setTicket(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load ticket details';
      error(msg);
      navigate('/tickets');
    } finally {
      setIsLoading(false);
    }
  }, [ticketId, navigate, error]);

  useEffect(() => {
    // This effect synchronizes remote data and its loading state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTicket();
  }, [fetchTicket]);

  useEffect(() => {
    if (!isAdmin) return;

    let cancelled = false;
    adminApi.getSupportAgents()
      .then((agents) => {
        if (!cancelled) setSupportAgents(agents);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          error(err instanceof Error ? err.message : 'Failed to load support agents');
        }
      })
      .finally(() => {
        if (!cancelled) setHasLoadedAgents(true);
      });

    return () => {
      cancelled = true;
    };
  }, [isAdmin, error]);

  const handleUpdateTicket = async (payload: TicketUpdatePayload) => {
    try {
      const updated = await ticketApi.updateTicket(ticketId, payload);
      setTicket(updated);
      success('Ticket properties updated successfully.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Update failed';
      error(msg);
      throw err;
    }
  };

  const handleAssignAgent = async (assignedTo: string) => {
    const nextAssignee = assignedTo || null;
    if (!ticket || nextAssignee === ticket.assigned_to) return;

    setIsAssigningAgent(true);
    try {
      const updated = await ticketApi.updateTicket(ticketId, { assigned_to: nextAssignee });
      setTicket(updated);
      success(nextAssignee ? 'Support agent assigned successfully.' : 'Ticket unassigned successfully.');
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Failed to update ticket assignment');
    } finally {
      setIsAssigningAgent(false);
    }
  };

  const handleSendMessage = async (message: string) => {
    try {
      const newMsg = await ticketApi.addMessage(ticketId, message);
      setTicket((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          messages: [...(prev.messages || []), newMsg],
          updated_at: newMsg.created_at,
        };
      });
      success('Reply sent successfully.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to send reply';
      error(msg);
      throw err;
    }
  };

  const handleApplyDraft = (text: string) => {
    setDraftReplyText(text);
    setIsAiDraftModalOpen(false);
    success('AI draft applied to composer.');
  };

  if (isLoading || !ticket) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" className="text-slate-900" />
        <p className="text-xs text-slate-400 font-medium">Loading ticket #{ticketId}...</p>
      </div>
    );
  }

  const statusStyle = getStatusStyle(ticket.status_name);
  const priorityStyle = getPriorityStyle(ticket.priority_name);

  return (
    <div className="w-full min-w-0 space-y-6">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          to="/tickets"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors group"
        >
          <div className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center group-hover:bg-slate-50">
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
          </div>
          <span>Back to Tickets</span>
        </Link>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={fetchTicket}
            className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh ticket"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          {isAdmin && (
            <div className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200 bg-white px-3">
              <span className="text-[11px] font-bold text-slate-600 whitespace-nowrap">Assigned agent</span>
              <select
                aria-label="Assigned support agent"
                value={ticket.assigned_to || ''}
                onChange={(event) => void handleAssignAgent(event.target.value)}
                disabled={isLoadingAgents || isAssigningAgent}
                className="max-w-44 bg-transparent text-xs font-semibold text-slate-800 outline-none disabled:cursor-not-allowed disabled:text-slate-400"
              >
                <option value="">Unassigned</option>
                {ticket.assigned_to &&
                  !supportAgents.some((agent) => agent.user_id === ticket.assigned_to) && (
                    <option value={ticket.assigned_to}>
                      {ticket.assigned_to_name || 'Current support agent'}
                    </option>
                  )}
                {supportAgents.map((agent) => (
                  <option key={agent.user_id} value={agent.user_id}>
                    {agent.name} ({agent.email})
                  </option>
                ))}
              </select>
            </div>
          )}

          {isStaff && (
            <>
              <button
                type="button"
                onClick={() => setIsUpdateModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-all shadow-2xs cursor-pointer"
              >
                <Edit className="w-3.5 h-3.5" />
                <span>Update Status</span>
              </button>

              <button
                type="button"
                onClick={() => setIsAiDraftModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Draft Reply</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Ticket Header & Metadata Card */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                Ticket #{ticket.ticket_id}
              </span>

              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${statusStyle.bg} ${statusStyle.text} border ${statusStyle.border}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                {ticket.status_name}
              </span>

              <span
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${priorityStyle.bg} ${priorityStyle.text} border ${priorityStyle.border}`}
              >
                {ticket.priority_name}
              </span>

              <span className="text-xs font-medium text-slate-600 bg-slate-50 border border-slate-100 px-3 py-1 rounded-full">
                {ticket.category_name}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 leading-snug">
              {ticket.title}
            </h1>
          </div>

          <div className="text-xs text-slate-400 flex items-center gap-1 shrink-0 pt-1">
            <Clock className="w-3.5 h-3.5" />
            <span>Opened {formatDate(ticket.created_at)}</span>
          </div>
        </div>

        {/* Customer & Assignment Meta */}
        <div className="flex items-center justify-between flex-wrap gap-4 pt-4 border-t border-slate-50 text-xs">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-bold text-[10px]">
                {ticket.customer_name ? ticket.customer_name.charAt(0).toUpperCase() : <UserIcon className="w-3 h-3" />}
              </div>
              <span className="text-slate-500">
                Customer: <strong className="text-slate-800 font-semibold">{ticket.customer_name}</strong>
              </span>
            </div>

            {ticket.assigned_to_name && (
              <span className="text-slate-400">
                Assigned: <strong className="text-slate-700 font-medium">{ticket.assigned_to_name}</strong>
              </span>
            )}
          </div>
        </div>

        {/* Ticket Description */}
        <div className="pt-2">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            Initial Issue Report
          </h4>
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-100 text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
            {ticket.description}
          </div>
        </div>
      </div>

      {/* AI Copilot Insights Card (Staff only) */}
      {isStaff && (
        <AIInsightCard
          ticket={ticket}
          onApplyCategory={async (catId) => {
            await handleUpdateTicket({ category_id: catId });
          }}
          onApplyPriority={async (prioId) => {
            await handleUpdateTicket({ priority_id: prioId });
          }}
        />
      )}

      {/* Message Thread */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-xs space-y-6">
        <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
          Conversation Thread ({ticket.messages ? ticket.messages.length : 0})
        </h3>

        <MessageThread messages={ticket.messages || []} customerName={ticket.customer_name} />

        {/* Send Reply Composer */}
        <div className="pt-4 border-t border-slate-100">
          {user?.role_name === 'Customer' && !user.email_verified ? (
            <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              Verify your email before replying.{' '}
              <Link to="/profile" className="font-bold underline underline-offset-2">
                Verify email
              </Link>
            </p>
          ) : (
            <SendMessageForm
              ticketStatus={ticket.status_name}
              onSendMessage={handleSendMessage}
              draftText={draftReplyText}
              onDraftTextChange={setDraftReplyText}
            />
          )}
        </div>
      </div>

      {/* Update Ticket Modal */}
      {isStaff && (
        <UpdateTicketModal
          isOpen={isUpdateModalOpen}
          onClose={() => setIsUpdateModalOpen(false)}
          ticket={ticket}
          onUpdate={handleUpdateTicket}
        />
      )}

      {/* AI Draft Reply Modal */}
      {isStaff && (
        <AIDraftReplyModal
          isOpen={isAiDraftModalOpen}
          onClose={() => setIsAiDraftModalOpen(false)}
          ticketId={ticket.ticket_id}
          onInsertDraft={handleApplyDraft}
        />
      )}
    </div>
  );
};
