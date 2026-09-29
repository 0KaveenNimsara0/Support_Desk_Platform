import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, User, Tag as TagIcon, Edit, Trash2 } from 'lucide-react';
import { articleApi } from '../../api';
import type {
  ArticleCreatePayload,
  ArticleUpdatePayload,
  KnowledgeArticle,
} from '../../types';
import { useAuth, useToast } from '../../hooks';
import { Button, Card, Spinner, Modal } from '../../components/common';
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
        <Spinner size="lg" className="text-blue-600" />
        <p className="text-xs text-slate-500 font-medium">Loading article content...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Top Navigation & Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Link
          to="/articles"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Knowledge Base
        </Link>

        {isStaff && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditModalOpen(true)}
              icon={<Edit className="w-3.5 h-3.5" />}
            >
              Edit Article
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setIsDeleteModalOpen(true)}
              icon={<Trash2 className="w-3.5 h-3.5" />}
            >
              Delete
            </Button>
          </div>
        )}
      </div>

      {/* Main Article Container */}
      <Card className="p-6 sm:p-8">
        {/* Tags */}
        {article.tags && article.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100 px-2.5 py-0.5 rounded-md"
              >
                <TagIcon className="w-3 h-3 text-blue-400" />
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Title */}
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 leading-tight mb-4">
          {article.title}
        </h1>

        {/* Author & Timestamp bar */}
        <div className="flex items-center gap-4 text-xs text-slate-500 pb-5 mb-6 border-b border-slate-100 flex-wrap">
          <div className="flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-slate-400" />
            <span>Author: <strong className="text-slate-700">{article.author_name}</strong></span>
          </div>

          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>Published: {formatDate(article.created_at)}</span>
          </div>

          {article.updated_at && (
            <div className="flex items-center gap-1.5">
              <span>Updated: {formatDate(article.updated_at)}</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
          {article.content}
        </div>
      </Card>

      {/* Edit Modal */}
      {isStaff && (
        <ArticleModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          article={article}
          onSubmit={handleUpdate}
        />
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Knowledge Article"
        description="Are you sure you want to delete this article? This action cannot be undone."
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsDeleteModalOpen(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={handleDelete}
              isLoading={isDeleting}
              icon={<Trash2 className="w-3.5 h-3.5" />}
            >
              Confirm Delete
            </Button>
          </div>
        }
      >
        <p className="text-xs text-slate-600">
          This will permanently remove <strong className="text-slate-900">&ldquo;{article.title}&rdquo;</strong> from
          the knowledge base and any AI context searches.
        </p>
      </Modal>
    </div>
  );
};
