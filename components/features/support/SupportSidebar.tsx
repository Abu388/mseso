'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { KnowledgeBaseItem, FaqItem } from '@/types/support';
import {
  BookOpen,
  HelpCircle,
  FileText,
  Search,
  Plus,
  Layers,
  AlertCircle,
  X,
  Send,
  ChevronRight,
  User,
  Clock,
  Eye,
  ThumbsUp,
  ThumbsDown,
  CheckCircle2,
  Calendar
} from 'lucide-react';
import { toast } from 'sonner';

interface Props {
  kb: KnowledgeBaseItem[];
  faqs: FaqItem[];
}

export default function SupportSidebar({ kb, faqs }: Props) {
  const [kbSearch, setKbSearch] = useState('');
  const [isBugModalOpen, setIsBugModalOpen] = useState(false);
  const [bugDescription, setBugDescription] = useState('');
  const [bugTitle, setBugTitle] = useState('');
  const [bugSubmitted, setBugSubmitted] = useState(false);

  // Article Reader Modal state
  const [readingArticleTitle, setReadingArticleTitle] = useState<string | null>(null);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  // Filter KB articles by search
  const filteredKb = kb.filter((item) =>
    item.title.toLowerCase().includes(kbSearch.toLowerCase())
  );

  const handleReportBug = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bugTitle.trim()) return;
    setBugSubmitted(true);
    toast.success('Bug report submitted to engineering queue!');
    setTimeout(() => {
      setBugSubmitted(false);
      setBugTitle('');
      setBugDescription('');
      setIsBugModalOpen(false);
    }, 1200);
  };


  return (
    <>
      <div className="space-y-6">
        {/* 1. Knowledge Base Card */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">Knowledge base articles</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Created and published support content.</p>
            </div>
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
              <BookOpen className="size-4 shrink-0"/>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="size-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"/>
            <input
              type="text"
              value={kbSearch}
              onChange={(e) => setKbSearch(e.target.value)}
              placeholder="Search articles"
              className="w-full bg-slate-50/70 border border-slate-200 rounded-xl py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-500 placeholder:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          {/* List */}
          <div className="space-y-2.5">
            {filteredKb.length === 0 ? (
              <p className="text-[11px] text-slate-400 text-center py-2">No articles found.</p>
            ) : (
              filteredKb.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    setReadingArticleTitle(item.title);
                    setFeedbackSubmitted(false);
                  }}
                  className="group flex items-center justify-between text-xs p-2 rounded-xl hover:bg-slate-50 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="size-3.5 text-slate-400 group-hover:text-indigo-600 shrink-0 transition-colors"/>
                    <span className="font-medium text-slate-800 group-hover:text-indigo-900 truncate transition-colors">
                      {item.title}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-semibold bg-slate-100 px-2 py-0.5 rounded-full shrink-0 ml-2 group-hover:bg-indigo-50 group-hover:text-indigo-700 transition-colors">
                    {item.articlesCount} articles
                  </span>
                </div>
              ))
            )}
          </div>

          {/* CTA */}
          <Link
            href="/support/knowledge-base"
            className="w-full py-2.5 bg-[#1E254B] hover:bg-[#161B37] text-white text-xs font-bold rounded-xl transition-all shadow-2xs hover:shadow-sm cursor-pointer flex items-center justify-center gap-1.5 active:scale-99"
          >
            <span>Manage knowledge base</span>
            <span className="text-xs">↗</span>
          </Link>
        </div>

        {/* 2. Created FAQs Card */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">Created FAQs</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Published answers ready for users.</p>
            </div>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
              <HelpCircle className="size-4 shrink-0"/>
            </div>
          </div>

          <div className="space-y-2 text-xs text-slate-800">
            {faqs.map((faq) => (
              <div
                key={faq.id}
                onClick={() => {
                  setReadingArticleTitle(faq.question);
                  setFeedbackSubmitted(false);
                }}
                className="group flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 cursor-pointer transition-all border border-transparent hover:border-slate-200/60"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-medium text-slate-800 group-hover:text-amber-900 truncate transition-colors">
                    {faq.question}
                  </span>
                </div>
                <ChevronRight className="size-3.5 text-slate-300 group-hover:text-slate-600 shrink-0 transition-colors" />
              </div>
            ))}
          </div>

          <Link
            href="/support/faqs"
            className="text-xs font-bold text-indigo-900 hover:text-indigo-700 hover:underline block pt-1 cursor-pointer transition-colors"
          >
            Manage all FAQs ↗
          </Link>
        </div>

        {/* 3. Quick Actions Card */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">Quick actions</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Common tasks, one click away.</p>
          </div>

          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/support/faqs"
                className="p-3 bg-slate-50/70 hover:bg-indigo-50/60 border border-slate-100 hover:border-indigo-100 rounded-2xl cursor-pointer transition-all group space-y-1.5 block"
              >
                <div className="p-1.5 rounded-lg bg-white w-fit text-slate-600 group-hover:text-indigo-600 shadow-2xs">
                  <HelpCircle className="size-4"/>
                </div>
                <p className="text-xs font-bold text-slate-800 group-hover:text-indigo-950">Manage FAQs</p>
              </Link>

              <Link
                href="/support/reported-bugs"
                className="p-3 bg-slate-50/70 hover:bg-indigo-50/60 border border-slate-100 hover:border-indigo-100 rounded-2xl cursor-pointer transition-all group space-y-1.5 block"
              >
                <div className="p-1.5 rounded-lg bg-white w-fit text-slate-600 group-hover:text-indigo-600 shadow-2xs">
                  <AlertCircle className="size-4"/>
                </div>
                <p className="text-xs font-bold text-slate-800 group-hover:text-indigo-950">Reported bugs</p>
              </Link>
            </div>

            <Link
              href="/support/knowledge-base"
              className="p-3 bg-slate-50/70 hover:bg-indigo-50/60 border border-slate-100 hover:border-indigo-100 rounded-2xl cursor-pointer transition-all group space-y-1.5 block"
            >
              <div className="p-1.5 rounded-lg bg-white w-fit text-slate-600 group-hover:text-indigo-600 shadow-2xs">
                <BookOpen className="size-4"/>
              </div>
              <p className="text-xs font-bold text-slate-800 group-hover:text-indigo-950">Knowledge base</p>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setIsBugModalOpen(true)}
            className="w-full py-2.5 border border-dashed border-slate-300 hover:border-indigo-400 bg-slate-50/40 hover:bg-indigo-50/40 text-slate-700 hover:text-indigo-900 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-99"
          >
            <Plus className="size-3.5"/>
            Report a bug
          </button>
        </div>
      </div>

      {/* ARTICLE READER DISPLAY MODAL */}
      {readingArticleTitle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 bg-slate-900 text-white flex items-start justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold bg-white/10 text-white px-2 py-0.5 rounded">
                    ARTICLE
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 border border-emerald-400/20">
                    Published
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-white leading-snug">
                  {readingArticleTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReadingArticleTitle(null)}
                className="text-white/60 hover:text-white p-1 rounded-lg hover:bg-white/10"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto flex-1 text-xs text-slate-700 leading-relaxed">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60 font-medium text-slate-800">
                Official guide and resource for "{readingArticleTitle}". This document outlines diagnostic steps, common solutions, and platform policies.
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-xs">Summary & Resolution Steps</h4>
                <p className="text-slate-600">
                  Follow standard troubleshooting steps: verify device permissions, check network endpoint status, and clear local browser storage if necessary.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 flex items-center justify-between">
                <span className="font-bold text-indigo-950 text-xs">Was this answer helpful?</span>
                {feedbackSubmitted ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-xs">
                    <CheckCircle2 className="size-4" /> Thank you for your feedback!
                  </span>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setFeedbackSubmitted(true)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-indigo-200 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold rounded-xl"
                    >
                      <ThumbsUp className="size-3.5 text-emerald-600" /> Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => setFeedbackSubmitted(true)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-indigo-200 hover:bg-rose-50 text-slate-700 hover:text-rose-700 font-bold rounded-xl"
                    >
                      <ThumbsDown className="size-3.5 text-rose-500" /> No
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setReadingArticleTitle(null)}
                className="px-4 py-2 font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                Close Article
              </button>
              <Link
                href="/support/knowledge-base"
                className="px-4 py-2 bg-[#1E254B] text-white font-bold rounded-xl hover:bg-[#161B37]"
              >
                Knowledge Base ↗
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Report a Bug Modal */}
      {isBugModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
                  <AlertCircle className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Report an Issue / Bug</h3>
                  <p className="text-xs text-slate-500">Submit a bug ticket to the engineering team</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsBugModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="size-5" />
              </button>
            </div>

            {bugSubmitted ? (
              <div className="py-8 text-center space-y-2">
                <div className="size-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <Send className="size-6" />
                </div>
                <p className="text-sm font-bold text-slate-900">Bug Report Submitted!</p>
                <p className="text-xs text-slate-500">Thank you. Our team has received your ticket.</p>
              </div>
            ) : (
              <form onSubmit={handleReportBug} className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Summary / Title</label>
                  <input
                    type="text"
                    required
                    value={bugTitle}
                    onChange={(e) => setBugTitle(e.target.value)}
                    placeholder="Brief description of the bug..."
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-500 placeholder:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Detailed Steps / Behavior</label>
                  <textarea
                    rows={3}
                    value={bugDescription}
                    onChange={(e) => setBugDescription(e.target.value)}
                    placeholder="What happened and how can we reproduce it?"
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-500 placeholder:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsBugModalOpen(false)}
                    className="px-4 py-2 font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl transition-all shadow-xs cursor-pointer"
                  >
                    Submit Bug Report
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
