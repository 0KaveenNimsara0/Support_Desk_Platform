import React, { useState } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Ticket,
  PlusCircle,
  BookOpen,
  Sparkles,
  Settings,
  HelpCircle,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
  User,
} from 'lucide-react';
import { useAuth, useToast } from '../../hooks';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, logout, isCustomer, isAdmin, isStaff } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  // Collapsed state
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      success('Logged out successfully.');
      navigate('/login');
    } catch {
      error('Failed to log out.');
    }
  };

  const handleAICopilot = () => {
    navigate('/copilot');
    onClose();
  };

  // Nav links - Single direct links
  const mainLinks = [
    {
      to: '/dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
    },
    {
      to: '/tickets',
      label: isAdmin ? 'All Tickets' : isStaff ? 'Assigned Tickets' : 'My Tickets',
      icon: <Ticket className="w-4 h-4 shrink-0" />,
    },
    ...(isCustomer
      ? [
          {
            to: '/tickets/new',
            label: 'New Ticket',
            icon: <PlusCircle className="w-4 h-4 shrink-0" />,
          },
        ]
      : []),
    {
      to: '/articles',
      label: 'Knowledge Base',
      icon: <BookOpen className="w-4 h-4 shrink-0" />,
    },
  ];

  return (
    <>
      {/* Mobile drawer backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar container - Clean, neutral, high-contrast palette matching Dashboard */}
      <aside
        className={`fixed lg:relative top-0 bottom-0 left-0 z-40 h-screen bg-[#fafbfa] border-r border-slate-200/80 flex flex-col justify-between transition-all duration-300 ease-in-out shrink-0 select-none ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'w-20 px-3 py-6' : 'w-64 px-5 py-6'}`}
      >
        {/* Toggle Collapse Button on Right Border */}
        <button
          type="button"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden lg:flex absolute -right-3.5 top-7 w-7 h-7 rounded-full bg-white border border-slate-200/90 shadow-sm items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-50 cursor-pointer z-50 transition-all hover:scale-105 active:scale-95"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? (
            <ChevronRight className="w-3.5 h-3.5" />
          ) : (
            <ChevronLeft className="w-3.5 h-3.5" />
          )}
        </button>

        {/* Top Section: User Profile & Nav Links */}
        <div
          className={`flex flex-col min-h-0 flex-1 ${
            isCollapsed
              ? 'overflow-visible'
              : 'overflow-y-auto overflow-x-hidden no-scrollbar'
          }`}
        >
          {/* User Profile Header */}
          <div className="mb-7">
            <div className="flex items-center justify-between">
              {isCollapsed ? (
                /* Collapsed User Avatar */
                <Link
                  to="/profile"
                  className="w-11 h-11 mx-auto rounded-2xl bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center font-bold text-sm shadow-xs cursor-pointer transition-all hover:scale-105 overflow-hidden"
                  title={`${user?.name} (${user?.role_name}) - View Profile`}
                >
                  {user?.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt={user.name}
                      className="w-full h-full object-cover"
                    />
                  ) : user?.name ? (
                    user.name.charAt(0).toUpperCase()
                  ) : (
                    <User className="w-5 h-5 text-white" />
                  )}
                </Link>
              ) : (
                /* Expanded User Info */
                <Link
                  to="/profile"
                  className="flex items-center gap-3 min-w-0 pr-2 group hover:opacity-80 transition-opacity cursor-pointer"
                  title="Manage Account Profile"
                >
                  <div className="w-11 h-11 rounded-2xl bg-slate-900 group-hover:bg-slate-800 text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-xs transition-colors overflow-hidden">
                    {user?.avatar_url ? (
                      <img
                        src={user.avatar_url}
                        alt={user.name}
                        className="w-full h-full object-cover"
                      />
                    ) : user?.name ? (
                      user.name.charAt(0).toUpperCase()
                    ) : (
                      <User className="w-5 h-5 text-white" />
                    )}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-tight truncate">
                      {user?.role_name || 'Customer'}
                    </span>
                    <span className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate leading-snug">
                      {user?.name || 'Support User'}
                    </span>
                  </div>
                </Link>
              )}

              {/* Mobile Close Button */}
              <button
                type="button"
                onClick={onClose}
                className="lg:hidden p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                aria-label="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* MAIN SECTION */}
          <div className="mb-6">
            {!isCollapsed && (
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider px-3 mb-2">
                MAIN
              </p>
            )}

            <nav className="space-y-1">
              {mainLinks.map((item) => {
                const isActive =
                  item.to === '/dashboard'
                    ? location.pathname === '/dashboard'
                    : location.pathname === item.to ||
                      (item.to === '/tickets' &&
                        location.pathname.startsWith('/tickets') &&
                        location.pathname !== '/tickets/new');

                if (isCollapsed) {
                  return (
                    <div key={item.to} className="relative group flex justify-center py-0.5">
                      <NavLink
                        to={item.to}
                        onClick={onClose}
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${
                          isActive
                            ? 'bg-slate-900 text-white font-bold shadow-xs'
                            : 'text-slate-500 hover:bg-slate-200/60 hover:text-slate-900'
                        }`}
                      >
                        {item.icon}
                      </NavLink>

                      {/* Tooltip on hover */}
                      <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-slate-900 text-white text-xs font-semibold rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 z-50 shadow-lg top-1/2 -translate-y-1/2">
                        {item.label}
                        <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-900" />
                      </div>
                    </div>
                  );
                }

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onClose}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-slate-900 text-white font-bold shadow-xs'
                        : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
                    }`}
                  >
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* AI & COPILOT SECTION */}
          <div className="mb-6">
            {!isCollapsed && (
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider px-3 mb-2">
                INTELLIGENCE
              </p>
            )}

            {isCollapsed ? (
              <div className="relative group flex justify-center py-0.5">
                <button
                  type="button"
                  onClick={handleAICopilot}
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
                    location.pathname === '/copilot' || location.pathname === '/ai'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                </button>
                <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-slate-900 text-white text-xs font-semibold rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 z-50 shadow-lg top-1/2 -translate-y-1/2">
                  AI Copilot
                  <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-900" />
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleAICopilot}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-colors cursor-pointer group ${
                  location.pathname === '/copilot' || location.pathname === '/ai'
                    ? 'bg-slate-900 text-white font-bold shadow-xs'
                    : 'text-slate-700 hover:bg-slate-200/60 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Sparkles
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      location.pathname === '/copilot' || location.pathname === '/ai'
                        ? 'text-white'
                        : 'text-slate-500 group-hover:text-slate-900 group-hover:rotate-12'
                    }`}
                  />
                  <span>AI Copilot</span>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    location.pathname === '/copilot' || location.pathname === '/ai'
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200/80 text-slate-700'
                  }`}
                >
                  AI
                </span>
              </button>
            )}
          </div>

          {/* SETTINGS SECTION */}
          <div className="mb-4">
            {!isCollapsed && (
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider px-3 mb-2">
                SETTINGS
              </p>
            )}

            {isCollapsed ? (
              <div className="relative group flex justify-center py-0.5">
                <button
                  type="button"
                  onClick={() => navigate('/profile')}
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
                    location.pathname === '/profile'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-500 hover:bg-slate-200/60 hover:text-slate-900'
                  }`}
                >
                  <Settings className="w-4 h-4" />
                </button>
                <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-slate-900 text-white text-xs font-semibold rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 z-50 shadow-lg top-1/2 -translate-y-1/2">
                  Profile & Settings
                  <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-900" />
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/profile')}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-colors cursor-pointer ${
                  location.pathname === '/profile'
                    ? 'bg-slate-900 text-white font-bold shadow-xs'
                    : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
                }`}
              >
                <Settings
                  className={`w-4 h-4 shrink-0 ${
                    location.pathname === '/profile' ? 'text-white' : 'text-slate-400'
                  }`}
                />
                <span>Profile & Settings</span>
              </button>
            )}
          </div>
        </div>

        {/* Bottom Section: Help & Logout */}
        <div className="pt-4 border-t border-slate-200/80 space-y-1 shrink-0">
          {/* Help Button */}
          {isCollapsed ? (
            <div className="relative group flex justify-center py-0.5">
              <button
                type="button"
                onClick={() => navigate('/help')}
                className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all cursor-pointer ${
                  location.pathname === '/help'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-500 hover:bg-slate-200/60 hover:text-slate-900'
                }`}
              >
                <HelpCircle className="w-4 h-4" />
              </button>
              <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-slate-900 text-white text-xs font-semibold rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 z-50 shadow-lg top-1/2 -translate-y-1/2">
                Help Center
                <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-900" />
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/help')}
              className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-2xl text-xs font-semibold transition-colors cursor-pointer ${
                location.pathname === '/help'
                  ? 'bg-slate-900 text-white font-bold shadow-xs'
                  : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
              }`}
            >
              <HelpCircle
                className={`w-4 h-4 shrink-0 ${
                  location.pathname === '/help' ? 'text-white' : 'text-slate-400'
                }`}
              />
              <span>Help Center</span>
            </button>
          )}

          {/* Logout Account Button */}
          {isCollapsed ? (
            <div className="relative group flex justify-center py-0.5">
              <button
                type="button"
                onClick={handleLogout}
                className="w-11 h-11 rounded-2xl flex items-center justify-center text-rose-500 hover:bg-rose-50 transition-all cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
              <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-slate-900 text-white text-xs font-semibold rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 z-50 shadow-lg top-1/2 -translate-y-1/2">
                Logout Account
                <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-900" />
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0 text-rose-500" />
              <span>Logout Account</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
};
