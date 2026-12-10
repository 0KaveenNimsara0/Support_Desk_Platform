import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { CalendarDays, Clock, Menu, LifeBuoy } from 'lucide-react';
import { NotificationBell } from '../common';

export const AppLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(new Date()), 1_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const dateLabel = now.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timeLabel = now.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <div className="h-screen w-screen bg-white flex flex-col lg:flex-row overflow-hidden">
      {/* Mobile top bar */}
      <div className="lg:hidden flex items-center justify-between p-4 border-b border-slate-100 bg-white shrink-0 z-30">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-black flex items-center justify-center text-white">
            <LifeBuoy className="w-4 h-4" />
          </div>
          <span className="text-sm font-black tracking-wider text-slate-900 uppercase">
            SupportDesk
          </span>
        </div>
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="w-4 h-4" />
        </button>
      </div>

      {/* Sidebar Component - Statically pinned to left, never scrolls with page */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 min-h-0 min-w-0 flex flex-col overflow-hidden">
        <header className="flex h-[72px] shrink-0 items-center justify-between gap-4 border-b border-slate-100 bg-white px-5 sm:px-8 lg:px-10">
          <div className="min-w-0">
            <p className="text-sm font-extrabold tracking-tight text-slate-900">Support Desk</p>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                {dateLabel}
              </span>
              <time dateTime={now.toISOString()} className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                {timeLabel}
              </time>
            </div>
          </div>
          <NotificationBell />
        </header>

        {/* Main Workspace Area - Only this scrolls internally */}
        <main className="flex-1 min-h-0 min-w-0 overflow-y-auto p-6 sm:p-8 lg:p-10 bg-white">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
