import { Sparkles, LockKeyhole } from 'lucide-react';

/** Layout reserved for article summaries; no generated content or AI requests yet. */
export function ArticleSummaryPlaceholder() {
  return <section aria-labelledby="article-summary-title" className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50/80 to-white overflow-hidden">
    <div className="flex items-center justify-between gap-2 px-5 pt-5">
      <h2 id="article-summary-title" className="inline-flex items-center gap-2 font-bold text-sm text-slate-800"><Sparkles size={17} className="text-emerald-600" /> AI Summary</h2>
      <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-1 bg-white border border-emerald-100 rounded-full text-emerald-700">Coming soon</span>
    </div>
    <div className="relative p-5 min-h-56">
      <div data-testid="summary-placeholder" aria-hidden="true" className="blur-[4px] select-none pointer-events-none space-y-4 opacity-50 pt-3">
        <div className="h-3 bg-slate-300 rounded w-4/5" /><div className="h-3 bg-slate-300 rounded" /><div className="h-3 bg-slate-300 rounded w-3/4" />
        <div className="pt-4 space-y-3"><div className="h-2.5 bg-emerald-300 rounded w-5/6" /><div className="h-2.5 bg-emerald-300 rounded w-full" /><div className="h-2.5 bg-emerald-300 rounded w-2/3" /></div>
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 bg-white/35">
        <span className="p-2.5 bg-white border border-emerald-100 rounded-xl shadow-sm mb-3"><LockKeyhole size={18} className="text-emerald-700" /></span>
        <p className="text-sm font-semibold text-slate-800">A quicker way to catch up</p>
        <p className="text-xs text-slate-600 leading-relaxed mt-2">An AI-generated summary and key takeaways will appear here when the AI feature is available.</p>
      </div>
    </div>
  </section>;
}
