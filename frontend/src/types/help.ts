export interface SystemStatus {
  platform_version: string;
  api_status: string;
  database_status: string;
  ai_engine_status: string;
  ai_model: string;
}

export interface ContactInfo {
  email: string;
  phone: string;
  hours: string;
  sla: string;
}

export interface FAQItem {
  faq_id?: number;
  q: string;
  a: string;
  order_index?: number;
  created_at?: string;
}

export interface FAQCategory {
  category: string;
  questions: FAQItem[];
}

export interface HelpData {
  system_status: SystemStatus;
  contact_info: ContactInfo;
  faq_categories: FAQCategory[];
}

export interface FaqCreatePayload {
  category: string;
  question: string;
  answer: string;
  order_index?: number;
}

export interface FaqUpdatePayload {
  category?: string;
  question?: string;
  answer?: string;
  order_index?: number;
  is_published?: boolean;
}

export interface HelpFaq {
  faq_id: number;
  category: string;
  question: string;
  answer: string;
  order_index: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}
