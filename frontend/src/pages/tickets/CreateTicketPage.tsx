import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import { ticketApi } from '../../api';
import { useLookup, useToast } from '../../hooks';
import { Button, Card, Input, Select, Textarea } from '../../components/common';

export const CreateTicketPage: React.FC = () => {
  const navigate = useNavigate();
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
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <Link
          to="/tickets"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 mb-3 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to tickets
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Create New Support Ticket
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Provide detailed information so our support staff and AI assistants can resolve your issue quickly.
        </p>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Ticket Subject"
            placeholder="e.g. Unable to process payment via credit card"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
            }}
            error={errors.title}
            helperText="Provide a clear, brief summary of your problem (min 5 characters)."
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Issue Category"
              placeholder="Select category..."
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                if (errors.categoryId) setErrors((prev) => ({ ...prev, categoryId: undefined }));
              }}
              options={categories.map((c) => ({
                value: c.category_id,
                label: c.category_name,
              }))}
              error={errors.categoryId}
              required
            />

            <Select
              label="Priority Level"
              placeholder="Select priority..."
              value={priorityId}
              onChange={(e) => {
                setPriorityId(e.target.value);
                if (errors.priorityId) setErrors((prev) => ({ ...prev, priorityId: undefined }));
              }}
              options={priorities.map((p) => ({
                value: p.priority_id,
                label: p.priority_name,
              }))}
              error={errors.priorityId}
              required
            />
          </div>

          <Textarea
            label="Detailed Description"
            placeholder="Describe what occurred, steps to reproduce, expected vs actual behavior..."
            rows={6}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
            }}
            error={errors.description}
            helperText="Minimum 10 characters required."
            required
          />

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => navigate('/tickets')}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isSubmitting}
              icon={<Send className="w-3.5 h-3.5" />}
            >
              Submit Ticket
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
