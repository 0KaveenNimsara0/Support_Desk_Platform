import React from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Clock, User as UserIcon } from 'lucide-react';
import type { Ticket } from '../../types';
import { Badge } from '../common';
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
      className="block bg-white rounded-xl border border-slate-200/90 hover:border-blue-400/80 hover:shadow-md transition-all duration-200 p-5 group"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
            #{ticket.ticket_id}
          </span>
          <Badge
            bg={statusStyle.bg}
            text={statusStyle.text}
            border={statusStyle.border}
            dotColor={statusStyle.dot}
            size="sm"
          >
            {ticket.status_name}
          </Badge>
          <Badge
            bg={priorityStyle.bg}
            text={priorityStyle.text}
            border={priorityStyle.border}
            dotColor={priorityStyle.dot}
            size="sm"
          >
            {ticket.priority_name}
          </Badge>
          <span className="text-xs font-medium text-slate-500 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md">
            {ticket.category_name}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <Clock className="w-3.5 h-3.5" />
          <span>{formatDate(ticket.created_at)}</span>
        </div>
      </div>

      <h4 className="text-base font-semibold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1 mb-1.5">
        {ticket.title}
      </h4>

      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
        {ticket.description}
      </p>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <UserIcon className="w-3.5 h-3.5 text-slate-400" />
          <span>Customer: <strong className="text-slate-700 font-medium">{ticket.customer_name}</strong></span>
        </div>

        <div className="flex items-center gap-4">
          {ticket.assigned_to_name && (
            <span className="hidden sm:inline text-slate-500">
              Assigned to: <strong className="text-slate-700 font-medium">{ticket.assigned_to_name}</strong>
            </span>
          )}
          <div className="flex items-center gap-1 text-slate-500">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{ticket.messages ? ticket.messages.length : 0}</span>
          </div>
        </div>
      </div>
    </Link>
  );
};
