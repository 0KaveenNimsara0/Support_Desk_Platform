import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Maximize2, Minimize2, Clock, BookOpen } from 'lucide-react';
import type { KnowledgeArticle } from '../../types';
import { articleHtml, articleText } from '../../utils/articleContent';
import { formatDate } from '../../utils';
import './articles.css';
import { ArticleSummaryPlaceholder } from './ArticleSummaryPlaceholder';

export function ArticleReader({ article, actions }: { article: KnowledgeArticle; actions: ReactNode }) {
  const [largeText, setLargeText] = useState(false);
  const [full, setFull] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const change = () => setFull(document.fullscreenElement === container.current);
    document.addEventListener('fullscreenchange', change);
    return () => document.removeEventListener('fullscreenchange', change);
  }, []);
  const rendered = useMemo(() => {
    const doc = new DOMParser().parseFromString(articleHtml(article.content), 'text/html');
    const headings = Array.from(doc.querySelectorAll('h1,h2,h3')).map((heading, index) => {
      heading.id = `article-section-${index}`;
      return { id: heading.id, text: heading.textContent || '', level: heading.tagName };
    });
    return { html: doc.body.innerHTML, headings };
  }, [article.content]);
  const readingTime = Math.max(1, Math.ceil(articleText(article.content).split(/\s+/).length / 200));
  const [fullError, setFullError] = useState('');
  const toggleFull = async () => {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await container.current?.requestFullscreen(); }
    catch { setFullError('Fullscreen is unavailable in this browser. You can still read the complete article below.'); }
  };
  return <div ref={container} className="bg-white w-full min-h-full overflow-y-auto rounded-2xl" style={full ? { padding: '32px', height: '100vh' } : undefined}>
    <div className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-200 pb-5">
      <Link to="/articles" className="inline-flex items-center gap-2 text-sm text-slate-600"><ArrowLeft size={17} /> Knowledge Base</Link>
      <div className="flex flex-wrap gap-2 items-center">{actions}
        <button className="editor-tool" type="button" onClick={() => setLargeText(!largeText)} aria-pressed={largeText}>{largeText ? 'Standard text' : 'Larger text'}</button>
        <button className="editor-tool inline-flex gap-2 items-center" type="button" onClick={() => { void toggleFull(); }}>{full ? <Minimize2 size={15} /> : <Maximize2 size={15} />}{full ? 'Exit fullscreen' : 'Fullscreen'}</button>
      </div>
    </div>
    {fullError && <p role="status" className="text-sm text-slate-600 mt-4">{fullError}</p>}
    <div className="grid xl:grid-cols-[minmax(0,1fr)_300px] gap-12 w-full py-10 lg:py-14">
      <article className="min-w-0 w-full">
        <div className="flex flex-wrap gap-2 mb-5">{article.tags.map(tag => <span key={tag} className="text-xs font-semibold text-emerald-800 bg-emerald-50 rounded-full px-3 py-1">#{tag}</span>)}</div>
        <h1 className="text-3xl md:text-5xl font-extrabold leading-tight tracking-tight text-slate-900">{article.title}</h1>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500 mt-6 pb-8 border-b border-slate-200">
          <span className="font-semibold text-slate-700">By {article.author_name}</span><span className="flex items-center gap-1.5"><Clock size={14} />{readingTime} min read</span><span>Updated {formatDate(article.updated_at)}</span>
        </div>
        <div data-testid="article-body" className="article-prose mt-9" style={{ fontSize: largeText ? '21px' : undefined }} dangerouslySetInnerHTML={{ __html: rendered.html }} />
        <div className="border-t border-slate-200 mt-14 pt-6 text-sm text-slate-500">Published {formatDate(article.created_at)} · Knowledge Base</div>
      </article>
      <aside className="min-w-0"><div className="xl:sticky xl:top-8 space-y-7"><div className="border-l border-slate-200 pl-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest font-bold text-slate-500 mb-5"><BookOpen size={15} /> On this page</div>
        {rendered.headings.length ? <nav aria-label="Article sections" className="space-y-3">{rendered.headings.map(h => <button type="button" key={h.id} className="block text-left text-sm text-slate-600 hover:text-emerald-700" style={{ paddingLeft: h.level === 'H3' ? 12 : 0 }} onClick={() => container.current?.querySelector(`#${h.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>{h.text}</button>)}</nav> : <p className="text-sm text-slate-400 leading-relaxed">A quick guide from your support team.</p>}
      </div><ArticleSummaryPlaceholder /></div></aside>
    </div>
  </div>;
}
