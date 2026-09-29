import React, { useState, useEffect } from 'react';
import type { ArticleCreatePayload, ArticleUpdatePayload, KnowledgeArticle } from '../../types';
import { useLookup } from '../../hooks';
import { Button, Input, Modal, Textarea } from '../common';

interface ArticleModalProps {
  isOpen: boolean;
  onClose: () => void;
  article?: KnowledgeArticle | null;
  onSubmit: (data: ArticleCreatePayload | ArticleUpdatePayload) => Promise<void>;
}

export const ArticleModal: React.FC<ArticleModalProps> = ({
  isOpen,
  onClose,
  article,
  onSubmit,
}) => {
  const { tags } = useLookup();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; content?: string }>({});

  const isEditing = Boolean(article);

  useEffect(() => {
    if (article) {
      setTitle(article.title);
      setContent(article.content);
      // Map string tags to IDs
      const matchingTagIds = tags
        .filter((t) => article.tags?.includes(t.tag_name))
        .map((t) => t.tag_id);
      setSelectedTagIds(matchingTagIds);
    } else {
      setTitle('');
      setContent('');
      setSelectedTagIds([]);
    }
    setErrors({});
  }, [article, tags, isOpen]);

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
      <form onSubmit={handleSubmit} className="space-y-4">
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
          rows={7}
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            if (errors.content) setErrors((prev) => ({ ...prev, content: undefined }));
          }}
          error={errors.content}
          required
        />

        <div>
          <label className="block text-xs font-semibold text-slate-700 tracking-wide mb-1.5">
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
        </div>

        <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Publish Article'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
