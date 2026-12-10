export interface Notification {
  notification_id: number;
  ticket_id: number;
  event_type: 'ticket_created' | 'new_reply' | 'assignment_changed' | 'ticket_updated';
  title: string;
  message: string;
  created_at: string;
  read_at: string | null;
}

export interface NotificationListResponse {
  notifications: Notification[];
  unread_count: number;
}
