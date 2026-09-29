import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Ticket,
  PlusCircle,
  BookOpen,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { isCustomer, isStaff } = useAuth();

  const navLinks = [
    {
      to: '/dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      to: '/tickets',
      label: isStaff ? 'All Tickets' : 'My Tickets',
      icon: <Ticket className="w-4 h-4" />,
    },
    ...(isCustomer
      ? [
          {
            to: '/tickets/new',
            label: 'Open Ticket',
            icon: <PlusCircle className="w-4 h-4" />,
          },
        ]
      : []),
    {
      to: '/articles',
      label: 'Knowledge Base',
      icon: <BookOpen className="w-4 h-4" />,
    },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 lg:hidden border-b border-slate-100">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Navigation</span>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation links */}
        <div className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Main Menu
          </div>
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/dashboard'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 shadow-2xs font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              <span className="shrink-0">{link.icon}</span>
              <span>{link.label}</span>
            </NavLink>
          ))}

          {isCustomer && (
            <div className="pt-4 px-2">
              <NavLink
                to="/tickets/new"
                onClick={onClose}
                className="flex items-center justify-center gap-2 w-full py-2.5 px-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs shadow-blue-500/20 transition-all"
              >
                <PlusCircle className="w-4 h-4" />
                Submit New Request
              </NavLink>
            </div>
          )}
        </div>

        {/* AI feature badge / footer banner */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-50/80 to-blue-50/80 border border-indigo-100/80">
            <div className="flex items-center gap-2 text-indigo-700 font-semibold text-xs mb-1">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>AI Copilot Active</span>
            </div>
            <p className="text-[11px] text-slate-500 leading-tight">
              Automated classification, summaries, and smart knowledge-base draft replies.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};
