import React from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Clock, User as UserIcon, ArrowRight } from 'lucide-react';
import type { Ticket } from '../../types';
import { formatDate, getPriorityStyle, getStatusStyle } from '../../utils';

interface TicketCardProps {
  ticket: Ticket;
}

export const TicketCard: React.FC<TicketCardProps> = ({ ticket }) => {
  const statusStyle = getStatusStyle(ticket.status_name);
  const priorityStyle = getPriorityStyle(ticket.priority_name);

  return (
    <Link
      to={`/tickets/${ticket.ticket_id}`}
      className="block bg-white rounded-2xl sm:rounded-3xl border border-slate-100 hover:border-slate-200 hover:shadow-md transition-all duration-200 p-4 sm:p-5 group"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Left Column: ID, Status Badges, Title, Snippet */}
        <div className="flex-1 min-w-0 space-y-2">
          {/* Metadata badges row */}
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="font-mono font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
              #{ticket.ticket_id}
            </span>

            {/* Status Pill */}
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusStyle.bg} ${statusStyle.text} border ${statusStyle.border}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
              {ticket.status_name}
            </span>

            {/* Priority Pill */}
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${priorityStyle.bg} ${priorityStyle.text} border ${priorityStyle.border}`}
            >
              {ticket.priority_name}
            </span>

            {/* Category */}
            <span className="text-slate-500 font-medium bg-slate-50 border border-slate-100 px-2.5 py-0.5 rounded-full">
              {ticket.category_name}
            </span>

            {/* Timestamp */}
            <span className="inline-flex items-center gap-1 text-slate-400 ml-auto lg:ml-0">
              <Clock className="w-3 h-3" />
              <span>{formatDate(ticket.created_at)}</span>
            </span>
          </div>

          {/* Title & Preview */}
          <div>
            <h4 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-slate-700 transition-colors line-clamp-1">
              {ticket.title}
            </h4>
            <p className="text-xs text-slate-500 line-clamp-1 mt-0.5 leading-relaxed">
              {ticket.description}
            </p>
          </div>
        </div>

        {/* Right Column: People, Messages & Action Arrow */}
        <div className="flex items-center justify-between lg:justify-end gap-5 pt-3 lg:pt-0 border-t border-slate-50 lg:border-t-0 shrink-0 text-xs">
          {/* Customer / Assigned info */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-slate-600">
              <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 font-bold text-[10px]">
                {ticket.customer_name ? ticket.customer_name.charAt(0).toUpperCase() : <UserIcon className="w-3 h-3" />}
              </div>
              <span className="font-semibold truncate max-w-[120px]">{ticket.customer_name}</span>
            </div>

            {ticket.assigned_to_name && (
              <span className="hidden xl:inline text-slate-400">
                → <strong className="text-slate-700 font-medium">{ticket.assigned_to_name}</strong>
              </span>
            )}
          </div>

          {/* Messages count */}
          <div className="flex items-center gap-1 font-semibold text-slate-500 bg-slate-50 px-2.5 py-1 rounded-full border border-slate-100">
            <MessageSquare className="w-3 h-3 text-slate-400" />
            <span>{ticket.messages ? ticket.messages.length : 0}</span>
          </div>

          {/* Arrow Button that highlights on hover */}
          <div className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 group-hover:border-slate-900 group-hover:bg-slate-900 group-hover:text-white transition-all shadow-2xs">
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      </div>
    </Link>
  );
};
