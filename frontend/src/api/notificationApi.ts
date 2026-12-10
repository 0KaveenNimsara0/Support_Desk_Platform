import { apiClient } from './client';
import type { Notification, NotificationListResponse } from '../types';

export const notificationApi = {
  getNotifications: async (): Promise<NotificationListResponse> => {
    return apiClient<NotificationListResponse>('/api/notifications/');
  },

  markAsRead: async (notificationId: number): Promise<Notification> => {
    return apiClient<Notification>(`/api/notifications/${notificationId}/read`, {
      method: 'PATCH',
    });
  },

  markAllAsRead: async (): Promise<{ updated: number }> => {
    return apiClient<{ updated: number }>('/api/notifications/read-all', {
      method: 'POST',
    });
  },
};
