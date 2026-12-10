import React from 'react';
import { User, Headphones, Clock } from 'lucide-react';
import type { TicketMessage } from '../../types';
import { formatDate } from '../../utils';
import { EmptyState } from '../common';

interface MessageThreadProps {
  messages: TicketMessage[];
  customerName: string;
}

export const MessageThread: React.FC<MessageThreadProps> = ({ messages, customerName }) => {
  if (!messages || messages.length === 0) {
    return (
      <EmptyState
        title="No messages yet"
        description="The conversation thread will appear here as updates are sent."
        className="my-6"
      />
    );
  }

  return (
    <div className="space-y-4 py-2">
      {messages.map((msg) => {
        const isCustomer = msg.sender_role === 'Customer' ||
          (msg.sender_role === 'Unknown' && msg.sender_name.toLowerCase() === customerName.toLowerCase());

        return (
          <div
            key={msg.message_id}
            className={`flex flex-col rounded-2xl border p-4 transition-all ${
              isCustomer
                ? 'bg-slate-50/80 border-slate-200/90 ml-0 mr-4 sm:mr-12'
                : 'bg-blue-50/50 border-blue-100 ml-4 sm:ml-12 mr-0'
            }`}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-slate-200/60">
              <div className="flex items-center gap-2">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                    isCustomer ? 'bg-slate-200 text-slate-700' : 'bg-blue-600 text-white'
                  }`}
                >
                  {isCustomer ? <User className="w-3.5 h-3.5" /> : <Headphones className="w-3.5 h-3.5" />}
                </div>
                <span className="text-xs font-semibold text-slate-800">{msg.sender_name}</span>
                <span
                  className={`text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-sm ${
                    isCustomer ? 'bg-slate-200/60 text-slate-600' : 'bg-blue-100 text-blue-700'
                  }`}
                >
                  {msg.sender_role === 'Unknown' ? (isCustomer ? 'Customer' : 'Staff') : msg.sender_role}
                </span>
              </div>

              <div className="flex items-center gap-1 text-[11px] text-slate-400">
                <Clock className="w-3 h-3" />
                <span>{formatDate(msg.created_at)}</span>
              </div>
            </div>

            {/* Message Body */}
            <div className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
              {msg.message}
            </div>
          </div>
        );
      })}
    </div>
  );
};
