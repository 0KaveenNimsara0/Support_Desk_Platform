import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Ticket as TicketIcon, PlusCircle, RefreshCw } from 'lucide-react';
import { ticketApi } from '../../api';
import type { Ticket, TicketFilterParams } from '../../types';
import { useAuth, useToast, useDebounce } from '../../hooks';
import { Button, Spinner, EmptyState } from '../../components/common';
import { TicketCard, TicketFilters } from '../../components/tickets';

export const TicketListPage: React.FC = () => {
  const { isCustomer, isStaff } = useAuth();
  const { error } = useToast();

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Filter states
  const [search, setSearch] = useState('');
  const [statusId, setStatusId] = useState<number | undefined>(undefined);
  const [priorityId, setPriorityId] = useState<number | undefined>(undefined);
  const [categoryId, setCategoryId] = useState<number | undefined>(undefined);

  // Debounce search input to avoid spamming the backend
  const debouncedSearch = useDebounce(search, 300);

  const fetchTickets = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: TicketFilterParams = {
        limit: 50,
      };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (statusId) params.status_id = statusId;
      if (priorityId) params.priority_id = priorityId;
      if (categoryId) params.category_id = categoryId;

      const data = await ticketApi.getTickets(params);
      setTickets(data.tickets);
      setTotal(data.total);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load tickets';
      error(msg);
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, statusId, priorityId, categoryId, error]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const handleResetFilters = () => {
    setSearch('');
    setStatusId(undefined);
    setPriorityId(undefined);
    setCategoryId(undefined);
  };

  return (
    <div className="space-y-5">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <TicketIcon className="w-5 h-5 text-blue-600" />
            {isStaff ? 'All Support Tickets' : 'My Support Tickets'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {isStaff
              ? `Displaying ${tickets.length} of ${total} tickets in queue`
              : `You have submitted ${total} support ticket${total === 1 ? '' : 's'}`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchTickets}
            isLoading={isLoading}
            icon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh
          </Button>

          {isCustomer && (
            <Link to="/tickets/new">
              <Button
                variant="primary"
                size="sm"
                icon={<PlusCircle className="w-4 h-4" />}
              >
                Create Ticket
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <TicketFilters
        search={search}
        onSearchChange={setSearch}
        statusId={statusId}
        onStatusChange={setStatusId}
        priorityId={priorityId}
        onPriorityChange={setPriorityId}
        categoryId={categoryId}
        onCategoryChange={setCategoryId}
        onReset={handleResetFilters}
      />

      {/* Ticket List / States */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Spinner size="lg" className="text-blue-600" />
          <p className="text-xs text-slate-500 font-medium">Fetching support tickets...</p>
        </div>
      ) : tickets.length === 0 ? (
        <EmptyState
          title="No tickets found"
          description={
            search || statusId || priorityId || categoryId
              ? 'No tickets match the selected filter criteria. Try clearing some filters.'
              : isCustomer
              ? 'You have not submitted any support tickets yet.'
              : 'There are currently no tickets registered in the platform.'
          }
          action={
            isCustomer && !search && !statusId && !priorityId && !categoryId ? (
              <Link to="/tickets/new">
                <Button variant="primary" size="sm" icon={<PlusCircle className="w-4 h-4" />}>
                  Create Support Ticket
                </Button>
              </Link>
            ) : (search || statusId || priorityId || categoryId) ? (
              <Button variant="secondary" size="sm" onClick={handleResetFilters}>
                Clear Filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <TicketCard key={ticket.ticket_id} ticket={ticket} />
          ))}
        </div>
      )}
    </div>
  );
};
