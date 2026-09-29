import React from 'react';
import { Link } from 'react-router-dom';
import { Tag as TagIcon, Clock, User, ArrowRight } from 'lucide-react';
import type { KnowledgeArticle } from '../../types';
import { formatDate } from '../../utils';

interface ArticleCardProps {
  article: KnowledgeArticle;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({ article }) => {
  return (
    <Link
      to={`/articles/${article.article_id}`}
      className="block bg-white rounded-xl border border-slate-200/90 hover:border-blue-400 hover:shadow-md transition-all duration-200 p-5 group flex flex-col justify-between"
    >
      <div>
        {/* Tags */}
        {article.tags && article.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 text-[11px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md"
              >
                <TagIcon className="w-2.5 h-2.5 text-slate-400" />
                {tag}
              </span>
            ))}
          </div>
        )}

        <h4 className="text-base font-semibold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 mb-2">
          {article.title}
        </h4>

        <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed mb-4">
          {article.content}
        </p>
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <User className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-600 font-medium">{article.author_name}</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-[11px]">
            <Clock className="w-3 h-3" />
            <span>{formatDate(article.created_at)}</span>
          </div>

          <span className="text-blue-600 group-hover:translate-x-1 transition-transform">
            <ArrowRight className="w-4 h-4" />
          </span>
        </div>
      </div>
    </Link>
  );
};
