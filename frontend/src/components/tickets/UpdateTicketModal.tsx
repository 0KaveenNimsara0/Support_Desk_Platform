import React, { useState } from 'react';
import type { Ticket, TicketUpdatePayload } from '../../types';
import { useLookup } from '../../hooks';
import { Button, Modal, Select } from '../common';

interface UpdateTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  ticket: Ticket;
  onUpdate: (payload: TicketUpdatePayload) => Promise<void>;
}

export const UpdateTicketModal: React.FC<UpdateTicketModalProps> = ({
  isOpen,
  onClose,
  ticket,
  onUpdate,
}) => {
  const { categories, priorities, statuses } = useLookup();

  // Find initial IDs matching the names
  const initialCategory = categories.find((c) => c.category_name === ticket.category_name)?.category_id || '';
  const initialPriority = priorities.find((p) => p.priority_name === ticket.priority_name)?.priority_id || '';
  const initialStatus = statuses.find((s) => s.status_name === ticket.status_name)?.status_id || '';

  const [categoryId, setCategoryId] = useState<number | string>(initialCategory);
  const [priorityId, setPriorityId] = useState<number | string>(initialPriority);
  const [statusId, setStatusId] = useState<number | string>(initialStatus);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync state if ticket prop updates
  React.useEffect(() => {
    const cId = categories.find((c) => c.category_name === ticket.category_name)?.category_id || '';
    const pId = priorities.find((p) => p.priority_name === ticket.priority_name)?.priority_id || '';
    const sId = statuses.find((s) => s.status_name === ticket.status_name)?.status_id || '';
    setCategoryId(cId);
    setPriorityId(pId);
    setStatusId(sId);
  }, [ticket, categories, priorities, statuses]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload: TicketUpdatePayload = {};
      if (categoryId) payload.category_id = Number(categoryId);
      if (priorityId) payload.priority_id = Number(priorityId);
      if (statusId) payload.status_id = Number(statusId);

      await onUpdate(payload);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Update Ticket Properties"
      description={`Manage category, priority, and workflow status for Ticket #${ticket.ticket_id}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Select
          label="Ticket Status"
          value={statusId}
          onChange={(e) => setStatusId(e.target.value)}
          options={statuses.map((s) => ({ value: s.status_id, label: s.status_name }))}
        />

        <Select
          label="Ticket Priority"
          value={priorityId}
          onChange={(e) => setPriorityId(e.target.value)}
          options={priorities.map((p) => ({ value: p.priority_id, label: p.priority_name }))}
        />

        <Select
          label="Ticket Category"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          options={categories.map((c) => ({ value: c.category_id, label: c.category_name }))}
        />

        <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};
