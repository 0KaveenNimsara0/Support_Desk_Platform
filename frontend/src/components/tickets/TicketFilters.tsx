import React from 'react';
import { Search, RotateCcw, Filter } from 'lucide-react';
import { useLookup } from '../../hooks';
import { Button } from '../common';

interface TicketFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusId?: number;
  onStatusChange: (statusId?: number) => void;
  priorityId?: number;
  onPriorityChange: (priorityId?: number) => void;
  categoryId?: number;
  onCategoryChange: (categoryId?: number) => void;
  onReset: () => void;
}

export const TicketFilters: React.FC<TicketFiltersProps> = ({
  search,
  onSearchChange,
  statusId,
  onStatusChange,
  priorityId,
  onPriorityChange,
  categoryId,
  onCategoryChange,
  onReset,
}) => {
  const { categories, priorities, statuses } = useLookup();

  const hasActiveFilters = Boolean(search || statusId || priorityId || categoryId);

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs mb-6">
      <div className="flex items-center gap-2 mb-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
        <Filter className="w-3.5 h-3.5 text-slate-400" />
        Filter Tickets
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {/* Search */}
        <div className="lg:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search tickets by title or description..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
          />
        </div>

        {/* Status */}
        <div>
          <select
            value={statusId || ''}
            onChange={(e) => onStatusChange(e.target.value ? Number(e.target.value) : undefined)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white text-slate-700"
          >
            <option value="">All Statuses</option>
            {statuses.map((s) => (
              <option key={s.status_id} value={s.status_id}>
                {s.status_name}
              </option>
            ))}
          </select>
        </div>

        {/* Priority */}
        <div>
          <select
            value={priorityId || ''}
            onChange={(e) => onPriorityChange(e.target.value ? Number(e.target.value) : undefined)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white text-slate-700"
          >
            <option value="">All Priorities</option>
            {priorities.map((p) => (
              <option key={p.priority_id} value={p.priority_id}>
                {p.priority_name}
              </option>
            ))}
          </select>
        </div>

        {/* Category & Reset */}
        <div className="flex items-center gap-2">
          <select
            value={categoryId || ''}
            onChange={(e) => onCategoryChange(e.target.value ? Number(e.target.value) : undefined)}
            className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white text-slate-700"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.category_id} value={c.category_id}>
                {c.category_name}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onReset}
              className="text-slate-500 hover:text-slate-800"
              title="Reset all filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
