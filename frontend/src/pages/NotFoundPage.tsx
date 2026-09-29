import React from 'react';
import { Link } from 'react-router-dom';
import { LifeBuoy, ArrowLeft } from 'lucide-react';
import { Button } from '../components/common';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4 shadow-xs">
        <LifeBuoy className="w-8 h-8" />
      </div>
      <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-2">404</h1>
      <h2 className="text-lg font-semibold text-slate-700 mb-1">Page not found</h2>
      <p className="text-xs text-slate-500 max-w-sm mb-6">
        Sorry, we couldn&apos;t find the page you are looking for. It may have been moved or removed.
      </p>
      <Link to="/dashboard">
        <Button variant="primary" size="sm" icon={<ArrowLeft className="w-3.5 h-3.5" />}>
          Return to Dashboard
        </Button>
      </Link>
    </div>
  );
};
