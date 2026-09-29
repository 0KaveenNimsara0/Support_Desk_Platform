import { apiClient } from './client';
import type { AIChatRequest, AIChatResponse, AIChatSession } from '../types';

export const copilotApi = {
  sendMessage: async (data: AIChatRequest): Promise<AIChatResponse> => {
    return apiClient<AIChatResponse>('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getHistory: async (): Promise<AIChatSession[]> => {
    return apiClient<AIChatSession[]>('/api/ai/history');
  },

  deleteSession: async (sessionId: string): Promise<{ message: string }> => {
    return apiClient<{ message: string }>(`/api/ai/history/${sessionId}`, {
      method: 'DELETE',
    });
  },
};
