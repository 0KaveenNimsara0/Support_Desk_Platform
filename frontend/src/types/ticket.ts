export interface TicketMessage {
  message_id: number;
  ticket_id: number;
  sender_id: number;
  sender_name: string;
  sender_role: 'Customer' | 'Support' | 'Admin' | 'Unknown';
  message: string;
  created_at: string;
}

export interface Ticket {
  ticket_id: number;
  title: string;
  description: string;
  customer_name: string;
  category_name: string;
  priority_name: string;
  status_name: string;
  assigned_to: string | null;
  assigned_to_name: string | null;
  messages: TicketMessage[];
  created_at: string;
  updated_at: string;
}

export interface TicketListResponse {
  tickets: Ticket[];
  total: number;
}

export interface TicketCreatePayload {
  title: string;
  description: string;
  category_id: number;
  priority_id: number;
}

export interface TicketUpdatePayload {
  category_id?: number;
  priority_id?: number;
  status_id?: number;
  assigned_to?: string | null;
}

export interface TicketFilterParams {
  skip?: number;
  limit?: number;
  status_id?: number;
  category_id?: number;
  priority_id?: number;
  search?: string;
}
