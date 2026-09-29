import { apiClient } from './client';
import type { Category, Priority, Role, Sentiment, Status, Tag } from '../types';

export const lookupApi = {
  getCategories: async (): Promise<Category[]> => {
    return apiClient<Category[]>('/api/lookup/categories');
  },

  getPriorities: async (): Promise<Priority[]> => {
    return apiClient<Priority[]>('/api/lookup/priorities');
  },

  getStatuses: async (): Promise<Status[]> => {
    return apiClient<Status[]>('/api/lookup/statuses');
  },

  getRoles: async (): Promise<Role[]> => {
    return apiClient<Role[]>('/api/lookup/roles');
  },

  getTags: async (): Promise<Tag[]> => {
    return apiClient<Tag[]>('/api/lookup/tags');
  },

  getSentiments: async (): Promise<Sentiment[]> => {
    return apiClient<Sentiment[]>('/api/lookup/sentiments');
  },
};
