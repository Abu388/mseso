'use client';

import { useMemo, useState } from 'react';
import {
  History,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Clock,
  MessageSquare,
  Mail,
  Bell,
  Phone,
  Eye,
  X,
  Loader2,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useBroadcastHistory } from '@/hooks/queries/useBroadcastHistory';
import type { BroadcastRecord, DeliveryChannel, PriorityLevel } from '@/types/communication';

const PRIORITY_BADGES: Record<PriorityLevel, { label: string; style: string }> = {
  Normal: { label: 'Normal', style: 'bg-slate-100 text-slate-700 border-slate-200' },
  High: { label: 'High', style: 'bg-amber-50 text-amber-800 border-amber-200' },
  Critical: { label: 'Critical', style: 'bg-rose-50 text-rose-800 border-rose-200 font-bold animate-pulse' },
};

const CHANNEL_ICONS: Record<DeliveryChannel, typeof MessageSquare> = {
  SMS: MessageSquare,
  Email: Mail,
  Push: Bell,
  Voice: Phone,
};

export default function BroadcastHistoryPanel() {
  const { data: broadcasts, isLoading } = useBroadcastHistory();
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [selectedBroadcast, setSelectedBroadcast] = useState<BroadcastRecord | null>(null);

  const filtered = useMemo(() => {
    if (!broadcasts) return [];
    return broadcasts.filter((item) => {
      if (priorityFilter !== 'ALL' && item.priority !== priorityFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.content.toLowerCase().includes(q) ||
          item.sentBy.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [broadcasts, priorityFilter, search]);

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden animate-fade-in-up">
      {/* Panel Header */}
      <div className="px-6 pt-6 pb-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50">
            <History className="h-5 w-5 text-indigo-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Broadcast History</h2>
            <p className="mt-1 text-sm text-slate-500 leading-relaxed">
              Track past alert dispatches, delivery channels, and read receipt metrics.
            </p>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="size-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search past broadcasts by title, content, sender..."
            className="w-full bg-slate-50/50 border border-slate-200 rounded-xl py-2 pl-9 pr-9 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          {['ALL', 'Critical', 'High', 'Normal'].map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setPriorityFilter(level)}
              className={cn(
                'px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap',
                priorityFilter === level
                  ? 'bg-indigo-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              )}
            >
              {level === 'ALL' ? 'All Priorities' : level}
            </button>
          ))}
        </div>
      </div>

      {/* Broadcast List Feed */}
      <div className="p-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <Loader2 className="animate-spin size-7 text-indigo-600 mb-2" />
            <p className="text-sm font-medium">Loading broadcast history...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-slate-500">
            <History className="size-8 text-slate-300 mb-2" />
            <p className="text-sm font-medium">No broadcasts match your criteria.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((item) => {
              const deliveryRate = Math.round((item.deliveredCount / item.recipientCount) * 100);
              const readRate = Math.round((item.readCount / item.recipientCount) * 100);

              return (
                <div
                  key={item.id}
                  className="border border-slate-200/80 rounded-2xl p-5 hover:border-indigo-300 hover:shadow-xs transition-all bg-white flex flex-col gap-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={cn(
                          'px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wider',
                          PRIORITY_BADGES[item.priority].style
                        )}
                      >
                        {item.priority}
                      </span>
                      <span className="bg-slate-100 text-slate-700 text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                        {item.messageType}
                      </span>
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Clock className="size-3" />
                        {item.sentAt}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedBroadcast(item)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-900 hover:text-indigo-950 self-start sm:self-auto"
                    >
                      <Eye className="size-3.5" />
                      <span>View Delivery Stats</span>
                    </button>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{item.content}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                    {/* Delivery Progress Bar */}
                    <div>
                      <div className="flex justify-between text-[11px] font-semibold mb-1">
                        <span className="text-slate-500">Delivered: {item.deliveredCount}/{item.recipientCount}</span>
                        <span className="text-indigo-900 font-bold">{deliveryRate}%</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-600 rounded-full transition-all"
                          style={{ width: `${deliveryRate}%` }}
                        />
                      </div>
                    </div>

                    {/* Read Receipts Stats */}
                    <div className="flex items-center gap-2 text-xs">
                      <CheckCircle2 className="size-4 text-emerald-500 shrink-0" />
                      <div>
                        <span className="font-bold text-slate-800">{item.readCount} Recipient Read</span>
                        <span className="text-[11px] text-slate-400 ml-1">({readRate}% read)</span>
                      </div>
                    </div>

                    {/* Channels Used */}
                    <div className="flex items-center gap-1.5 justify-start sm:justify-end">
                      <span className="text-[11px] font-semibold text-slate-400 mr-1">Channels:</span>
                      {item.deliveryChannels.map((ch) => {
                        const Icon = CHANNEL_ICONS[ch];
                        return (
                          <span
                            key={ch}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold"
                          >
                            <Icon className="size-3 text-indigo-600" />
                            {ch}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recipient Delivery Stats Modal */}
      {selectedBroadcast && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Broadcast Delivery Detail</h3>
                <p className="text-xs text-slate-500">{selectedBroadcast.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBroadcast(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/50"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[450px] overflow-y-auto">
              <div className="grid grid-cols-3 gap-3 p-3 bg-slate-50 rounded-xl text-center">
                <div>
                  <p className="text-[11px] text-slate-500 font-semibold">Total Targeted</p>
                  <p className="text-lg font-extrabold text-slate-900">{selectedBroadcast.recipientCount}</p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500 font-semibold">Delivered</p>
                  <p className="text-lg font-extrabold text-indigo-600">{selectedBroadcast.deliveredCount}</p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500 font-semibold">Read Receipts</p>
                  <p className="text-lg font-extrabold text-emerald-600">{selectedBroadcast.readCount}</p>
                </div>
              </div>

              {selectedBroadcast.recipientsDetail && (
                <div>
                  <h4 className="text-xs font-bold text-slate-700 mb-2">Recipient Confirmation Log</h4>
                  <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl overflow-hidden text-xs">
                    {selectedBroadcast.recipientsDetail.map((r) => (
                      <div key={r.id} className="px-4 py-2.5 flex items-center justify-between bg-white">
                        <div className="flex items-center gap-2">
                          <Users className="size-3.5 text-slate-400" />
                          <span className="font-semibold text-slate-800">{r.name}</span>
                          <span className="text-[10px] text-slate-400">({r.department})</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] text-slate-400">{r.channel}</span>
                          <span
                            className={cn(
                              'px-2 py-0.5 rounded-full text-[10px] font-bold',
                              r.status === 'Read'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : r.status === 'Delivered'
                                ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            )}
                          >
                            {r.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedBroadcast(null)}
                className="px-4 py-2 bg-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
