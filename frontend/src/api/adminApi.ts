import { apiClient } from './client';
import type { SupportAgentOption } from '../types';

export const adminApi = {
  getSupportAgents: async (): Promise<SupportAgentOption[]> => {
    return apiClient<SupportAgentOption[]>('/api/admin/support-agents');
  },
};
