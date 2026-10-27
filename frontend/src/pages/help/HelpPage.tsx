import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  ArrowLeft,
  Mail,
  Phone,
  Clock,
  ChevronDown,
  Plus,
  Server,
  Database,
  Bot,
  Pencil,
  Trash2,
} from 'lucide-react';
import { helpApi } from '../../api';
import type { HelpData, FAQItem } from '../../types';
import { Spinner, Modal, Button, Input, Textarea } from '../../components/common';
import { useAuth, useToast } from '../../hooks';

export const HelpPage: React.FC = () => {
  const { isCustomer, isAdmin } = useAuth();
  const { success, error } = useToast();

  const [helpData, setHelpData] = useState<HelpData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [expandedFaqIndex, setExpandedFaqIndex] = useState<string | null>(null);

  // Admin FAQ Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FAQItem | null>(null);
  const [formCategory, setFormCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [formQuestion, setFormQuestion] = useState('');
  const [formAnswer, setFormAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete Confirmation State
  const [deletingFaq, setDeletingFaq] = useState<FAQItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchHelpData = async () => {
    try {
      const data = await helpApi.getHelpInfo();
      setHelpData(data);
    } catch (err) {
      console.error('Failed to fetch help info:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // This effect synchronizes remote data and its loading state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchHelpData();
  }, []);

  const toggleFaq = (key: string) => {
    setExpandedFaqIndex((prev) => (prev === key ? null : key));
  };

  const openCreateModal = () => {
    setEditingFaq(null);
    setFormCategory(helpData?.faq_categories[0]?.category || 'General');
    setCustomCategory('');
    setFormQuestion('');
    setFormAnswer('');
    setIsModalOpen(true);
  };

  const openEditModal = (faq: FAQItem, category: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingFaq(faq);
    setFormCategory(category);
    setCustomCategory('');
    setFormQuestion(faq.q);
    setFormAnswer(faq.a);
    setIsModalOpen(true);
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalCategory = formCategory === '__custom__' ? customCategory.trim() : formCategory.trim();

    if (!finalCategory) {
      error('Please select or specify a category.');
      return;
    }
    if (!formQuestion.trim() || !formAnswer.trim()) {
      error('Please fill in both the question and answer.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingFaq && editingFaq.faq_id) {
        await helpApi.updateFaq(editingFaq.faq_id, {
          category: finalCategory,
          question: formQuestion.trim(),
          answer: formAnswer.trim(),
        });
        success('FAQ item updated successfully!');
      } else {
        await helpApi.createFaq({
          category: finalCategory,
          question: formQuestion.trim(),
          answer: formAnswer.trim(),
        });
        success('New FAQ item published to the database!');
      }
      setIsModalOpen(false);
      await fetchHelpData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save FAQ item';
      error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteFaq = async () => {
    if (!deletingFaq || !deletingFaq.faq_id) return;
    setIsDeleting(true);
    try {
      await helpApi.deleteFaq(deletingFaq.faq_id);
      success('FAQ item deleted successfully.');
      setDeletingFaq(null);
      await fetchHelpData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete FAQ item';
      error(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" className="text-slate-900" />
        <p className="text-xs text-slate-400 font-medium">Loading Help Center from database...</p>
      </div>
    );
  }

  const existingCategories = helpData?.faq_categories.map((c) => c.category) || [];
  const allCategories = ['All', ...existingCategories];

  const filteredCategories = (helpData?.faq_categories || [])
    .filter((cat) => (activeCategory === 'All' ? true : cat.category === activeCategory))
    .map((cat) => {
      const filteredQuestions = cat.questions.filter((item) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
      });
      return { ...cat, questions: filteredQuestions };
    })
    .filter((cat) => cat.questions.length > 0);

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors group mb-3"
          >
            <div className="w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center group-hover:bg-slate-50">
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
            </div>
            <span>Back to Dashboard</span>
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] tracking-tight">
              Help & Knowledge Center
            </h1>
            {isAdmin && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200">
                Admin Mode
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-400 font-medium mt-1">
            Browse live FAQs, check operational diagnostics, or manage database topics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isAdmin && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs cursor-pointer transition-all hover:scale-105"
            >
              <Plus className="w-4 h-4" />
              <span>Add FAQ Topic</span>
            </button>
          )}

          {isCustomer && (
            <Link
              to="/tickets/new"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Open New Ticket</span>
            </Link>
          )}
        </div>
      </div>

      {/* Live System Operational Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* API Health */}
        <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Core API Status
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold text-slate-900 capitalize">
                {helpData?.system_status.api_status || 'Operational'}
              </span>
            </div>
          </div>
        </div>

        {/* Database Health */}
        <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              PostgreSQL Database
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-bold text-slate-900 capitalize">
                {helpData?.system_status.database_status || 'Operational'}
              </span>
            </div>
          </div>
        </div>

        {/* AI Copilot Status */}
        <div className="bg-white rounded-3xl border border-slate-100 p-5 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              AI Copilot Engine
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-bold text-slate-900 truncate max-w-[140px] block">
                {helpData?.system_status.ai_model || 'Gemini Flash'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Search & Topic Tabs */}
      <div className="bg-white rounded-[32px] border border-slate-100 p-6 sm:p-8 shadow-xs space-y-6">
        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search FAQs, ticket questions, or guidance..."
            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-transparent focus:border-slate-900 focus:bg-white rounded-full text-xs font-medium text-slate-900 placeholder:text-slate-400 outline-none transition-all"
          />
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {allCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeCategory === cat
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* FAQs Accordion List */}
        <div className="space-y-6 pt-2">
          {filteredCategories.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              No matching help topics found in database for "{searchQuery}".
            </div>
          ) : (
            filteredCategories.map((catGroup) => (
              <div key={catGroup.category} className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 pl-1">
                  {catGroup.category} ({catGroup.questions.length})
                </h3>

                <div className="space-y-2.5">
                  {catGroup.questions.map((faq, idx) => {
                    const faqKey = `${catGroup.category}-${faq.faq_id || idx}`;
                    const isExpanded = expandedFaqIndex === faqKey;

                    return (
                      <div
                        key={faq.faq_id || idx}
                        className={`rounded-2xl border transition-all ${
                          isExpanded
                            ? 'bg-[#f8fafc] border-slate-300'
                            : 'bg-white border-slate-100 hover:border-slate-200'
                        }`}
                      >
                        <div
                          onClick={() => toggleFaq(faqKey)}
                          className="w-full px-5 py-4 flex items-center justify-between gap-4 cursor-pointer select-none"
                        >
                          <span className="text-xs sm:text-sm font-bold text-slate-900 flex-1">
                            {faq.q}
                          </span>

                          <div className="flex items-center gap-2 shrink-0">
                            {isAdmin && (
                              <div
                                className="flex items-center gap-1.5"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <button
                                  type="button"
                                  onClick={(e) => openEditModal(faq, catGroup.category, e)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                                  title="Edit FAQ"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDeletingFaq(faq);
                                  }}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                  title="Delete FAQ"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}

                            <ChevronDown
                              className={`w-4 h-4 text-slate-400 transition-transform ${
                                isExpanded ? 'rotate-180 text-slate-900' : ''
                              }`}
                            />
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="px-5 pb-5 pt-1 text-xs text-slate-600 leading-relaxed border-t border-slate-100/60 mt-1">
                            {faq.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Escalation Contact & Support Info */}
      <div className="bg-[#fef9ee] border border-[#fde8c8] rounded-[32px] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-amber-600 text-white flex items-center justify-center">
              <Mail className="w-4 h-4" />
            </span>
            <h3 className="text-base font-bold text-slate-900">
              Need Direct Assistance or Custom Support?
            </h3>
          </div>
          <p className="text-xs text-slate-600 max-w-xl leading-relaxed">
            Our engineering & support team is on standby to help resolve any high-priority issues
            or workspace configuration requirements.
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-700 pt-1">
            <span className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-amber-700" />
              {helpData?.contact_info.email || 'support@supportdesk.ai'}
            </span>
            <span className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-amber-700" />
              {helpData?.contact_info.phone || '+1 (800) 555-DESK'}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-700" />
              {helpData?.contact_info.hours || '24/7 AI-Assisted Support'}
            </span>
          </div>
        </div>

        {isCustomer && (
          <Link
            to="/tickets/new"
            className="px-6 py-3 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shrink-0 text-center shadow-xs cursor-pointer"
          >
            Create Support Ticket
          </Link>
        )}
      </div>

      {/* Admin Add/Edit FAQ Modal */}
      {isAdmin && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingFaq ? 'Edit FAQ Topic' : 'Add New FAQ Topic'}
          description="FAQ items are stored directly in the PostgreSQL database and served dynamically."
          size="lg"
        >
          <form onSubmit={handleSaveFaq} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Category
              </label>
              <select
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-900 focus:outline-none focus:border-slate-900 mb-2"
              >
                {existingCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
                <option value="__custom__">+ Create New Category...</option>
              </select>

              {formCategory === '__custom__' && (
                <Input
                  type="text"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="Enter new category name (e.g. Integrations)"
                  required
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Question
              </label>
              <Input
                type="text"
                value={formQuestion}
                onChange={(e) => setFormQuestion(e.target.value)}
                placeholder="e.g. How do I invite new team members?"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Detailed Answer
              </label>
              <Textarea
                rows={4}
                value={formAnswer}
                onChange={(e) => setFormAnswer(e.target.value)}
                placeholder="Provide clear step-by-step instructions or policy guidance..."
                required
              />
            </div>

            <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsModalOpen(false)}
                className="rounded-full text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="rounded-full bg-slate-900 text-white text-xs px-6"
              >
                {isSubmitting ? 'Saving...' : editingFaq ? 'Update Topic' : 'Publish Topic'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Admin Delete Confirmation Modal */}
      {isAdmin && deletingFaq && (
        <Modal
          isOpen={!!deletingFaq}
          onClose={() => setDeletingFaq(null)}
          title="Delete FAQ Topic"
          description="Are you sure you want to remove this topic from the database? This action cannot be undone."
          size="sm"
        >
          <div className="space-y-4">
            <p className="text-xs text-slate-700 bg-rose-50 p-3 rounded-2xl border border-rose-100 font-medium">
              "{deletingFaq.q}"
            </p>

            <div className="pt-2 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDeletingFaq(null)}
                className="rounded-full text-xs"
              >
                Cancel
              </Button>
              <button
                type="button"
                onClick={handleDeleteFaq}
                disabled={isDeleting}
                className="px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                {isDeleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
