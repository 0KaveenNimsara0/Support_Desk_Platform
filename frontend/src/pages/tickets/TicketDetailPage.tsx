import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  User as UserIcon,
  Edit,
  Sparkles,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';
import { ticketApi } from '../../api';
import type { Ticket, TicketUpdatePayload } from '../../types';
import { useAuth, useToast } from '../../hooks';
import { Button, Card, Badge, Spinner } from '../../components/common';
import {
  MessageThread,
  SendMessageForm,
  UpdateTicketModal,
} from '../../components/tickets';
import { AIInsightCard, AIDraftReplyModal } from '../../components/ai';
import { formatDate, getPriorityStyle, getStatusStyle } from '../../utils';

export const TicketDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const ticketId = Number(id);

  const { isStaff } = useAuth();
  const { error, success } = useToast();

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isAiDraftModalOpen, setIsAiDraftModalOpen] = useState(false);
  const [draftReplyText, setDraftReplyText] = useState('');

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
    fetchTicket();
  }, [fetchTicket]);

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
      setDraftReplyText('');
      success('Message posted.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to post message';
      error(msg);
      throw err;
    }
  };

  if (isLoading || !ticket) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" className="text-blue-600" />
        <p className="text-xs text-slate-500 font-medium">Loading ticket details...</p>
      </div>
    );
  }

  const statusStyle = getStatusStyle(ticket.status_name);
  const priorityStyle = getPriorityStyle(ticket.priority_name);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Breadcrumb & Action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Link
          to="/tickets"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to tickets
        </Link>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchTicket}
            icon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh
          </Button>

          {isStaff && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsUpdateModalOpen(true)}
                icon={<Edit className="w-3.5 h-3.5" />}
              >
                Update Properties
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsAiDraftModalOpen(true)}
                icon={<Sparkles className="w-3.5 h-3.5" />}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                AI Draft Reply
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Ticket Header & Metadata Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                Ticket #{ticket.ticket_id}
              </span>
              <Badge
                bg={statusStyle.bg}
                text={statusStyle.text}
                border={statusStyle.border}
                dotColor={statusStyle.dot}
              >
                {ticket.status_name}
              </Badge>
              <Badge
                bg={priorityStyle.bg}
                text={priorityStyle.text}
                border={priorityStyle.border}
                dotColor={priorityStyle.dot}
              >
                {ticket.priority_name}
              </Badge>
              <span className="text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-full">
                {ticket.category_name}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 leading-snug">
              {ticket.title}
            </h1>
          </div>
        </div>

        {/* Metadata grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
          <div>
            <span className="text-[11px] text-slate-400 block font-medium">Customer</span>
            <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
              <UserIcon className="w-3 h-3 text-slate-400" />
              {ticket.customer_name}
            </span>
          </div>

          <div>
            <span className="text-[11px] text-slate-400 block font-medium">Assigned Agent</span>
            <span className="font-semibold text-slate-800 mt-0.5 block">
              {ticket.assigned_to_name || 'Unassigned'}
            </span>
          </div>

          <div>
            <span className="text-[11px] text-slate-400 block font-medium">Created</span>
            <span className="text-slate-700 flex items-center gap-1 mt-0.5">
              <Clock className="w-3 h-3 text-slate-400" />
              {formatDate(ticket.created_at)}
            </span>
          </div>

          <div>
            <span className="text-[11px] text-slate-400 block font-medium">Last Activity</span>
            <span className="text-slate-700 flex items-center gap-1 mt-0.5">
              <Clock className="w-3 h-3 text-slate-400" />
              {formatDate(ticket.updated_at)}
            </span>
          </div>
        </div>
      </div>

      {/* Ticket Initial Problem Description */}
      <Card title="Issue Description" className="border-slate-200/90">
        <div className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
          {ticket.description}
        </div>
      </Card>

      {/* AI Features (Only for Support / Admin) */}
      {isStaff && (
        <AIInsightCard
          ticket={ticket}
          onApplyCategory={(categoryId) => handleUpdateTicket({ category_id: categoryId })}
          onApplyPriority={(priorityId) => handleUpdateTicket({ priority_id: priorityId })}
        />
      )}

      {/* Conversation Thread */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-blue-600" />
            Conversation History ({ticket.messages ? ticket.messages.length : 0})
          </h3>
        </div>

        <MessageThread messages={ticket.messages || []} customerName={ticket.customer_name} />

        {/* Message Input Form */}
        <Card title="Add a Reply" className="border-slate-200/90">
          <SendMessageForm
            ticketStatus={ticket.status_name}
            onSendMessage={handleSendMessage}
            draftText={draftReplyText}
            onDraftTextChange={setDraftReplyText}
          />
        </Card>
      </div>

      {/* Support / Admin Update Modal */}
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
          onInsertDraft={(text) => {
            setDraftReplyText(text);
          }}
        />
      )}
    </div>
  );
};
