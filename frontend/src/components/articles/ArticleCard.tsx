import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, User, ArrowRight } from 'lucide-react';
import type { KnowledgeArticle } from '../../types';
import { articleText } from '../../utils/articleContent';
import { formatDate } from '../../utils';

interface ArticleCardProps {
  article: KnowledgeArticle;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({ article }) => {
  return (
    <Link
      to={`/articles/${article.article_id}`}
      className="bg-white rounded-3xl border border-slate-100 hover:border-slate-200 hover:shadow-xl transition-all duration-300 p-6 flex flex-col justify-between group cursor-pointer"
    >
      <div>
        {/* Tags */}
        {article.tags && article.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3.5">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center text-[11px] font-semibold bg-slate-50 text-slate-600 border border-slate-100 px-2.5 py-0.5 rounded-full"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Title */}
        <h4 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-slate-700 transition-colors line-clamp-2 leading-snug">
          {article.title}
        </h4>

        {/* Snippet */}
        <p className="text-xs sm:text-sm text-slate-500 line-clamp-3 leading-relaxed mt-2">
          {articleText(article.content)}
        </p>
      </div>

      {/* Footer Info */}
      <div className="pt-4 mt-5 border-t border-slate-50 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-bold text-[10px] shrink-0">
            {article.author_name ? article.author_name.charAt(0).toUpperCase() : <User className="w-3 h-3" />}
          </div>
          <span className="text-slate-700 font-semibold truncate max-w-[120px]">
            {article.author_name}
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="inline-flex items-center gap-1 text-[11px] text-slate-400">
            <Clock className="w-3 h-3" />
            <span>{formatDate(article.created_at)}</span>
          </div>

          <div className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 group-hover:border-slate-900 group-hover:bg-slate-900 group-hover:text-white transition-all shadow-2xs">
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      </div>
    </Link>
  );
};
