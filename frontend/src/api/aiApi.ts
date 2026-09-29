import { apiClient } from './client';
import type { AIAnalyzeResult, AIDraftReplyResult } from '../types';

export const aiApi = {
  analyzeTicket: async (ticketId: number): Promise<AIAnalyzeResult> => {
    return apiClient<AIAnalyzeResult>(`/api/tickets/${ticketId}/ai/analyze`, {
      method: 'POST',
    });
  },

  generateDraftReply: async (ticketId: number): Promise<AIDraftReplyResult> => {
    return apiClient<AIDraftReplyResult>(`/api/tickets/${ticketId}/ai/draft-reply`, {
      method: 'POST',
    });
  },
};
