import React, { useState, useRef, useEffect, lazy, Suspense } from 'react';
import type { ArticleCreatePayload, ArticleUpdatePayload, KnowledgeArticle } from '../../types';
import { useLookup } from '../../hooks';
import { Input } from '../common';
const ArticleEditor = lazy(() => import('./ArticleEditor').then(module => ({ default: module.ArticleEditor })));
import { articleText, articleHtml } from '../../utils/articleContent';

interface ArticleModalProps {
  isOpen: boolean;
  onClose: () => void;
  article?: KnowledgeArticle | null;
  onSubmit: (data: ArticleCreatePayload | ArticleUpdatePayload) => Promise<void>;
  mode?: 'create' | 'edit';
  initialData?: KnowledgeArticle | null;
}

const ArticleModalForm: React.FC<ArticleModalProps> = ({
  onClose,
  article,
  initialData,
  onSubmit,
}) => {
  const { tags } = useLookup();
  const currentArticle = article || initialData;

  const [title, setTitle] = useState(currentArticle?.title ?? '');
  const [content, setContent] = useState(currentArticle?.content ?? '');
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>(() => tags.filter(t => currentArticle?.tags?.includes(t.tag_name)).map(t => t.tag_id));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; content?: string }>({});

  const dialog = useRef<HTMLDialogElement>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [saveError, setSaveError] = useState('');
  useEffect(() => { dialog.current?.showModal(); }, []);
  const close = () => { if (!isSubmitting && !isImporting) onClose(); };
  const isEditing = Boolean(currentArticle);

  const toggleTag = (tagId: number) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { title?: string; content?: string } = {};

    if (!title.trim() || title.trim().length < 5) {
      newErrors.title = 'Title must be at least 5 characters long';
    }
    if (articleText(content).length < 10) {
      newErrors.content = 'Content must be at least 10 characters long';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (isImporting) return;
    setSaveError('');
    setIsSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        content: articleHtml(content),
        tag_ids: selectedTagIds,
      });
      onClose();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save this article. Your draft is still here.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <dialog ref={dialog} className="article-dialog" aria-labelledby="article-editor-title" onCancel={e => { e.preventDefault(); close(); }}>
      <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
        <div><p className="text-xs font-bold text-emerald-700 uppercase tracking-widest">Knowledge workspace</p><h2 id="article-editor-title" className="text-2xl font-bold mt-1">{isEditing ? 'Edit article' : 'Create an article'}</h2></div>
        <button type="button" className="editor-tool" disabled={isSubmitting || isImporting} onClick={close} aria-label="Close article editor">Close</button>
      </div>
      <form onSubmit={handleSubmit} className="space-y-5 p-6">
        <Input
          label="Article Title"
          placeholder="e.g. How to Reset Your Account Password"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
          }}
          error={errors.title}
          required
        />

        <Suspense fallback={<p className="py-16 text-center text-slate-500">Loading editor…</p>}><ArticleEditor initialContent={currentArticle?.content ?? ''} onChange={setContent} onBusy={setIsImporting} /></Suspense>
        {errors.content && <p role="alert" className="text-sm text-rose-600">{errors.content}</p>}
        {saveError && <p role="alert" className="text-sm text-rose-600">{saveError}</p>}

        {/* Tag selection pills */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700 tracking-wide">
            Select Tags
          </label>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => {
              const isSelected = selectedTagIds.includes(tag.tag_id);
              return (
                <button
                  key={tag.tag_id}
                  type="button"
                  onClick={() => toggleTag(tag.tag_id)}
                  className={`text-xs px-3.5 py-1.5 rounded-full font-bold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                  }`}
                >
                  #{tag.tag_name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer actions */}
        <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
          <button
            type="button"
            onClick={close}
            disabled={isSubmitting || isImporting}
            className="px-5 py-2.5 rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || isImporting}
            className="px-6 py-2.5 rounded-full bg-slate-900 hover:bg-black text-white text-xs font-bold tracking-wide shadow-sm hover:shadow transition-all duration-200 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting
              ? 'Saving...'
              : isEditing
              ? 'Save Changes'
              : 'Publish Article'}
          </button>
        </div>
      </form>
    </dialog>
  );
};

export const ArticleModal: React.FC<ArticleModalProps> = (props) => (
  props.isOpen ? <ArticleModalForm key={(props.article || props.initialData)?.article_id ?? "new"} {...props} /> : null
);
