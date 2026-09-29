import { apiClient } from './client';
import type {
  ArticleCreatePayload,
  ArticleFilterParams,
  ArticleListResponse,
  ArticleUpdatePayload,
  KnowledgeArticle,
} from '../types';

export const articleApi = {
  getArticles: async (params?: ArticleFilterParams): Promise<ArticleListResponse> => {
    return apiClient<ArticleListResponse>('/api/articles/', {
      method: 'GET',
      params: params as Record<string, string | number | boolean | null | undefined>,
    });
  },

  getArticleById: async (articleId: number): Promise<KnowledgeArticle> => {
    return apiClient<KnowledgeArticle>(`/api/articles/${articleId}`);
  },

  createArticle: async (data: ArticleCreatePayload): Promise<KnowledgeArticle> => {
    return apiClient<KnowledgeArticle>('/api/articles/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateArticle: async (articleId: number, data: ArticleUpdatePayload): Promise<KnowledgeArticle> => {
    return apiClient<KnowledgeArticle>(`/api/articles/${articleId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  deleteArticle: async (articleId: number): Promise<{ message: string }> => {
    return apiClient<{ message: string }>(`/api/articles/${articleId}`, {
      method: 'DELETE',
    });
  },
};
