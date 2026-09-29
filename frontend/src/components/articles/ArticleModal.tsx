import React, { useState, useEffect } from 'react';
import type { ArticleCreatePayload, ArticleUpdatePayload, KnowledgeArticle } from '../../types';
import { useLookup } from '../../hooks';
import { Input, Modal, Textarea } from '../common';

interface ArticleModalProps {
  isOpen: boolean;
  onClose: () => void;
  article?: KnowledgeArticle | null;
  onSubmit: (data: ArticleCreatePayload | ArticleUpdatePayload) => Promise<void>;
  mode?: 'create' | 'edit';
  initialData?: KnowledgeArticle | null;
}

export const ArticleModal: React.FC<ArticleModalProps> = ({
  isOpen,
  onClose,
  article,
  initialData,
  onSubmit,
}) => {
  const { tags } = useLookup();
  const currentArticle = article || initialData;

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; content?: string }>({});

  const isEditing = Boolean(currentArticle);

  useEffect(() => {
    if (currentArticle) {
      setTitle(currentArticle.title);
      setContent(currentArticle.content);
      const matchingTagIds = tags
        .filter((t) => currentArticle.tags?.includes(t.tag_name))
        .map((t) => t.tag_id);
      setSelectedTagIds(matchingTagIds);
    } else {
      setTitle('');
      setContent('');
      setSelectedTagIds([]);
    }
    setErrors({});
  }, [currentArticle, tags, isOpen]);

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
    if (!content.trim() || content.trim().length < 10) {
      newErrors.content = 'Content must be at least 10 characters long';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        content: content.trim(),
        tag_ids: selectedTagIds,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Knowledge Article' : 'Create Knowledge Article'}
      description="Articles help customers resolve common issues and power the AI draft assistant."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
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

        <Textarea
          label="Article Content"
          placeholder="Detailed explanation, instructions or documentation..."
          rows={6}
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            if (errors.content) setErrors((prev) => ({ ...prev, content: undefined }));
          }}
          error={errors.content}
          required
        />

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
            onClick={onClose}
            disabled={isSubmitting}
            className="px-5 py-2.5 rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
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
    </Modal>
  );
};
