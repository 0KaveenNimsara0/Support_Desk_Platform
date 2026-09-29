export interface AIAnalyzeResult {
  summary: string | null;
  suggested_category: string | null;
  suggested_priority: string | null;
  sentiment: string | null;
  suggestion_reason: string | null;
  model_name: string | null;
  created_at: string;
}

export interface AIDraftReplyResult {
  draft_reply: string;
  model_name: string | null;
  created_at: string;
}
