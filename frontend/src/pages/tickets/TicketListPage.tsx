import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Plus, RefreshCw, Inbox } from 'lucide-react';
import { ticketApi } from '../../api';
import type { Ticket, TicketFilterParams } from '../../types';
import { useAuth, useToast, useDebounce } from '../../hooks';
import { Spinner } from '../../components/common';
import { TicketCard, TicketFilters } from '../../components/tickets';

export const TicketListPage: React.FC = () => {
  const { isCustomer, isSupport, isAdmin } = useAuth();
  const { error } = useToast();

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const [page, setPage] = useState(0);
  const latestRequest = useRef(0);
  const pageSize = 50;

  // Filter states
  const [search, setSearch] = useState('');
  const [statusId, setStatusId] = useState<number | undefined>(undefined);
  const [priorityId, setPriorityId] = useState<number | undefined>(undefined);
  const [categoryId, setCategoryId] = useState<number | undefined>(undefined);

  // Debounce search input to avoid spamming the backend
  const debouncedSearch = useDebounce(search, 300);

  const fetchTickets = useCallback(async () => {
    const requestId = ++latestRequest.current;
    setIsLoading(true);
    try {
      const params: TicketFilterParams = {
        limit: pageSize,
        skip: page * pageSize,
      };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (statusId) params.status_id = statusId;
      if (priorityId) params.priority_id = priorityId;
      if (categoryId) params.category_id = categoryId;

      const data = await ticketApi.getTickets(params);
      if (requestId !== latestRequest.current) return;
      setTickets(data.tickets);
      setTotal(data.total);
    } catch (err: unknown) {
      if (requestId !== latestRequest.current) return;
      const msg = err instanceof Error ? err.message : 'Failed to load tickets';
      error(msg);
    } finally {
      if (requestId === latestRequest.current) setIsLoading(false);
    }
  }, [debouncedSearch, statusId, priorityId, categoryId, error, page]);

  useEffect(() => {
    // This effect synchronizes remote data and its loading state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTickets();
  }, [fetchTickets]);

  const handleResetFilters = () => {
    setPage(0);
    setSearch('');
    setStatusId(undefined);
    setPriorityId(undefined);
    setCategoryId(undefined);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Row matching Dashboard Style */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] tracking-tight">
            {isAdmin ? 'All Support Tickets' : isSupport ? 'My Assigned Tickets' : 'My Support Tickets'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-medium mt-0.5">
            {isAdmin
              ? `Monitoring ${tickets.length} of ${total} tickets in the queue`
              : isSupport
                ? `${total} ticket${total === 1 ? '' : 's'} assigned to you`
                : `You have submitted ${total} support ticket${total === 1 ? '' : 's'}`}
          </p>
        </div>

        {/* Top Right Action Controls */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={fetchTickets}
            disabled={isLoading}
            className="w-10 h-10 rounded-full border border-slate-200/90 flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
            title="Refresh ticket queue"
            aria-label="Refresh ticket queue"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          {isCustomer && (
            <Link
              to="/tickets/new"
              className="inline-flex items-center gap-2 bg-slate-900 hover:bg-black text-white px-5 py-2.5 rounded-full font-bold text-xs tracking-wide shadow-sm hover:shadow transition-all duration-200 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Ticket</span>
            </Link>
          )}
        </div>
      </div>

      {/* 2. Modern Filter Toolbar */}
      <TicketFilters
        search={search}
        onSearchChange={(value) => { setPage(0); setSearch(value); }}
        statusId={statusId}
        onStatusChange={(value) => { setPage(0); setStatusId(value); }}
        priorityId={priorityId}
        onPriorityChange={(value) => { setPage(0); setPriorityId(value); }}
        categoryId={categoryId}
        onCategoryChange={(value) => { setPage(0); setCategoryId(value); }}
        onReset={handleResetFilters}
      />

      {/* 3. Ticket List / States */}
      {isLoading ? (
        <div className="py-24 flex flex-col items-center justify-center gap-3">
          <Spinner size="lg" className="text-slate-900" />
          <p className="text-xs text-slate-400 font-medium">Fetching support tickets...</p>
        </div>
      ) : tickets.length === 0 ? (
        <div className="py-16 px-6 bg-slate-50/60 rounded-3xl border border-slate-100 flex flex-col items-center justify-center text-center max-w-lg mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-white shadow-xs border border-slate-100 flex items-center justify-center text-slate-400 mb-4">
            <Inbox className="w-6 h-6 stroke-[1.5]" />
          </div>
          <h3 className="text-base font-bold text-slate-900 mb-1">No tickets found</h3>
          <p className="text-xs text-slate-500 max-w-sm mb-6 leading-relaxed">
            {search || statusId || priorityId || categoryId
              ? 'No tickets match the selected filters. Try clearing your search query or adjusting the filters.'
              : isCustomer
              ? 'You currently have no open support tickets. Need assistance with an issue?'
              : isSupport
                ? 'There are no support tickets assigned to you yet.'
                : 'There are currently no tickets registered in the platform.'}
          </p>

          {search || statusId || priorityId || categoryId ? (
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-5 py-2 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-all shadow-2xs cursor-pointer"
            >
              Reset Filters
            </button>
          ) : isCustomer ? (
            <Link
              to="/tickets/new"
              className="inline-flex items-center gap-2 bg-slate-900 hover:bg-black text-white px-5 py-2.5 rounded-full font-bold text-xs tracking-wide shadow-sm hover:shadow transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create First Ticket</span>
            </Link>
          ) : null}
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <TicketCard key={ticket.ticket_id} ticket={ticket} />
          ))}
        </div>
      )}
      {total > pageSize && (
        <nav aria-label="Ticket pagination" className="flex items-center justify-center gap-4">
          <button type="button" disabled={isLoading || page === 0} onClick={() => setPage(p => p - 1)} className="disabled:opacity-40">Previous</button>
          <span>Page {page + 1} of {Math.ceil(total / pageSize)}</span>
          <button type="button" disabled={isLoading || (page + 1) * pageSize >= total} onClick={() => setPage(p => p + 1)} className="disabled:opacity-40">Next</button>
        </nav>
      )}
    </div>
  );
};
