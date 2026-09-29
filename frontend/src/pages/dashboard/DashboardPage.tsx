import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Bell,
  Plus,
  ArrowRight,
  MessageSquare,
  Ticket as TicketIcon,
  Sparkles,
  Layers,
  Clock,
} from 'lucide-react';
import { useAuth, useToast } from '../../hooks';
import { ticketApi } from '../../api';
import type { Ticket } from '../../types';
import { Spinner, EmptyState } from '../../components/common';
import { formatDate } from '../../utils';

export const DashboardPage: React.FC = () => {
  const { user, isCustomer } = useAuth();
  const { error } = useToast();

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [totalTickets, setTotalTickets] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'open' | 'in_progress' | 'resolved'>('all');

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      try {
        const ticketRes = await ticketApi.getTickets({ limit: 10 });
        setTickets(ticketRes.tickets);
        setTotalTickets(ticketRes.total);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Failed to load dashboard data';
        error(msg);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [error]);

  const openCount = tickets.filter((t) => t.status_name.toLowerCase() === 'open').length;
  const inProgressCount = tickets.filter((t) => t.status_name.toLowerCase() === 'in progress').length;

  const filteredTickets = tickets.filter((t) => {
    const s = t.status_name.toLowerCase();
    if (activeTab === 'open') return s === 'open';
    if (activeTab === 'in_progress') return s === 'in progress';
    if (activeTab === 'resolved') return s === 'resolved' || s === 'closed';
    return true;
  });

  const spotlightTicket = tickets[0] || null;

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" className="text-black" />
        <p className="text-xs text-slate-500 font-medium">Loading support dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 1. Top Header Row matching Reference Screenshot */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] tracking-tight">
            Support Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-medium mt-0.5">
            Welcome, {user?.name}!
          </p>
        </div>

        {/* Top Right Action Controls */}
        <div className="flex items-center gap-3">
          <Link
            to="/tickets"
            className="w-10 h-10 rounded-full border border-slate-200/90 flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors"
            title="Search tickets"
          >
            <Search className="w-4 h-4" />
          </Link>

          <button
            type="button"
            className="w-10 h-10 rounded-full border border-slate-200/90 flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors relative"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-rose-500" />
          </button>

          {isCustomer ? (
            <Link to="/tickets/new">
              <button
                type="button"
                className="bg-black hover:bg-slate-800 text-white text-xs font-semibold px-5 py-2.5 rounded-full flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add New</span>
              </button>
            </Link>
          ) : (
            <Link to="/tickets">
              <button
                type="button"
                className="bg-black hover:bg-slate-800 text-white text-xs font-semibold px-5 py-2.5 rounded-full flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Manage Tickets</span>
              </button>
            </Link>
          )}
        </div>
      </div>

      {/* 2. Top 3 Pastel Stat Cards with Mini Bar Charts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Warm Amber / Cream */}
        <div className="bg-[#fef3dc] rounded-3xl p-6 flex flex-col justify-between min-h-[175px] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">Total Tickets</span>
            {/* Stacked user avatars */}
            <div className="flex -space-x-1.5 overflow-hidden items-center">
              <span className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-slate-800 text-white font-bold text-[9px] flex items-center justify-center">
                TC
              </span>
              <span className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-amber-600 text-white font-bold text-[9px] flex items-center justify-center">
                TS
              </span>
              <span className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-slate-300 text-slate-700 font-bold text-[9px] flex items-center justify-center">
                25+
              </span>
            </div>
          </div>

          <div className="text-3xl font-extrabold text-[#0f172a] my-2">
            {totalTickets}
          </div>

          <div className="flex items-end justify-between">
            {/* Mini Bar Chart */}
            <div className="flex items-end gap-1.5 h-8">
              <div className="w-2.5 bg-black rounded-full h-4" />
              <div className="w-2.5 bg-amber-500 rounded-full h-6" />
              <div className="w-2.5 bg-black rounded-full h-5" />
              <div className="w-2.5 bg-amber-400 rounded-full h-8" />
              <div className="w-2.5 bg-amber-300 rounded-full h-5" />
              <div className="w-2.5 bg-black rounded-full h-7" />
              <div className="w-2.5 bg-amber-400 rounded-full h-6" />
            </div>

            <div className="text-[11px] font-semibold text-slate-700 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-black" />
              <span>45% Active</span>
            </div>
          </div>
        </div>

        {/* Card 2: Soft Salmon / Coral */}
        <div className="bg-[#feebe7] rounded-3xl p-6 flex flex-col justify-between min-h-[175px] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">Open & In Progress</span>
            <button
              type="button"
              className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-slate-800 shadow-xs hover:bg-slate-50 transition-colors"
              title="Quick Triage"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="text-3xl font-extrabold text-[#0f172a] my-2">
            {openCount + inProgressCount}
          </div>

          <div className="flex items-end justify-between">
            {/* Mini Bar Chart */}
            <div className="flex items-end gap-1.5 h-8">
              <div className="w-2.5 bg-black rounded-full h-7" />
              <div className="w-2.5 bg-rose-400 rounded-full h-4" />
              <div className="w-2.5 bg-rose-500 rounded-full h-6" />
              <div className="w-2.5 bg-black rounded-full h-8" />
              <div className="w-2.5 bg-rose-400 rounded-full h-5" />
              <div className="w-2.5 bg-black rounded-full h-7" />
            </div>

            <div className="text-[11px] font-semibold text-slate-700 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-black" />
              <span>Needs Triage</span>
            </div>
          </div>
        </div>

        {/* Card 3: Mint / Sage with Abstract Artistic Vector Line Nodes */}
        <div className="bg-[#eaf7ee] rounded-3xl p-6 flex flex-col justify-between min-h-[175px] shadow-xs relative overflow-hidden">
          <div className="relative z-10">
            <span className="text-xs font-medium text-emerald-800 block mb-1">
              AI Copilot Insights
            </span>
            <h3 className="text-lg font-extrabold text-[#0f172a] leading-tight">
              Smart Triage
            </h3>
            <p className="text-xs text-slate-600 mt-2 max-w-[190px] leading-relaxed">
              Auto category, priority & sentiment suggestions with Knowledge Base integration.
            </p>
          </div>

          {/* Abstract Line Nodes Graphic matching the 3rd card in reference */}
          <svg
            className="absolute right-0 top-0 bottom-0 w-36 h-full pointer-events-none"
            viewBox="0 0 140 180"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M70 0 C40 60 100 120 70 180"
              stroke="#22c55e"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.8"
            />
            <path
              d="M100 0 C60 50 120 130 90 180"
              stroke="#0f172a"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.85"
            />
            <path
              d="M120 20 C90 70 130 110 110 180"
              stroke="#86efac"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            {/* Dark solid node circle */}
            <circle cx="70" cy="95" r="14" fill="#0f172a" />
            <circle cx="106" cy="135" r="5" fill="#0f172a" />
          </svg>
        </div>
      </div>

      {/* 3. Middle Section: Queue Overview & Floating Spotlight Card */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#0f172a] tracking-tight">
            Ticket Queue &amp; AI Spotlight
          </h2>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 bg-slate-100/80 p-1 rounded-full text-xs">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1 rounded-full font-semibold transition-all cursor-pointer ${
                activeTab === 'all' ? 'bg-black text-white shadow-xs' : 'text-slate-600 hover:text-black'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setActiveTab('open')}
              className={`px-3 py-1 rounded-full font-semibold transition-all cursor-pointer ${
                activeTab === 'open' ? 'bg-black text-white shadow-xs' : 'text-slate-600 hover:text-black'
              }`}
            >
              Open
            </button>
            <button
              onClick={() => setActiveTab('in_progress')}
              className={`px-3 py-1 rounded-full font-semibold transition-all cursor-pointer ${
                activeTab === 'in_progress' ? 'bg-black text-white shadow-xs' : 'text-slate-600 hover:text-black'
              }`}
            >
              In Progress
            </button>
            <button
              onClick={() => setActiveTab('resolved')}
              className={`px-3 py-1 rounded-full font-semibold transition-all cursor-pointer ${
                activeTab === 'resolved' ? 'bg-black text-white shadow-xs' : 'text-slate-600 hover:text-black'
              }`}
            >
              Resolved
            </button>
          </div>
        </div>

        {/* Visual Map/Radar Area with Floating Black Spotlight Card */}
        <div className="w-full bg-[#f8fafc] border border-slate-200/90 rounded-3xl p-6 sm:p-8 relative min-h-[220px] flex items-center justify-center overflow-hidden">
          {/* Subtle background route/radar map paths */}
          <svg className="absolute inset-0 w-full h-full opacity-35 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
            <line x1="10%" y1="20%" x2="90%" y2="80%" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="6 6" />
            <line x1="20%" y1="80%" x2="80%" y2="20%" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="6 6" />
            <circle cx="20%" cy="35%" r="16" fill="#86efac" opacity="0.6" />
            <circle cx="82%" cy="65%" r="18" fill="#fca5a5" opacity="0.6" />
            <circle cx="75%" cy="25%" r="12" fill="#93c5fd" opacity="0.6" />
          </svg>

          {/* Floating Spotlight Card matching reference UI */}
          {spotlightTicket ? (
            <Link
              to={`/tickets/${spotlightTicket.ticket_id}`}
              className="relative z-10 bg-black text-white rounded-2xl p-4 sm:p-5 shadow-2xl max-w-md w-full border border-slate-800 hover:scale-[1.02] transition-transform duration-200 block"
            >
              <div className="flex items-center justify-between gap-3 mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/20 text-blue-200 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-blue-400" />
                  Latest Spotlight
                </span>
                <span className="text-xs font-mono text-slate-400">
                  #{spotlightTicket.ticket_id}
                </span>
              </div>

              <h4 className="text-sm font-bold text-white line-clamp-1 mb-1">
                {spotlightTicket.title}
              </h4>
              <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed mb-3">
                {spotlightTicket.description}
              </p>

              <div className="flex items-center justify-between text-xs text-slate-300 pt-2 border-t border-slate-800">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    {spotlightTicket.status_name}
                  </span>
                  <span className="text-slate-400">|</span>
                  <span>{spotlightTicket.priority_name}</span>
                </div>
                <span className="text-blue-400 font-semibold text-xs flex items-center gap-1 hover:underline">
                  View Detail <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ) : (
            <div className="text-xs text-slate-400">No active tickets to spotlight.</div>
          )}
        </div>
      </div>

      {/* 4. Bottom Section: Clean Table Rows matching bottom property rows */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#0f172a]">
            Active Support Queue ({filteredTickets.length})
          </h3>
          <Link
            to="/tickets"
            className="text-xs font-semibold text-slate-500 hover:text-black flex items-center gap-1 transition-colors"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {filteredTickets.length === 0 ? (
          <EmptyState
            title="No tickets match this filter"
            description="All tickets in this category have been processed or none exist yet."
            className="bg-white rounded-2xl"
          />
        ) : (
          <div className="space-y-2">
            {filteredTickets.map((ticket) => {
              const statusLower = ticket.status_name.toLowerCase();
              let dotColor = 'bg-slate-400';
              if (statusLower === 'open') dotColor = 'bg-rose-500';
              else if (statusLower === 'in progress') dotColor = 'bg-blue-500';
              else if (statusLower === 'resolved' || statusLower === 'closed') dotColor = 'bg-emerald-500';

              return (
                <Link
                  key={ticket.ticket_id}
                  to={`/tickets/${ticket.ticket_id}`}
                  className="bg-white hover:bg-slate-50/80 border border-slate-100 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-150 group"
                >
                  {/* Left: Thumbnail & Title */}
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-800 font-bold text-xs shrink-0 group-hover:bg-black group-hover:text-white transition-colors">
                      <TicketIcon className="w-5 h-5" />
                    </div>

                    <div className="min-w-0">
                      <h4 className="text-xs sm:text-sm font-bold text-[#0f172a] truncate group-hover:text-blue-600 transition-colors">
                        {ticket.title}
                      </h4>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">
                        Customer: <span className="text-slate-600 font-medium">{ticket.customer_name}</span> &bull; {ticket.category_name}
                      </p>
                    </div>
                  </div>

                  {/* Right metadata columns matching reference row items */}
                  <div className="flex items-center justify-between sm:justify-end gap-6 text-xs text-slate-600 shrink-0">
                    {/* Status Dot with Label */}
                    <div className="flex items-center gap-1.5 font-medium">
                      <span className={`w-2 h-2 rounded-full ${dotColor}`} />
                      <span>{ticket.status_name}</span>
                    </div>

                    {/* Priority */}
                    <div className="hidden md:flex items-center gap-1 font-medium text-slate-700">
                      <span>{ticket.priority_name}</span>
                    </div>

                    {/* Message Count */}
                    <div className="flex items-center gap-1 text-slate-400">
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{ticket.messages ? ticket.messages.length : 0}</span>
                    </div>

                    {/* Date */}
                    <div className="hidden lg:flex items-center gap-1 text-slate-400">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formatDate(ticket.created_at)}</span>
                    </div>

                    {/* Arrow action */}
                    <div className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 group-hover:text-black group-hover:border-black transition-colors">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
