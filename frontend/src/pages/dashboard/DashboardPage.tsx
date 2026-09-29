import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ticket as TicketIcon,
  Clock,
  CheckCircle2,
  PlusCircle,
  BookOpen,
  ArrowRight,
  Shield,
  Headphones,
  User,
} from 'lucide-react';
import { useAuth, useToast } from '../../hooks';
import { ticketApi, articleApi } from '../../api';
import type { Ticket, KnowledgeArticle } from '../../types';
import { Button, Card, Spinner, EmptyState } from '../../components/common';
import { TicketCard } from '../../components/tickets';

export const DashboardPage: React.FC = () => {
  const { user, isCustomer, isStaff, isAdmin } = useAuth();
  const { error } = useToast();

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
  const [totalTickets, setTotalTickets] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      try {
        const [ticketRes, articleRes] = await Promise.all([
          ticketApi.getTickets({ limit: 5 }),
          articleApi.getArticles({ limit: 4 }),
        ]);
        setTickets(ticketRes.tickets);
        setTotalTickets(ticketRes.total);
        setArticles(articleRes.articles);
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
  const resolvedCount = tickets.filter(
    (t) => t.status_name.toLowerCase() === 'resolved' || t.status_name.toLowerCase() === 'closed'
  ).length;

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" className="text-blue-600" />
        <p className="text-xs text-slate-500 font-medium">Loading dashboard overview...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md text-[11px] font-semibold text-blue-100 mb-3 border border-white/15">
            {isAdmin ? (
              <>
                <Shield className="w-3 h-3 text-purple-300" /> Administrator Console
              </>
            ) : isStaff ? (
              <>
                <Headphones className="w-3 h-3 text-blue-300" /> Support Desk Agent
              </>
            ) : (
              <>
                <User className="w-3 h-3 text-emerald-300" /> Customer Portal
              </>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-2">
            Welcome back, {user?.name}
          </h1>
          <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
            {isCustomer
              ? 'Track your submitted support issues, receive updates, or search our knowledge base.'
              : 'Review customer queues, triage priorities with AI assistance, and dispatch knowledge-based responses.'}
          </p>

          <div className="flex flex-wrap items-center gap-3 mt-5">
            {isCustomer && (
              <Link to="/tickets/new">
                <Button
                  variant="primary"
                  size="sm"
                  icon={<PlusCircle className="w-4 h-4" />}
                  className="bg-white text-blue-700 hover:bg-blue-50 font-semibold shadow-sm border-0"
                >
                  Create Support Ticket
                </Button>
              </Link>
            )}
            <Link to="/tickets">
              <Button
                variant="outline"
                size="sm"
                className="text-white border-white/30 hover:bg-white/10"
              >
                {isStaff ? 'Manage All Tickets' : 'View My Tickets'}
              </Button>
            </Link>
            <Link to="/articles">
              <Button
                variant="outline"
                size="sm"
                className="text-white border-white/30 hover:bg-white/20 bg-white/10 backdrop-blur-xs font-medium"
                icon={<BookOpen className="w-3.5 h-3.5 text-white" />}
              >
                Browse Knowledge Base
              </Button>
            </Link>
          </div>
        </div>

        {/* Ambient background decoration */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-white/10 to-transparent pointer-events-none" />
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Tickets */}
        <Card className="p-4 border-slate-200/90 bg-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total {isCustomer ? 'Tickets' : 'System Tickets'}
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <TicketIcon className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{totalTickets}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            {isCustomer ? 'Lifetime tickets submitted' : 'Total records in database'}
          </div>
        </Card>

        {/* Open */}
        <Card className="p-4 border-slate-200/90 bg-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Active Open
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-emerald-600">{openCount}</div>
          <div className="text-[11px] text-slate-400 mt-1">Awaiting triage or response</div>
        </Card>

        {/* In Progress */}
        <Card className="p-4 border-slate-200/90 bg-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              In Progress
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-indigo-600">{inProgressCount}</div>
          <div className="text-[11px] text-slate-400 mt-1">Being actively investigated</div>
        </Card>

        {/* Resolved / Closed */}
        <Card className="p-4 border-slate-200/90 bg-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Resolved & Closed
            </span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-purple-600">{resolvedCount}</div>
          <div className="text-[11px] text-slate-400 mt-1">Successfully resolved cases</div>
        </Card>
      </div>

      {/* Main Content Grid: Recent Tickets + Knowledge Base */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Tickets */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <TicketIcon className="w-4 h-4 text-blue-600" />
              Recent Support Tickets
            </h2>
            <Link
              to="/tickets"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              View all
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {tickets.length === 0 ? (
            <EmptyState
              title="No tickets found"
              description={
                isCustomer
                  ? 'You have not submitted any support tickets yet.'
                  : 'There are currently no tickets in the system.'
              }
              action={
                isCustomer ? (
                  <Link to="/tickets/new">
                    <Button variant="primary" size="sm" icon={<PlusCircle className="w-4 h-4" />}>
                      Create Your First Ticket
                    </Button>
                  </Link>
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

        {/* Right 1 Col: Popular Knowledge Base Articles */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-600" />
              Knowledge Base
            </h2>
            <Link
              to="/articles"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              Explore
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {articles.length === 0 ? (
            <EmptyState
              title="No articles available"
              description="Help documentation will appear here once added."
            />
          ) : (
            <div className="space-y-3">
              {articles.map((article) => (
                <Link
                  key={article.article_id}
                  to={`/articles/${article.article_id}`}
                  className="block p-4 rounded-xl border border-slate-200/80 bg-white hover:border-blue-400 hover:shadow-xs transition-all group"
                >
                  <h4 className="text-xs font-semibold text-slate-900 group-hover:text-blue-600 line-clamp-1 mb-1">
                    {article.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                    {article.content}
                  </p>
                  {article.tags && article.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2.5">
                      {article.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-sm"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
