'use client';

import { useMemo, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  Loader2,
  MessageSquare,
  Users,
  ArrowLeft,
  Send,
  Paperclip,
  Image as ImageIcon,
  Smile,
  FileText,
  Search,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useGroupChats } from '@/hooks/queries/useGroupChats';
import { useChatMessages } from '@/hooks/queries/useChatMessages';
import type { GroupChatItem } from '@/types/communication';
import { toast } from 'sonner';

type GroupByKey = 'Trip' | 'Department' | 'Date';

const GROUP_BY_OPTIONS: GroupByKey[] = ['Trip', 'Department', 'Date'];

const DEPARTMENT_BY_CATEGORY: Record<string, string> = {
  'Border Field Assessment': 'Field Ops',
  'Addis HQ -> Adama Branch Inspection': 'Field Ops',
  'Warehouse Safety Audit': 'Security',
  'Regional Supply Run': 'Logistics',
  'Not linked to a trip': 'All Departments',
};

const AVATAR_COLORS = [
  'bg-indigo-100 text-indigo-700',
  'bg-emerald-100 text-emerald-700',
  'bg-amber-100 text-amber-700',
  'bg-sky-100 text-sky-700',
  'bg-rose-100 text-rose-700',
  'bg-violet-100 text-violet-700',
  'bg-teal-100 text-teal-700',
  'bg-orange-100 text-orange-700',
];

function avatarColorFor(id: string, index: number): string {
  const sum = id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return AVATAR_COLORS[(sum + index) % AVATAR_COLORS.length];
}

function formatDateLabel(value: string): string {
  try {
    const d = new Date(`${value.slice(0, 10)}T00:00:00`);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return value;
  }
}

