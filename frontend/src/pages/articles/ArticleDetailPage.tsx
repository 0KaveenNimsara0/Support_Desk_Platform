import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, User, Edit, Trash2 } from 'lucide-react';
import { articleApi } from '../../api';
import type {
  ArticleCreatePayload,
  ArticleUpdatePayload,
  KnowledgeArticle,
} from '../../types';
import { useAuth, useToast } from '../../hooks';
import { Spinner, Modal } from '../../components/common';
import { ArticleModal } from '../../components/articles';
import { formatDate } from '../../utils';

export const ArticleDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const articleId = Number(id);

  const { isStaff } = useAuth();
  const { error, success } = useToast();

  const [article, setArticle] = useState<KnowledgeArticle | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchArticle = useCallback(async () => {
    if (!articleId || isNaN(articleId)) {
      navigate('/articles');
      return;
    }
    setIsLoading(true);
    try {
      const data = await articleApi.getArticleById(articleId);
      setArticle(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load article';
      error(msg);
      navigate('/articles');
    } finally {
      setIsLoading(false);
    }
  }, [articleId, navigate, error]);

  useEffect(() => {
    // This effect synchronizes remote data and its loading state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchArticle();
  }, [fetchArticle]);

  const handleUpdate = async (data: ArticleCreatePayload | ArticleUpdatePayload) => {
    try {
      const updated = await articleApi.updateArticle(articleId, data as ArticleUpdatePayload);
      setArticle(updated);
      success('Article updated successfully.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Update failed';
      error(msg);
      throw err;
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await articleApi.deleteArticle(articleId);
      success('Article deleted successfully.');
      navigate('/articles');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete article';
      error(msg);
    } finally {
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
    }
  };

  if (isLoading || !article) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" className="text-slate-900" />
        <p className="text-xs text-slate-400 font-medium">Loading article content...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Navigation & Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          to="/articles"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors group"
        >
          <div className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center group-hover:bg-slate-50">
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
          </div>
          <span>Back to Knowledge Base</span>
        </Link>

        {isStaff && (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-all shadow-2xs cursor-pointer"
            >
              <Edit className="w-3.5 h-3.5" />
              <span>Edit Article</span>
            </button>
            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-bold transition-all shadow-2xs cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Article Container */}
      <div className="bg-white rounded-3xl border border-slate-100 p-8 sm:p-10 shadow-xs space-y-6">
        {/* Tags */}
        {article.tags && article.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center text-xs font-semibold bg-slate-50 text-slate-600 border border-slate-100 px-3 py-1 rounded-full"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Title */}
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
          {article.title}
        </h1>

        {/* Author & Timestamp bar */}
        <div className="flex items-center gap-4 text-xs text-slate-400 pb-6 border-b border-slate-100 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-bold text-[10px]">
              {article.author_name ? article.author_name.charAt(0).toUpperCase() : <User className="w-3 h-3" />}
            </div>
            <span>
              Author: <strong className="text-slate-700 font-semibold">{article.author_name}</strong>
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>Published on {formatDate(article.created_at)}</span>
          </div>

          {article.updated_at && (
            <div className="flex items-center gap-1.5">
              <span>Updated on {formatDate(article.updated_at)}</span>
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-wrap font-normal">
          {article.content}
        </div>
      </div>

      {/* Edit Article Modal */}
      {isStaff && (
        <ArticleModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSubmit={handleUpdate}
          initialData={article}
          mode="edit"
        />
      )}

      {/* Confirm Delete Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Knowledge Article"
        size="sm"
      >
        <div className="space-y-4 pt-2">
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Are you sure you want to permanently delete this article? This action cannot be undone.
          </p>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 rounded-full border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className="px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-50"
            >
              {isDeleting ? 'Deleting...' : 'Confirm Delete'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
