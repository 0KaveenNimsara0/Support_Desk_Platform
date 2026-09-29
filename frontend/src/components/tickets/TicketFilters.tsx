import React from 'react';
import { Search, RotateCcw, X } from 'lucide-react';
import { useLookup } from '../../hooks';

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
    <div className="space-y-4 mb-6">
      {/* 1. Quick Status Pill Tabs (Matching Dashboard Style) */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-full w-fit max-w-full overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => onStatusChange(undefined)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              statusId === undefined
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            All Statuses
          </button>
          {statuses.map((s) => (
            <button
              key={s.status_id}
              type="button"
              onClick={() => onStatusChange(statusId === s.status_id ? undefined : s.status_id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                statusId === s.status_id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              {s.status_name}
            </button>
          ))}
        </div>

        {/* Clear Filters indicator */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-full transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset filters</span>
          </button>
        )}
      </div>

      {/* 2. Search & Select Filters Row */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search tickets by title, description or keyword..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-9 py-2.5 text-xs sm:text-sm rounded-full border border-slate-200 bg-slate-50/70 hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all shadow-2xs"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded-full cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Dropdown Filters (Priority & Category) */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0">
          {/* Priority */}
          <select
            value={priorityId || ''}
            onChange={(e) => onPriorityChange(e.target.value ? Number(e.target.value) : undefined)}
            className="flex-1 sm:flex-initial px-4 py-2.5 text-xs font-semibold rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 text-slate-700 transition-colors cursor-pointer"
          >
            <option value="">Priority: All</option>
            {priorities.map((p) => (
              <option key={p.priority_id} value={p.priority_id}>
                {p.priority_name}
              </option>
            ))}
          </select>

          {/* Category */}
          <select
            value={categoryId || ''}
            onChange={(e) => onCategoryChange(e.target.value ? Number(e.target.value) : undefined)}
            className="flex-1 sm:flex-initial px-4 py-2.5 text-xs font-semibold rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 text-slate-700 transition-colors cursor-pointer"
          >
            <option value="">Category: All</option>
            {categories.map((c) => (
              <option key={c.category_id} value={c.category_id}>
                {c.category_name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