export default function GroupChatsPanel() {
  const { data: chats, isLoading } = useGroupChats();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [groupBy, setGroupBy] = useState<GroupByKey>('Trip');
  const [activeChat, setActiveChat] = useState<GroupChatItem | null>(null);

  const { data: messages, sendMessage, isSending } = useChatMessages(
    activeChat ? activeChat.id : null
  );
  const [inputText, setInputText] = useState('');

  const filtered = useMemo(() => {
    if (!chats) return [];
    return chats.filter((item) => {
      const date = item.timestamp.slice(0, 10);
      if (from && date < from) return false;
      if (to && date > to) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.title.toLowerCase().includes(q);
        const matchCategory = item.groupCategory.toLowerCase().includes(q);
        const matchSnippet = item.lastMessageSnippet.toLowerCase().includes(q);
        if (!matchTitle && !matchCategory && !matchSnippet) return false;
      }
      return true;
    });
  }, [chats, from, to, searchQuery]);

  const groups = useMemo(() => {
    const map = new Map<string, GroupChatItem[]>();
    for (const item of filtered) {
      let key: string;
      if (groupBy === 'Department') {
        key = DEPARTMENT_BY_CATEGORY[item.groupCategory] ?? 'Other';
      } else if (groupBy === 'Date') {
        key = formatDateLabel(item.timestamp);
      } else {
        key = item.groupCategory;
      }
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    }
    return Array.from(map.entries());
  }, [filtered, groupBy]);

  const handleSend = async () => {
    if (!inputText.trim()) return;
    const text = inputText;
    setInputText('');
    try {
      await sendMessage(text);
    } catch {
      toast.error('Failed to send chat message');
    }
  };

  const dateInputClass =
    'w-full bg-white border border-slate-200 rounded-xl py-2.5 pl-9 pr-3 text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 shadow-sm transition-all';

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden animate-fade-in-up">
      {activeChat ? (
        /* Active Chat Conversation Window */
        <div className="flex flex-col h-[650px]">
          {/* Chat Window Header */}
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <button
                type="button"
                onClick={() => setActiveChat(null)}
                className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 rounded-xl transition-all"
                title="Back to group list"
              >
                <ArrowLeft className="size-5" />
              </button>
              <span
                className={cn(
                  'flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                  avatarColorFor(activeChat.id, 0)
                )}
              >
                {activeChat.avatarInitials}
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900 tracking-tight">{activeChat.title}</h3>
                <p className="text-xs text-slate-500">{activeChat.groupCategory}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-semibold">
                <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Channel Active
              </span>
            </div>
          </div>

          {/* Chat Messages Stream */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50/30">
            {messages && messages.length > 0 ? (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn('flex items-start gap-3 max-w-[80%]', msg.isMe ? 'ml-auto flex-row-reverse' : '')}
                >
                  <span
                    className={cn(
                      'flex size-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold mt-0.5',
                      msg.isMe ? 'bg-indigo-900 text-white' : 'bg-slate-200 text-slate-700'
                    )}
                  >
                    {msg.senderAvatar}
                  </span>
                  <div className={cn('space-y-1', msg.isMe ? 'items-end text-right' : '')}>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 px-1">
                      <span className="font-semibold text-slate-700">{msg.senderName}</span>
                      {msg.senderRole && <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded">{msg.senderRole}</span>}
                      <span>{msg.timestamp}</span>
                    </div>

                    <div
                      className={cn(
                        'p-3.5 rounded-2xl text-sm leading-relaxed shadow-xs',
                        msg.isMe
                          ? 'bg-indigo-900 text-white rounded-tr-xs'
                          : 'bg-white border border-slate-200/80 text-slate-800 rounded-tl-xs'
                      )}
                    >
                      {msg.content}

                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className="mt-2.5 pt-2.5 border-t border-slate-200/40 space-y-1.5">
                          {msg.attachments.map((att, i) => (
                            <div
                              key={i}
                              className={cn(
                                'flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium',
                                msg.isMe ? 'bg-indigo-800/60 text-indigo-100' : 'bg-slate-100 text-slate-700'
                              )}
                            >
                              <FileText className="size-3.5 shrink-0" />
                              <span className="truncate">{att.name}</span>
                              <span className="ml-auto text-[10px] opacity-75">{att.size}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 text-xs">
                <MessageSquare className="size-6 mb-2 opacity-50" />
                <span>No messages yet. Send a message to start conversation.</span>
              </div>
            )}
          </div>

          {/* Chat Message Input Composer */}
          <div className="p-4 border-t border-slate-200/80 bg-white">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <div className="flex items-center gap-1 text-slate-400 px-1">
                <button
                  type="button"
                  onClick={() => toast.info('File attachment dialog')}
                  className="p-2 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
                  title="Attach file"
                >
                  <Paperclip className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => toast.info('Image attachment dialog')}
                  className="p-2 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
                  title="Attach photo"
                >
                  <ImageIcon className="size-4" />
                </button>
              </div>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type your message to channel..."
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400"
              />

              <button
                type="submit"
                disabled={!inputText.trim() || isSending}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-900 text-white text-xs font-bold hover:bg-indigo-950 disabled:opacity-50 transition-all shadow-xs"
              >
                {isSending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      ) : (
        /* Group Chat List View */
        <>
          {/* Header */}
          <div className="px-6 pt-6 pb-5 border-b border-slate-100">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50">
                <MessageSquare className="h-5 w-5 text-indigo-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">Group Chats</h2>
                <p className="mt-1 text-sm text-slate-500 leading-relaxed">
                  Select a group chat below to view conversation and participate in real-time.
                </p>
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="px-6 py-4 border-b border-slate-100 flex flex-col gap-3">
            {/* Search Input Box */}
            <div className="relative w-full">
              <Search className="size-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search group chats, trip categories, or message snippets..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-9 pr-9 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 shadow-sm transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="flex-1">
                <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">From</label>
                <div className="relative">
                  <Calendar className="size-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                    placeholder="mm/dd/yyyy"
                    className={dateInputClass}
                  />
                </div>
              </div>
              <div className="flex-1">
                <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">To</label>
                <div className="relative">
                  <Calendar className="size-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    placeholder="mm/dd/yyyy"
                    className={dateInputClass}
                  />
                </div>
              </div>
              <div className="flex-1">
                <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">Group by</label>
                <div className="relative">
                  <select
                    value={groupBy}
                    onChange={(e) => setGroupBy(e.target.value as GroupByKey)}
                    className="w-full bg-white border border-slate-200 rounded-xl py-2.5 pl-3 pr-9 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 shadow-sm transition-all appearance-none cursor-pointer"
                  >
                    {GROUP_BY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="size-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>

          {/* Feed */}
          <div className="p-4 sm:p-5">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-400">
                <Loader2 className="animate-spin size-7 text-indigo-600" />
                <p className="text-sm font-medium">Loading group chats...</p>
              </div>
            ) : groups.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                  <Users className="size-5 text-slate-400" />
                </div>
                <p className="text-sm font-medium text-slate-500">No group chats found</p>
                <p className="text-xs text-slate-400">Try adjusting the date range or group filter.</p>
              </div>
            ) : (
              <div className="space-y-5">
                {groups.map(([label, items]) => (
                  <div key={label}>
                    {/* Group Header Banner */}
                    <div className="flex items-center justify-between rounded-lg bg-sky-50 border border-sky-100 px-4 py-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                        {label}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        <span className="text-slate-400 mx-1">·</span>
                        {items.length}
                      </span>
                    </div>

                    {/* Chat Items */}
                    <div className="mt-2 divide-y divide-slate-100">
                      {items.map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveChat(item)}
                          className="w-full flex items-center gap-3 px-3 py-3.5 rounded-xl hover:bg-slate-50 hover:border-slate-200 border border-transparent transition-colors text-left group"
                        >
                          <span
                            className={cn(
                              'flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                              avatarColorFor(item.id, idx)
                            )}
                          >
                            {item.avatarInitials}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-slate-800 group-hover:text-indigo-900 truncate">
                              {item.title}
                            </p>
                            <p className="text-xs text-slate-500 truncate mt-0.5">
                              {item.lastMessageSnippet}
                            </p>
                          </div>
                          <div className="shrink-0 flex flex-col items-end gap-1.5">
                            <span className="text-[11px] text-slate-400">{item.timestamp}</span>
                            {item.unreadCount != null && item.unreadCount > 0 && (
                              <span className="bg-indigo-900 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">
                                {item.unreadCount}
                              </span>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

