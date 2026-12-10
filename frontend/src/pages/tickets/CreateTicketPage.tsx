import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import { ticketApi } from '../../api';
import { useAuth, useLookup, useToast } from '../../hooks';

export const CreateTicketPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { categories, priorities } = useLookup();
  const { success, error } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState<number | string>('');
  const [priorityId, setPriorityId] = useState<number | string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{
    title?: string;
    description?: string;
    categoryId?: string;
    priorityId?: string;
  }>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email_verified) {
      error('Verify your email before creating a support ticket.');
      return;
    }

    const newErrors: typeof errors = {};

    if (!title.trim() || title.trim().length < 5) {
      newErrors.title = 'Title must be at least 5 characters long';
    }
    if (!description.trim() || description.trim().length < 10) {
      newErrors.description = 'Please describe the issue in at least 10 characters';
    }
    if (!categoryId) {
      newErrors.categoryId = 'Please select a relevant category';
    }
    if (!priorityId) {
      newErrors.priorityId = 'Please select a priority level';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const createdTicket = await ticketApi.createTicket({
        title: title.trim(),
        description: description.trim(),
        category_id: Number(categoryId),
        priority_id: Number(priorityId),
      });
      success(`Ticket #${createdTicket.ticket_id} created successfully!`);
      navigate(`/tickets/${createdTicket.ticket_id}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create ticket';
      error(msg, 'Ticket Submission Failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-6">
      {/* Back button */}
      <div>
        <Link
          to="/tickets"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors group"
        >
          <div className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center group-hover:bg-slate-50">
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
          </div>
          <span>Back to Tickets</span>
        </Link>
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-3xl border border-slate-100 p-5 sm:p-8 lg:p-10 shadow-xs space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] tracking-tight">
            Create Support Ticket
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-medium mt-1">
            Describe your issue and our support agents and AI assistant will help you resolve it
          </p>
        </div>

        {user && !user.email_verified && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Verify your email before creating a support ticket.{' '}
            <Link to="/profile" className="font-bold underline underline-offset-2">
              Verify email
            </Link>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Ticket Subject / Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Cannot access invoice report after payment"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              className="w-full px-4 py-3 text-xs sm:text-sm rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all"
            />
            {errors.title && <p className="text-xs text-rose-600 font-medium pl-2">{errors.title}</p>}
          </div>

          {/* Category & Priority Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Category */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  if (errors.categoryId) setErrors((prev) => ({ ...prev, categoryId: undefined }));
                }}
                className="w-full px-4 py-3 text-xs sm:text-sm rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all text-slate-700 cursor-pointer"
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c.category_id} value={c.category_id}>
                    {c.category_name}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <p className="text-xs text-rose-600 font-medium pl-2">{errors.categoryId}</p>
              )}
            </div>

            {/* Priority */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Priority Level <span className="text-rose-500">*</span>
              </label>
              <select
                value={priorityId}
                onChange={(e) => {
                  setPriorityId(e.target.value);
                  if (errors.priorityId) setErrors((prev) => ({ ...prev, priorityId: undefined }));
                }}
                className="w-full px-4 py-3 text-xs sm:text-sm rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all text-slate-700 cursor-pointer"
              >
                <option value="">Select Priority</option>
                {priorities.map((p) => (
                  <option key={p.priority_id} value={p.priority_id}>
                    {p.priority_name}
                  </option>
                ))}
              </select>
              {errors.priorityId && (
                <p className="text-xs text-rose-600 font-medium pl-2">{errors.priorityId}</p>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Detailed Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={8}
              placeholder="Provide complete steps, error messages or context to help us resolve quickly..."
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
              }}
              className="w-full min-h-48 resize-y p-4 text-xs sm:text-sm rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all"
            />
            {errors.description && (
              <p className="text-xs text-rose-600 font-medium pl-2">{errors.description}</p>
            )}
          </div>

          {/* Submit Action */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <Link
              to="/tickets"
              className="px-5 py-2.5 rounded-full border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting || !user?.email_verified}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-slate-900 hover:bg-black text-white text-xs font-bold tracking-wide shadow-sm hover:shadow transition-all duration-200 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Submitting Ticket...' : 'Submit Ticket'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
