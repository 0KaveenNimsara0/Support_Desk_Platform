import { apiClient } from './client';
import type {
  Ticket,
  TicketCreatePayload,
  TicketFilterParams,
  TicketListResponse,
  TicketMessage,
  TicketUpdatePayload,
} from '../types';

export const ticketApi = {
  getTickets: async (params?: TicketFilterParams): Promise<TicketListResponse> => {
    return apiClient<TicketListResponse>('/api/tickets/', {
      method: 'GET',
      params: params as Record<string, string | number | boolean | null | undefined>,
    });
  },

  getTicketById: async (ticketId: number): Promise<Ticket> => {
    return apiClient<Ticket>(`/api/tickets/${ticketId}`);
  },

  createTicket: async (data: TicketCreatePayload): Promise<Ticket> => {
    return apiClient<Ticket>('/api/tickets/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateTicket: async (ticketId: number, data: TicketUpdatePayload): Promise<Ticket> => {
    return apiClient<Ticket>(`/api/tickets/${ticketId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  addMessage: async (ticketId: number, message: string): Promise<TicketMessage> => {
    return apiClient<TicketMessage>(`/api/tickets/${ticketId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  },
};
