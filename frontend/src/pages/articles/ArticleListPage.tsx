import React, { useEffect, useState, useCallback } from 'react';
import { BookOpen, PlusCircle, Search, RefreshCw, Tag as TagIcon } from 'lucide-react';
import { articleApi } from '../../api';
import type {
  ArticleCreatePayload,
  ArticleFilterParams,
  ArticleUpdatePayload,
  KnowledgeArticle,
} from '../../types';
import { useAuth, useLookup, useToast, useDebounce } from '../../hooks';
import { Button, Spinner, EmptyState } from '../../components/common';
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
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            Knowledge Base
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {total} article{total === 1 ? '' : 's'} available to guide resolution and power AI drafts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchArticles}
            isLoading={isLoading}
            icon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh
          </Button>

          {isStaff && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsModalOpen(true)}
              icon={<PlusCircle className="w-4 h-4" />}
            >
              New Article
            </Button>
          )}
        </div>
      </div>

      {/* Search and Tag Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search knowledge articles by title, keywords or questions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
          />
        </div>

        {tags.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-slate-100">
            <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1 mr-1">
              <TagIcon className="w-3 h-3" /> Tags:
            </span>
            <button
              onClick={() => setSelectedTagId(undefined)}
              className={`text-xs px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                selectedTagId === undefined
                  ? 'bg-blue-600 text-white border-blue-600 font-semibold shadow-2xs'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              All Topics
            </button>
            {tags.map((tag) => {
              const isSelected = selectedTagId === tag.tag_id;
              return (
                <button
                  key={tag.tag_id}
                  onClick={() => setSelectedTagId(isSelected ? undefined : tag.tag_id)}
                  className={`text-xs px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600 text-white border-blue-600 font-semibold shadow-2xs'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  #{tag.tag_name}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Articles Grid */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Spinner size="lg" className="text-blue-600" />
          <p className="text-xs text-slate-500 font-medium">Loading knowledge articles...</p>
        </div>
      ) : articles.length === 0 ? (
        <EmptyState
          title="No articles found"
          description={
            search || selectedTagId
              ? 'No articles match your search criteria. Try modifying your search or tag filter.'
              : 'There are currently no knowledge-base articles available.'
          }
          action={
            isStaff && !search && !selectedTagId ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsModalOpen(true)}
                icon={<PlusCircle className="w-4 h-4" />}
              >
                Create First Article
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {articles.map((article) => (
            <ArticleCard key={article.article_id} article={article} />
          ))}
        </div>
      )}

      {/* Create Modal for Staff */}
      {isStaff && (
        <ArticleModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleCreateArticle}
        />
      )}
    </div>
  );
};
