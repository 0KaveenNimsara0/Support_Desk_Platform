import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Edit, Trash2 } from 'lucide-react';
import { articleApi } from '../../api';
import type {
  ArticleCreatePayload,
  ArticleUpdatePayload,
  KnowledgeArticle,
} from '../../types';
import { useAuth, useToast } from '../../hooks';
import { Spinner, Modal } from '../../components/common';
import { ArticleModal } from '../../components/articles';
import { ArticleReader } from '../../components/articles/ArticleReader';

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
    <div className="w-full">
      <ArticleReader article={article} actions={isStaff ? <>
        <button type="button" onClick={async () => { if (document.fullscreenElement) await document.exitFullscreen(); setIsEditModalOpen(true); }} className="editor-tool inline-flex items-center gap-2"><Edit size={15} /> Edit Article</button>
        <button type="button" onClick={async () => { if (document.fullscreenElement) await document.exitFullscreen(); setIsDeleteModalOpen(true); }} className="editor-tool inline-flex items-center gap-2 text-rose-700"><Trash2 size={15} /> Delete</button>
      </> : null} />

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
