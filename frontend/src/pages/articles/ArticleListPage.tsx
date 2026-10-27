import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Search, RefreshCw, BookOpen, X } from 'lucide-react';
import { articleApi } from '../../api';
import type {
  ArticleCreatePayload,
  ArticleFilterParams,
  ArticleUpdatePayload,
  KnowledgeArticle,
} from '../../types';
import { useAuth, useLookup, useToast, useDebounce } from '../../hooks';
import { Spinner } from '../../components/common';
import { ArticleCard, ArticleModal } from '../../components/articles';

export const ArticleListPage: React.FC = () => {
  const { isStaff } = useAuth();
  const { tags } = useLookup();
  const { error, success } = useToast();

  const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedTagId, setSelectedTagId] = useState<number | undefined>(undefined);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const fetchArticles = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: ArticleFilterParams = {
        limit: 50,
      };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (selectedTagId) params.tag_id = selectedTagId;

      const data = await articleApi.getArticles(params);
      setArticles(data.articles);
      setTotal(data.total);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load articles';
      error(msg);
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, selectedTagId, error]);

  useEffect(() => {
    // This effect synchronizes remote data and its loading state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchArticles();
  }, [fetchArticles]);

  const handleCreateArticle = async (data: ArticleCreatePayload | ArticleUpdatePayload) => {
    try {
      await articleApi.createArticle(data as ArticleCreatePayload);
      success('Article published successfully.');
      fetchArticles();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create article';
      error(msg);
      throw err;
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Row matching Dashboard Style */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] tracking-tight">
            Knowledge Base
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-medium mt-0.5">
            {total} article{total === 1 ? '' : 's'} available to guide resolution and power AI drafts
          </p>
        </div>

        {/* Top Right Action Controls */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={fetchArticles}
            disabled={isLoading}
            className="w-10 h-10 rounded-full border border-slate-200/90 flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
            title="Refresh articles"
            aria-label="Refresh articles"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          {isStaff && (
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 bg-slate-900 hover:bg-black text-white px-5 py-2.5 rounded-full font-bold text-xs tracking-wide shadow-sm hover:shadow transition-all duration-200 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Article</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Search & Tag Filters Bar */}
      <div className="space-y-3.5">
        {/* Search Pill Input */}
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search knowledge articles by title, keywords or questions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-9 py-2.5 text-xs sm:text-sm rounded-full border border-slate-200 bg-slate-50/70 hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all shadow-2xs"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded-full cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Tag Pill Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          <button
            type="button"
            onClick={() => setSelectedTagId(undefined)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              selectedTagId === undefined
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
            }`}
          >
            All Topics
          </button>
          {tags.map((t) => (
            <button
              key={t.tag_id}
              type="button"
              onClick={() =>
                setSelectedTagId(selectedTagId === t.tag_id ? undefined : t.tag_id)
              }
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                selectedTagId === t.tag_id
                  ? 'bg-slate-900 text-white shadow-xs font-bold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
              }`}
            >
              #{t.tag_name}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Article Grid */}
      {isLoading ? (
        <div className="py-24 flex flex-col items-center justify-center gap-3">
          <Spinner size="lg" className="text-slate-900" />
          <p className="text-xs text-slate-400 font-medium">Loading knowledge articles...</p>
        </div>
      ) : articles.length === 0 ? (
        <div className="py-16 px-6 bg-slate-50/60 rounded-3xl border border-slate-100 flex flex-col items-center justify-center text-center max-w-lg mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-white shadow-xs border border-slate-100 flex items-center justify-center text-slate-400 mb-4">
            <BookOpen className="w-6 h-6 stroke-[1.5]" />
          </div>
          <h3 className="text-base font-bold text-slate-900 mb-1">No articles found</h3>
          <p className="text-xs text-slate-500 max-w-sm mb-6 leading-relaxed">
            {search || selectedTagId
              ? 'No articles match your search or selected tag. Try clearing your filters.'
              : 'Knowledge base is currently empty.'}
          </p>

          {search || selectedTagId ? (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedTagId(undefined);
              }}
              className="px-5 py-2 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-all shadow-2xs cursor-pointer"
            >
              Reset Filters
            </button>
          ) : isStaff ? (
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 bg-slate-900 hover:bg-black text-white px-5 py-2.5 rounded-full font-bold text-xs tracking-wide shadow-sm hover:shadow transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create First Article</span>
            </button>
          ) : null}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {articles.map((article) => (
            <ArticleCard key={article.article_id} article={article} />
          ))}
        </div>
      )}

      {/* Modal for creating a new article */}
      <ArticleModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateArticle}
        mode="create"
      />
    </div>
  );
};
