import React, { createContext, useCallback, useEffect, useState } from 'react';
import { lookupApi } from '../api';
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

export const LookupProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [priorities, setPriorities] = useState<Priority[]>([]);
  const [statuses, setStatuses] = useState<Status[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [sentiments, setSentiments] = useState<Sentiment[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshLookups = useCallback(async () => {
    setIsLoading(true);
    try {
      const [cats, pris, stats, rls, tgs, sents] = await Promise.all([
        lookupApi.getCategories().catch(() => []),
        lookupApi.getPriorities().catch(() => []),
        lookupApi.getStatuses().catch(() => []),
        lookupApi.getRoles().catch(() => []),
        lookupApi.getTags().catch(() => []),
        lookupApi.getSentiments().catch(() => []),
      ]);
      setCategories(cats);
      setPriorities(pris);
      setStatuses(stats);
      setRoles(rls);
      setTags(tgs);
      setSentiments(sents);
    } catch (e) {
      console.error('Failed to load lookups:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshLookups();
  }, [refreshLookups]);

  const getCategoryName = (id: number): string => {
    return categories.find((c) => c.category_id === id)?.category_name || 'Unknown';
  };

  const getPriorityName = (id: number): string => {
    return priorities.find((p) => p.priority_id === id)?.priority_name || 'Unknown';
  };

  const getStatusName = (id: number): string => {
    return statuses.find((s) => s.status_id === id)?.status_name || 'Unknown';
  };

  const getTagName = (id: number): string => {
    return tags.find((t) => t.tag_id === id)?.tag_name || 'Unknown';
  };

  return (
    <LookupContext.Provider
      value={{
        categories,
        priorities,
        statuses,
        roles,
        tags,
        sentiments,
        isLoading,
        refreshLookups,
        getCategoryName,
        getPriorityName,
        getStatusName,
        getTagName,
      }}
    >
      {children}
    </LookupContext.Provider>
  );
};
