import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Menu, LifeBuoy } from 'lucide-react';

export const AppLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

      {/* Main Workspace Area - Only this scrolls internally */}
      <main className="flex-1 h-full min-w-0 overflow-y-auto p-6 sm:p-8 lg:p-10 bg-white">
        <Outlet />
      </main>
    </div>
  );
};
