export interface KnowledgeArticle {
  article_id: number;
  title: string;
  content: string;
  author_name: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface ArticleListResponse {
  articles: KnowledgeArticle[];
  total: number;
}

export interface ArticleCreatePayload {
  title: string;
  content: string;
  tag_ids: number[];
}

export interface ArticleUpdatePayload {
  title?: string;
  content?: string;
  tag_ids?: number[];
}

export interface ArticleFilterParams {
  skip?: number;
  limit?: number;
  search?: string;
  tag_id?: number;
}
