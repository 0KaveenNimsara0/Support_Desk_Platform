import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LifeBuoy,
  LogOut,
  Menu,
  Shield,
  User as UserIcon,
  Headphones,
} from 'lucide-react';
import { useAuth, useToast } from '../../hooks';
import { Badge } from '../common';

interface NavbarProps {
  onToggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const { user, logout, isSupport, isAdmin } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      success('You have been logged out successfully.');
      navigate('/login');
    } catch {
      error('Failed to logout. Please try again.');
    }
  };

  const getRoleBadge = () => {
    if (isAdmin) {
      return (
        <Badge bg="bg-purple-50" text="text-purple-700" border="border-purple-200" size="sm">
          <Shield className="w-3 h-3 mr-0.5 inline" /> Admin
        </Badge>
      );
    }
    if (isSupport) {
      return (
        <Badge bg="bg-blue-50" text="text-blue-700" border="border-blue-200" size="sm">
          <Headphones className="w-3 h-3 mr-0.5 inline" /> Support
        </Badge>
      );
    }
    return (
      <Badge bg="bg-slate-100" text="text-slate-700" border="border-slate-200" size="sm">
        <UserIcon className="w-3 h-3 mr-0.5 inline" /> Customer
      </Badge>
    );
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Mobile menu button & Brand */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link to="/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:bg-blue-700 transition-colors">
              <LifeBuoy className="w-5 h-5" />
            </div>
            <div>
              <span className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
                SupportDesk
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-sm bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                  AI
                </span>
              </span>
            </div>
          </Link>
        </div>

        {/* Right: User status & actions */}
        {user ? (
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="hidden sm:flex flex-col items-end">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-800">{user.name}</span>
                {getRoleBadge()}
              </div>
              <span className="text-xs text-slate-500">{user.email}</span>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors border border-slate-200 hover:border-rose-200"
              title="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="text-xs font-semibold px-3 py-1.5 text-slate-700 hover:text-blue-600 rounded-lg transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="text-xs font-semibold px-3 py-1.5 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors shadow-2xs"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};
