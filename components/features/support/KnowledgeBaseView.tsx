'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  FileText,
  Plus,
  ArrowUpRight,
  Loader2,
  X,
  CheckCircle2,
  Edit3,
  Search,
  ChevronDown,
  Eye,
  ThumbsUp,
  ThumbsDown,
  Clock,
  Sparkles,
  Tag,
  Check,
  RotateCcw,
  User,
  Share2,
  Trash2
} from 'lucide-react';
import { useKnowledgeBaseData, useAddKnowledgeBaseArticle } from '@/hooks/queries/useKnowledgeBase';
import { PublishedArticle } from '@/types/knowledge-base';
import { toast } from 'sonner';

export default function KnowledgeBaseView() {
  const { data: initialData, isLoading } = useKnowledgeBaseData();
  const addArticleMutation = useAddKnowledgeBaseArticle();

  const [articles, setArticles] = useState<PublishedArticle[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('General');
  const [newContent, setNewContent] = useState('');
  const [newStatus, setNewStatus] = useState<'Published' | 'Draft'>('Published');

  // Article Reader Modal state (When article clicked)
  const [readingArticle, setReadingArticle] = useState<PublishedArticle | null>(null);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState<Record<string, boolean>>({});

  // Edit Drawer state
  const [editingArticle, setEditingArticle] = useState<PublishedArticle | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('General');
  const [editContent, setEditContent] = useState('');
  const [editStatus, setEditStatus] = useState<'Published' | 'Draft'>('Published');

  // Sync initial query data
  React.useEffect(() => {
    if (initialData?.articles && articles.length === 0) {
      setArticles(initialData.articles);
    }
  }, [initialData, articles.length]);

  // Derived Performance Metrics
  const metrics = useMemo(() => {
    const totalPublished = articles.filter((a) => a.status === 'Published').length;
    const totalDrafts = articles.filter((a) => a.status === 'Draft').length;
    const totalViews = articles.reduce((sum, a) => sum + (a.viewsCount || 0), 0);
    const avgRating = articles.length
      ? Math.round(articles.reduce((sum, a) => sum + (a.helpfulRating || 95), 0) / articles.length)
      : 95;
    return { totalPublished, totalDrafts, totalViews, avgRating };
  }, [articles]);

  // Derived Filtered Articles
  const filteredArticles = useMemo(() => {
    return articles.filter((a) => {
      const matchSearch =
        a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.articleCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (a.content && a.content.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchCategory = categoryFilter === 'All' || a.category === categoryFilter;
      const matchStatus = statusFilter === 'All' || a.status === statusFilter;
      return matchSearch && matchCategory && matchStatus;
    });
  }, [articles, searchQuery, categoryFilter, statusFilter]);

  // Actions Handlers
  const handleToggleStatus = (articleId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    let nextStatusState: string = 'Draft';
    setArticles((prev) =>
      prev.map((a) => {
        if (a.id === articleId) {
          const nextStatus = a.status === 'Published' ? 'Draft' : 'Published';
          nextStatusState = nextStatus;
          return { ...a, status: nextStatus, lastUpdated: 'Just now' };
        }
        return a;
      })
    );
    toast.success(`Article status updated to ${nextStatusState}`);
  };

  const handleDeleteArticle = (articleId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setArticles((prev) => prev.filter((a) => a.id !== articleId));
    if (readingArticle?.id === articleId) setReadingArticle(null);
    if (editingArticle?.id === articleId) setEditingArticle(null);
    toast.success('Knowledge Base article deleted');
  };

  const handleCopyLink = (article: PublishedArticle) => {
    navigator.clipboard.writeText(`${window.location.origin}/support/knowledge-base#${article.articleCode}`);
    toast.success(`Article link copied for ${article.articleCode}!`);
  };

  const handleOpenArticle = (article: PublishedArticle) => {
    setArticles((prev) =>
      prev.map((a) => (a.id === article.id ? { ...a, viewsCount: a.viewsCount + 1 } : a))
    );
    setReadingArticle({ ...article, viewsCount: article.viewsCount + 1 });
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    addArticleMutation.mutate(
      {
        title: newTitle.trim(),
        category: newCategory,
        content: newContent,
        status: newStatus
      },
      {
        onSuccess: (created) => {
          setArticles((prev) => [created, ...prev]);
          setNewTitle('');
          setNewContent('');
          setIsAddModalOpen(false);
          toast.success('Knowledge Base article published!');
        }
      }
    );
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle || !editTitle.trim()) return;

    setArticles((prev) =>
      prev.map((a) => {
        if (a.id === editingArticle.id) {
          return {
            ...a,
            title: editTitle.trim(),
            category: editCategory,
            content: editContent,
            status: editStatus,
            lastUpdated: 'Just now'
          };
        }
        return a;
      })
    );
    setEditingArticle(null);
    toast.success('Article updated successfully!');
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-slate-400">
        <Loader2 className="size-8 animate-spin text-[#0c1938]"/>
        <span className="text-xs font-semibold text-slate-600">Loading Knowledge Base...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Navigation Header */}
      <div>
        <Link
          href="/support"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors mb-4 group"
        >
          <ArrowLeft className="size-4 text-slate-400 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to overview</span>
        </Link>

        {/* Title & Badge Header Row */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Knowledge base
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
              Create, edit, publish, and maintain support articles for your users and team.
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-100/60 shadow-2xs">
            <BookOpen className="size-6 text-[#0c1938]" />
          </div>
        </div>
      </div>

      {/* Top 3 Highlight Cards (Grid) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(initialData?.steps || []).map((step) => (
          <div
            key={step.stepNumber}
            className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs space-y-3 hover:border-slate-300 transition-all flex flex-col justify-between"
          >
            <span className="inline-block px-3 py-1 bg-slate-100 text-slate-700 font-bold text-xs rounded-full border border-slate-200/60 w-fit">
              {step.stepNumber}
            </span>
            <p className="text-xs font-bold text-slate-800 leading-snug">
              {step.description}
            </p>
          </div>
        ))}
      </div>

      {/* Published Articles Section */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm space-y-6">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight">Published articles</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Manage the knowledge-base content your team has created.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#0c1938] hover:bg-[#162a5c] text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer active:scale-98"
          >
            <Plus className="size-4" />
            <span>Add new</span>
          </button>
        </div>

        {/* Performance & Freshness Metrics Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50/80 p-4 rounded-2xl border border-slate-200/60 text-xs">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Published</span>
            <p className="text-lg font-extrabold text-slate-900">{metrics.totalPublished} articles</p>
          </div>
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Drafts</span>
            <p className="text-lg font-extrabold text-amber-700">{metrics.totalDrafts} in review</p>
          </div>
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Eye className="size-3 text-slate-400" /> Total Views
            </span>
            <p className="text-lg font-extrabold text-indigo-900">{metrics.totalViews.toLocaleString()} views</p>
          </div>
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <ThumbsUp className="size-3 text-emerald-600" /> Helpful Score
            </span>
            <p className="text-lg font-extrabold text-emerald-700">{metrics.avgRating}% positive</p>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Search Input */}
          <div className="relative">
            <Search className="size-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles by title or keyword..."
              className="w-full bg-slate-50/70 border border-slate-200 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-500 placeholder:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
            />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full appearance-none bg-slate-50/70 border border-slate-200 rounded-xl py-2 pl-3 pr-7 text-xs font-semibold text-slate-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="All">Category: All</option>
              <option value="Troubleshooting">Troubleshooting</option>
              <option value="Onboarding">Onboarding</option>
              <option value="System Status">System Status</option>
              <option value="Security">Security</option>
              <option value="General">General</option>
            </select>
            <ChevronDown className="size-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"/>
          </div>

          {/* Status Filter */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full appearance-none bg-slate-50/70 border border-slate-200 rounded-xl py-2 pl-3 pr-7 text-xs font-semibold text-slate-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="All">Status: All</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
            </select>
            <ChevronDown className="size-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"/>
          </div>
        </div>

        {/* Article List */}
        <div className="divide-y divide-slate-100">
          {filteredArticles.length === 0 ? (
            <p className="py-12 text-center text-xs text-slate-400 font-medium">
              No articles match your search or filter criteria.
            </p>
          ) : (
            filteredArticles.map((article) => (
              <div
                key={article.id}
                onClick={() => handleOpenArticle(article)}
                className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group hover:bg-slate-50/60 p-2 rounded-2xl transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  {/* Soft gray square container for document icon */}
                  <div className="size-10 rounded-xl bg-slate-100 border border-slate-200/60 text-slate-500 flex items-center justify-center shrink-0 group-hover:bg-indigo-50 group-hover:text-indigo-700 transition-colors mt-0.5">
                    <FileText className="size-5" />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                        {article.articleCode}
                      </span>
                      <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                        {article.category}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          article.status === 'Published'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {article.status}
                      </span>
                    </div>

                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-indigo-900 transition-colors truncate">
                      {article.title}
                    </h3>

                    {/* Performance & Freshness Details */}
                    <div className="flex items-center gap-3 text-[11px] text-slate-400 font-medium flex-wrap">
                      <span className="flex items-center gap-1">
                        <Eye className="size-3 text-slate-400" /> {article.viewsCount} views
                      </span>
                      <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                        <ThumbsUp className="size-3" /> {article.helpfulRating}% helpful
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="size-3 text-slate-400" /> {article.lastUpdated}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Action Buttons */}
                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  {/* Status Toggle */}
                  <button
                    type="button"
                    onClick={(e) => handleToggleStatus(article.id, e)}
                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                      article.status === 'Published'
                        ? 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-amber-50 hover:text-amber-800 hover:border-amber-200'
                        : 'bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-200'
                    }`}
                    title={article.status === 'Published' ? 'Move to Draft' : 'Publish Article'}
                  >
                    {article.status === 'Published' ? <RotateCcw className="size-3" /> : <Check className="size-3" />}
                    <span>{article.status === 'Published' ? 'Move to Draft' : 'Publish'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingArticle(article);
                      setEditTitle(article.title);
                      setEditCategory(article.category);
                      setEditContent(article.content || '');
                      setEditStatus(article.status);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer py-1.5 px-2.5 rounded-lg hover:bg-slate-100"
                  >
                    <span>Edit</span>
                    <ArrowUpRight className="size-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ARTICLE DISPLAY READER MODAL (Triggered on Article Click) */}
      {readingArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
            {/* Reader Header */}
            <div className="p-6 bg-slate-900 text-white flex items-start justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-mono font-bold bg-white/10 text-white px-2 py-0.5 rounded">
                    {readingArticle.articleCode}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-200 border border-indigo-400/20">
                    {readingArticle.category}
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 border border-emerald-400/20">
                    {readingArticle.status}
                  </span>
                </div>
                <h3 className="text-xl font-extrabold text-white leading-snug">
                  {readingArticle.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReadingArticle(null)}
                className="text-white/60 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Reader Meta Info Bar */}
            <div className="px-6 py-3 bg-slate-50 border-b border-slate-200/60 flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1 font-semibold text-slate-700">
                  <User className="size-3.5 text-slate-400" />
                  {readingArticle.authorName || 'Support Team'}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="size-3.5 text-slate-400" />
                  {readingArticle.lastUpdated}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 font-semibold text-slate-700">
                  <Eye className="size-3.5 text-indigo-600" />
                  {readingArticle.viewsCount} views
                </span>
                <span className="flex items-center gap-1 font-semibold text-emerald-700">
                  <ThumbsUp className="size-3.5" />
                  {readingArticle.helpfulRating}% helpful
                </span>
              </div>
            </div>

            {/* Reader Article Body Content */}
            <div className="p-6 space-y-6 overflow-y-auto flex-1 text-xs">
              <div className="prose prose-slate max-w-none text-slate-700 text-xs leading-relaxed space-y-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60 font-medium text-slate-800 whitespace-pre-wrap leading-relaxed">
                  {readingArticle.content ||
                    'This guide provides step-by-step diagnostic procedures, platform configuration rules, and troubleshooting strategies for your team.'}
                </div>

                <div className="space-y-2">
                  <h4 className="text-sm font-bold text-slate-900">Key Execution Steps</h4>
                  <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
                    <li>Verify organization credentials and site access permissions.</li>
                    <li>Ensure network telemetry protocols (WebSocket / REST API) are connected.</li>
                    <li>Inspect audit logs for any error codes or rate-limiting warnings.</li>
                    <li>Contact support operations if additional assistance is required.</li>
                  </ul>
                </div>
              </div>

              {/* Feedback Prompt */}
              <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 flex items-center justify-between">
                <span className="font-bold text-indigo-950 text-xs">Was this article helpful?</span>
                <div className="flex items-center gap-2">
                  {feedbackSubmitted[readingArticle.id] ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-xs">
                      <CheckCircle2 className="size-4" /> Thank you for your feedback!
                    </span>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setFeedbackSubmitted((prev) => ({ ...prev, [readingArticle.id]: true }))
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-indigo-200 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 text-xs font-bold rounded-xl transition-all shadow-2xs cursor-pointer"
                      >
                        <ThumbsUp className="size-3.5 text-emerald-600" /> Yes
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setFeedbackSubmitted((prev) => ({ ...prev, [readingArticle.id]: true }))
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-indigo-200 hover:bg-rose-50 text-slate-700 hover:text-rose-700 text-xs font-bold rounded-xl transition-all shadow-2xs cursor-pointer"
                      >
                        <ThumbsDown className="size-3.5 text-rose-500" /> No
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Reader Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200/60 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setReadingArticle(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Close Reader
              </button>

              <button
                type="button"
                onClick={() => {
                  const target = readingArticle;
                  setReadingArticle(null);
                  setEditingArticle(target);
                  setEditTitle(target.title);
                  setEditCategory(target.category);
                  setEditContent(target.content || '');
                  setEditStatus(target.status);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0c1938] hover:bg-[#162a5c] text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer"
              >
                <Edit3 className="size-3.5" />
                <span>Edit Article</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add New Article Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
                  <BookOpen className="size-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">Add New Article</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Article Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. How to configure single sign-on..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-500 placeholder:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white font-semibold"
                  >
                    <option value="General">General</option>
                    <option value="Troubleshooting">Troubleshooting</option>
                    <option value="Onboarding">Onboarding</option>
                    <option value="System Status">System Status</option>
                    <option value="Security">Security</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Initial Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as 'Published' | 'Draft')}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white font-semibold"
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Article Body Content</label>
                <textarea
                  rows={4}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Write support guide, troubleshooting steps, or instructions..."
                  className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-500 placeholder:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addArticleMutation.isPending}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0c1938] hover:bg-[#162a5c] text-white font-bold rounded-xl transition-all shadow-xs cursor-pointer"
                >
                  {addArticleMutation.isPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Plus className="size-4" />
                  )}
                  <span>Publish Article</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit / Full Article Drawer Modal */}
      {editingArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
                  <Edit3 className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Edit Article & Settings</h3>
                  <p className="text-[11px] text-slate-400 font-mono">{editingArticle.articleCode}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingArticle(null)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Article Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Category</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white font-semibold"
                  >
                    <option value="General">General</option>
                    <option value="Troubleshooting">Troubleshooting</option>
                    <option value="Onboarding">Onboarding</option>
                    <option value="System Status">System Status</option>
                    <option value="Security">Security</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Publish Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as 'Published' | 'Draft')}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white font-semibold"
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Article Body Content</label>
                <textarea
                  rows={5}
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 leading-relaxed"
                />
              </div>

              {/* Performance Stats in Drawer */}
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/60 text-slate-600">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Read Count</span>
                  <p className="font-extrabold text-slate-900 text-sm">{editingArticle.viewsCount} views</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Helpful Rating</span>
                  <p className="font-extrabold text-emerald-700 text-sm">{editingArticle.helpfulRating}% positive</p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingArticle(null)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0c1938] hover:bg-[#162a5c] text-white font-bold rounded-xl transition-all shadow-xs cursor-pointer"
                >
                  <CheckCircle2 className="size-4" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
