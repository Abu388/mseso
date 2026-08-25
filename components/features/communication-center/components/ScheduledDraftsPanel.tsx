'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, Clock, FileEdit, Trash2, Send, Loader2, Bookmark, Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useScheduledDrafts } from '@/hooks/queries/useScheduledDrafts';
import { deleteScheduledDraft, sendMessage } from '@/services/api/communication';
import type { PriorityLevel, ScheduledDraftRecord } from '@/types/communication';
import { toast } from 'sonner';

const PRIORITY_BADGES: Record<PriorityLevel, { label: string; style: string }> = {
  Normal: { label: 'Normal', style: 'bg-slate-100 text-slate-700' },
  High: { label: 'High', style: 'bg-amber-50 text-amber-800' },
  Critical: { label: 'Critical', style: 'bg-rose-50 text-rose-800 font-bold' },
};

interface ScheduledDraftsPanelProps {
  onEditDraft?: (draft: ScheduledDraftRecord) => void;
}

export default function ScheduledDraftsPanel({ onEditDraft }: ScheduledDraftsPanelProps) {
  const { data: items, isLoading } = useScheduledDrafts();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<'ALL' | 'SCHEDULED' | 'DRAFTS'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const invalidateDrafts = () => queryClient.invalidateQueries({ queryKey: ['scheduled-drafts'] });

  const sendNowMutation = useMutation({
    mutationFn: (draft: ScheduledDraftRecord) =>
      sendMessage({
        messageType: draft.messageType === 'Targeted Message' ? 'Targeted Message' : 'Mass Message',
        title: draft.title,
        content: draft.content,
        priority: draft.priority,
        deliveryChannels: draft.deliveryChannels,
        recipients: draft.recipients ?? [],
      }),
    onSuccess: (_res, draft) => {
      toast.success(`Dispatched now: "${draft.title}"`);
      invalidateDrafts();
    },
    onError: (error: Error) => {
      toast.error(error?.message || 'Failed to dispatch message');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (draft: ScheduledDraftRecord) => deleteScheduledDraft(draft.id),
    onSuccess: (_res, draft) => {
      toast.success(`Removed: "${draft.title}"`);
      invalidateDrafts();
    },
    onError: (error: Error) => {
      toast.error(error?.message || 'Failed to remove draft');
    },
  });

  const filtered = items
    ? items.filter((item) => {
        if (filter === 'SCHEDULED' && item.isDraft) return false;
        if (filter === 'DRAFTS' && !item.isDraft) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = item.title.toLowerCase().includes(q);
          const matchContent = item.content.toLowerCase().includes(q);
          if (!matchTitle && !matchContent) return false;
        }
        return true;
      })
    : [];

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden animate-fade-in-up">
      {/* Header */}
      <div className="px-6 pt-6 pb-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50">
            <Calendar className="h-5 w-5 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Scheduled & Draft Messages</h2>
            <p className="mt-1 text-sm text-slate-500 leading-relaxed">
              Manage future dispatches, review draft broadcasts, or trigger immediate releases.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilter('ALL')}
            className={cn(
              'px-3 py-1.5 rounded-xl text-xs font-semibold transition-all',
              filter === 'ALL' ? 'bg-indigo-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            )}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setFilter('SCHEDULED')}
            className={cn(
              'px-3 py-1.5 rounded-xl text-xs font-semibold transition-all',
              filter === 'SCHEDULED' ? 'bg-indigo-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            )}
          >
            Scheduled
          </button>
          <button
            type="button"
            onClick={() => setFilter('DRAFTS')}
            className={cn(
              'px-3 py-1.5 rounded-xl text-xs font-semibold transition-all',
              filter === 'DRAFTS' ? 'bg-indigo-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            )}
          >
            Drafts
          </button>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="px-6 py-3.5 border-b border-slate-100 bg-slate-50/50">
        <div className="relative w-full">
          <Search className="size-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search scheduled broadcasts and drafts by title or content..."
            className="w-full bg-white border border-slate-200 rounded-xl py-2 pl-9 pr-9 text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 shadow-xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Feed */}
      <div className="p-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <Loader2 className="animate-spin size-7 text-indigo-600 mb-2" />
            <p className="text-sm font-medium">Loading scheduled messages & drafts...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-slate-500">
            <Bookmark className="size-8 text-slate-300 mb-2" />
            <p className="text-sm font-medium">No scheduled broadcasts or saved drafts found.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="border border-slate-200/80 rounded-2xl p-5 hover:border-indigo-300 hover:shadow-xs transition-all bg-white flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider',
                        item.isDraft ? 'bg-amber-100 text-amber-800' : 'bg-indigo-100 text-indigo-800'
                      )}
                    >
                      {item.isDraft ? 'Draft' : 'Scheduled'}
                    </span>
                    <span
                      className={cn(
                        'px-2.5 py-0.5 rounded-full text-[10px] font-semibold',
                        PRIORITY_BADGES[item.priority].style
                      )}
                    >
                      {item.priority} Priority
                    </span>
                  </div>

                  <div className="text-xs text-slate-400 flex items-center gap-1.5">
                    <Clock className="size-3.5" />
                    <span>{item.isDraft ? `Last edited ${item.updatedAt}` : `Dispatches at ${item.scheduledFor}`}</span>
                  </div>
                </div>

                <div
                  className={cn(item.isDraft && onEditDraft ? 'cursor-pointer group' : '')}
                  onClick={() => {
                    if (item.isDraft && onEditDraft) {
                      onEditDraft(item);
                    }
                  }}
                >
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-900 transition-colors flex items-center gap-1.5">
                    <span>{item.title}</span>
                    {item.isDraft && <span className="text-[10px] text-indigo-600 font-semibold">(Click to edit)</span>}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">{item.content}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>Recipients: <strong className="text-slate-800">{item.recipientCount}</strong></span>
                    <span>·</span>
                    <span>Channels: {item.deliveryChannels.join(', ')}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {item.isDraft && onEditDraft && (
                      <button
                        type="button"
                        onClick={() => onEditDraft(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-all shadow-xs"
                      >
                        <FileEdit className="size-3.5" />
                        <span>Edit Draft</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={sendNowMutation.isPending}
                      onClick={() => sendNowMutation.mutate(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-900 text-white text-xs font-bold hover:bg-indigo-950 transition-all shadow-xs disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {sendNowMutation.isPending ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Send className="size-3.5" />
                      )}
                      <span>Send Now</span>
                    </button>
                    <button
                      type="button"
                      disabled={deleteMutation.isPending}
                      onClick={() => deleteMutation.mutate(item)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Delete draft/schedule"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
