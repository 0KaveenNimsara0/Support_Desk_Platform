import { createContext } from 'react';
import type { Category, Priority, Role, Sentiment, Status, Tag } from '../types';

export interface LookupContextType {
  categories: Category[];
  priorities: Priority[];
  statuses: Status[];
  roles: Role[];
  tags: Tag[];
  sentiments: Sentiment[];
  isLoading: boolean;
  refreshLookups: () => Promise<void>;
  getCategoryName: (id: number) => string;
  getPriorityName: (id: number) => string;
  getStatusName: (id: number) => string;
  getTagName: (id: number) => string;
}

export const LookupContext = createContext<LookupContextType | undefined>(undefined);

