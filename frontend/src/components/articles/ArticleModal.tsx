import React, { useState, useRef, useEffect, lazy, Suspense } from 'react';
import { X } from 'lucide-react';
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

interface ArticleDraft {
  title: string;
  content: string;
  selectedTagIds: number[];
}

function getDraftStorageKey(articleId?: number) {
  return `support-desk:article-draft:${articleId ?? 'new'}`;
}

function readDraft(key: string): { draft: ArticleDraft | null; error: string } {
  try {
    const stored = localStorage.getItem(key);
    if (!stored) return { draft: null, error: '' };
    const draft: unknown = JSON.parse(stored);
    if (
      typeof draft !== 'object' ||
      draft === null ||
      !('title' in draft) ||
      typeof draft.title !== 'string' ||
      !('content' in draft) ||
      typeof draft.content !== 'string' ||
      !('selectedTagIds' in draft) ||
      !Array.isArray(draft.selectedTagIds) ||
      !draft.selectedTagIds.every((id: unknown) => typeof id === 'number')
    ) {
      throw new Error('The saved article draft is invalid.');
    }
    return { draft: draft as ArticleDraft, error: '' };
  } catch (error) {
    return {
      draft: null,
      error: error instanceof Error ? error.message : 'Unable to load the saved draft.',
    };
  }
}

const ArticleModalForm: React.FC<ArticleModalProps> = ({
  onClose,
  article,
  initialData,
  onSubmit,
}) => {
  const { tags } = useLookup();
  const currentArticle = article || initialData;
  const draftKey = getDraftStorageKey(currentArticle?.article_id);
  const [storedDraft] = useState(() => readDraft(draftKey));

  const [title, setTitle] = useState(storedDraft.draft?.title ?? currentArticle?.title ?? '');
  const [content, setContent] = useState(storedDraft.draft?.content ?? currentArticle?.content ?? '');
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>(() => storedDraft.draft?.selectedTagIds ?? tags.filter(t => currentArticle?.tags?.includes(t.tag_name)).map(t => t.tag_id));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; content?: string }>({});
  const [draftEnabled, setDraftEnabled] = useState(Boolean(storedDraft.draft));
  const [draftStatus, setDraftStatus] = useState('');
  const [draftError, setDraftError] = useState(storedDraft.error);
  const [editorReset, setEditorReset] = useState(0);

  const dialog = useRef<HTMLDialogElement>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [saveError, setSaveError] = useState('');
  useEffect(() => { dialog.current?.showModal(); }, []);
  const saveDraft = () => {
    try {
      localStorage.setItem(draftKey, JSON.stringify({ title, content, selectedTagIds } satisfies ArticleDraft));
      setDraftEnabled(true);
      setDraftStatus('Draft saved on this device.');
      setDraftError('');
      return true;
    } catch (error) {
      setDraftError(error instanceof Error ? `Unable to save draft: ${error.message}` : 'Unable to save draft on this device.');
      setDraftStatus('');
      return false;
    }
  };
  const close = () => {
    if (isSubmitting || isImporting) return;
    if (draftEnabled && !saveDraft()) return;
    onClose();
  };
  useEffect(() => {
    if (!draftEnabled) return;
    const timeout = window.setTimeout(() => {
      try {
        localStorage.setItem(draftKey, JSON.stringify({ title, content, selectedTagIds } satisfies ArticleDraft));
        setDraftStatus('Draft autosaved.');
        setDraftError('');
      } catch (error) {
        setDraftError(error instanceof Error ? `Unable to save draft: ${error.message}` : 'Unable to save draft on this device.');
        setDraftStatus('');
      }
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [content, draftEnabled, draftKey, selectedTagIds, title]);
  const clearDraft = () => {
    try {
      localStorage.removeItem(draftKey);
      setTitle(currentArticle?.title ?? '');
      setContent(currentArticle?.content ?? '');
      setSelectedTagIds(tags.filter(t => currentArticle?.tags?.includes(t.tag_name)).map(t => t.tag_id));
      setDraftEnabled(false);
      setEditorReset(value => value + 1);
      setDraftStatus('Draft cleared.');
      setDraftError('');
    } catch (error) {
      setDraftError(error instanceof Error ? `Unable to clear draft: ${error.message}` : 'Unable to clear draft.');
      setDraftStatus('');
    }
  };
  const isEditing = Boolean(currentArticle);

  const toggleTag = (tagId: number) => {
    setDraftEnabled(true);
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
      try {
        localStorage.removeItem(draftKey);
      } catch (error) {
        setDraftError(error instanceof Error ? `Article saved, but draft cleanup failed: ${error.message}` : 'Article saved, but draft cleanup failed.');
      }
      onClose();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save this article. Your draft is still here.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <dialog ref={dialog} className="article-dialog" aria-labelledby="article-editor-title" onClick={e => { if (e.target === dialog.current) close(); }} onCancel={e => { e.preventDefault(); close(); }}>
      <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
        <div><p className="text-xs font-bold text-emerald-700 uppercase tracking-widest">Knowledge workspace</p><h2 id="article-editor-title" className="text-2xl font-bold mt-1">{isEditing ? 'Edit article' : 'Create an article'}</h2></div>
        <button type="button" className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors shrink-0 cursor-pointer disabled:opacity-50" disabled={isSubmitting || isImporting} onClick={close} aria-label="Close article editor" title="Close article editor"><X size={18} /></button>
      </div>
      <form onSubmit={handleSubmit} className="space-y-5 p-6">
        <Input
          label="Article Title"
          placeholder="e.g. How to Reset Your Account Password"
          value={title}
          onChange={(e) => {
            setDraftEnabled(true);
            setTitle(e.target.value);
            if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
          }}
          error={errors.title}
          required
        />

        <Suspense fallback={<p className="py-16 text-center text-slate-500">Loading editor…</p>}><ArticleEditor key={editorReset} initialContent={content} onChange={value => { setDraftEnabled(true); setContent(value); }} onBusy={setIsImporting} /></Suspense>
        {errors.content && <p role="alert" className="text-sm text-rose-600">{errors.content}</p>}
        {saveError && <p role="alert" className="text-sm text-rose-600">{saveError}</p>}
        {draftStatus && <p role="status" className="text-sm text-emerald-700">{draftStatus}</p>}
        {draftError && <p role="alert" className="text-sm text-rose-600">{draftError}</p>}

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
          <button type="button" onClick={saveDraft} disabled={isSubmitting || isImporting} className="px-5 py-2.5 rounded-full border border-emerald-200 text-emerald-800 hover:bg-emerald-50 text-xs font-bold transition-all cursor-pointer disabled:opacity-50">Save draft</button>
          <button type="button" onClick={clearDraft} disabled={isSubmitting || isImporting} className="px-5 py-2.5 rounded-full border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold transition-all cursor-pointer disabled:opacity-50">Clear draft</button>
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
