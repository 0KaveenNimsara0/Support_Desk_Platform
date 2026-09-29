import { apiClient } from './client';
import type { HelpData, HelpFaq, FaqCreatePayload, FaqUpdatePayload } from '../types';

export const helpApi = {
  getHelpInfo: async (): Promise<HelpData> => {
    return apiClient<HelpData>('/api/help/info');
  },

  createFaq: async (data: FaqCreatePayload): Promise<HelpFaq> => {
    return apiClient<HelpFaq>('/api/help/faqs', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateFaq: async (faqId: number, data: FaqUpdatePayload): Promise<HelpFaq> => {
    return apiClient<HelpFaq>(`/api/help/faqs/${faqId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deleteFaq: async (faqId: number): Promise<{ message: string }> => {
    return apiClient<{ message: string }>(`/api/help/faqs/${faqId}`, {
      method: 'DELETE',
    });
  },
};
