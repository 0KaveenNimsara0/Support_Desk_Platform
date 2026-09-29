export interface Category {
  category_id: number;
  category_name: string;
}

export interface Priority {
  priority_id: number;
  priority_name: string;
  priority_level: number;
}

export interface Status {
  status_id: number;
  status_name: string;
}

export interface Role {
  role_id: number;
  role_name: string;
}

export interface Tag {
  tag_id: number;
  tag_name: string;
}

export interface Sentiment {
  sentiment_id: number;
  sentiment_name: string;
}
