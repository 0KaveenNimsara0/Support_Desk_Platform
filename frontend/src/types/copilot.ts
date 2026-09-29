export interface AIChatRequest {
  message: string;
  session_id?: string;
}

export interface AIChatResponse {
  session_id: string;
  reply: string;
  created_at: string;
}

export interface AIChatMessage {
  id?: number;
  session_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export interface AIChatSession {
  session_id: string;
  title: string;
  last_message: string;
  created_at: string;
  messages: AIChatMessage[];
}
