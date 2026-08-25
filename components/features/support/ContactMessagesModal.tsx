'use client';

import React, { useState, useMemo } from 'react';
import { useContactMessages } from '@/hooks/queries/useContactMessages';
import { 
  X, 
  Search, 
  User, 
  Mail, 
  Building2, 
  Phone, 
  Loader2,
  Copy,
  Check,
  Send,
  Ticket,
  Inbox,
  Clock,
  ExternalLink,
  Zap,
  ChevronDown,
  ArrowLeft
} from 'lucide-react';
import { toast } from 'sonner';
import { ContactMessage, ContactScoreCategory } from '@/types/contact-messages';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function ContactMessagesModal({ isOpen, onClose }: Props) {
  const { data: initialMessages = [], isLoading } = useContactMessages();
  const [messagesList, setMessagesList] = useState<ContactMessage[]>([]);
  const [selectedId, setSelectedId] = useState<string>('cm-1');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'All' | 'New' | 'Starred' | 'HighValue'>('All');
  const [sortBy, setSortBy] = useState<'HighestScore' | 'Newest' | 'LowestScore'>('HighestScore');
  const [mobileTab, setMobileTab] = useState<'feed' | 'detail'>('feed');

  // Quick reply input state
  const [replyText, setReplyText] = useState('');
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [starredIds, setStarredIds] = useState<Record<string, boolean>>({});
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Sync initial query data
  React.useEffect(() => {
    if (initialMessages.length > 0 && messagesList.length === 0) {
      setMessagesList(initialMessages);
    }
  }, [initialMessages, messagesList.length]);

  const handleUpdateScore = (msgId: string, newScore: number) => {
    const clampedScore = Math.max(0, Math.min(100, newScore));
    let newCategory: ContactScoreCategory = 'Low Priority';
    if (clampedScore >= 80) newCategory = 'High Value';
    else if (clampedScore >= 50) newCategory = 'Medium Intent';

    setMessagesList((prev) =>
      prev.map((msg) =>
        msg.id === msgId ? { ...msg, score: clampedScore, scoreCategory: newCategory } : msg
      )
    );
    toast.success(`Lead score updated to ${clampedScore}/100 (${newCategory})`);
  };

  const processedMessages = useMemo(() => {
    let result = messagesList.filter((msg) => {
      const matchesSearch =
        msg.senderName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        msg.senderEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
        msg.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        msg.subject.toLowerCase().includes(searchQuery.toLowerCase());

      if (filterMode === 'New') return matchesSearch && msg.isNew;
      if (filterMode === 'Starred') return matchesSearch && starredIds[msg.id];
      if (filterMode === 'HighValue') return matchesSearch && (msg.score || 0) >= 80;
      return matchesSearch;
    });

    return result.sort((a, b) => {
      if (sortBy === 'HighestScore') return (b.score || 0) - (a.score || 0);
      if (sortBy === 'LowestScore') return (a.score || 0) - (b.score || 0);
      return 0;
    });
  }, [messagesList, searchQuery, filterMode, sortBy, starredIds]);

  if (!isOpen) return null;

  const selectedMessage = messagesList.find((m) => m.id === selectedId) || processedMessages[0] || messagesList[0];

  const unreadCount = messagesList.filter((m) => m.isNew).length;
  const highValueCount = messagesList.filter((m) => (m.score || 0) >= 80).length;

  const handleSelectMessage = (msg: ContactMessage) => {
    setSelectedId(msg.id);
    setMobileTab('detail');
    if (msg.isNew) {
      setMessagesList((prev) =>
        prev.map((item) => (item.id === msg.id ? { ...item, isNew: false } : item))
      );
    }
  };

  const handleToggleStar = (msgId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setStarredIds((prev) => {
      const next = !prev[msgId];
      toast.success(next ? 'Message starred' : 'Message unstarred');
      return { ...prev, [msgId]: next };
    });
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    toast.success(`Copied ${label} to clipboard!`);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleSendQuickReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedMessage) return;

    setIsSendingReply(true);
    setTimeout(() => {
      setIsSendingReply(false);
      toast.success(`Reply sent to ${selectedMessage.senderName} (${selectedMessage.senderEmail})`);
      setReplyText('');
    }, 600);
  };

  const handleConvertToTicket = () => {
    if (!selectedMessage) return;
    toast.success(`Converted ${selectedMessage.code} to internal Support Request ticket!`);
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  const getScoreBadgeStyles = (score: number = 50) => {
    if (score >= 80) return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    if (score >= 50) return 'bg-amber-100 text-amber-900 border-amber-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-2 sm:p-4 animate-fade-in">
      <div 
        className="bg-white rounded-3xl w-full max-w-5xl h-[85vh] max-h-[720px] min-h-[520px] shadow-2xl border border-slate-100 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-100 bg-white shrink-0 gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 sm:p-2.5 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 shadow-2xs shrink-0">
              <Inbox className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">Contact us messages</h2>
                {unreadCount > 0 && (
                  <span className="bg-indigo-900 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full animate-pulse">
                    {unreadCount} New
                  </span>
                )}
                <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full hidden sm:inline">
                  ⚡ {highValueCount} High Value
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">Scorable inbound submissions received from public contact form.</p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 sm:p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              title="Close Dialog"
            >
              <X className="size-5"/>
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="p-20 flex-1 flex flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="size-8 animate-spin text-indigo-900"/>
            <span className="text-xs font-semibold text-slate-600">Loading scorable contact submissions...</span>
          </div>
        ) : (
          /* 2-Column Split Content Area (Mobile Tab Adaptive) */
          <div className="grid grid-cols-1 md:grid-cols-12 flex-1 h-full min-h-0 overflow-hidden bg-slate-50/30">
            {/* Left Column: Messages Feed (5 Cols) */}
            <div className={`md:col-span-5 border-r border-slate-100 flex-col h-full min-h-0 bg-white ${
              mobileTab === 'feed' ? 'flex' : 'hidden md:flex'
            }`}>
              {/* Search & Filter Toolbar */}
              <div className="p-3.5 border-b border-slate-100 space-y-2.5 bg-slate-50/50">
                <div className="relative">
                  <Search className="size-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"/>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name, email, company..."
                    className="w-full bg-white border border-slate-200 rounded-xl py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
                  />
                </div>

                {/* Filter & Sort Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] font-bold">
                  <div className="flex items-center gap-1 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setFilterMode('All')}
                      className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${
                        filterMode === 'All'
                          ? 'bg-indigo-950 text-white shadow-2xs'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      All ({messagesList.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilterMode('HighValue')}
                      className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${
                        filterMode === 'HighValue'
                          ? 'bg-emerald-700 text-white shadow-2xs'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      ⚡ High ({highValueCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilterMode('New')}
                      className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${
                        filterMode === 'New'
                          ? 'bg-indigo-950 text-white shadow-2xs'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      Unread ({unreadCount})
                    </button>
                  </div>

                  {/* Sort Dropdown */}
                  <div className="relative self-start sm:self-auto">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="appearance-none bg-white border border-slate-200 rounded-lg py-1 pl-2 pr-6 text-[10px] font-bold text-slate-700 cursor-pointer focus:outline-none"
                    >
                      <option value="HighestScore">Sort: Highest Score</option>
                      <option value="LowestScore">Sort: Lowest Score</option>
                      <option value="Newest">Sort: Default</option>
                    </select>
                    <ChevronDown className="size-3 text-slate-400 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Scrollable Messages List */}
              <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
                {processedMessages.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400 space-y-1">
                    <Inbox className="size-8 mx-auto text-slate-300 stroke-[1.5]" />
                    <p className="font-semibold text-slate-600">No contact messages found</p>
                    <p className="text-[11px]">Try adjusting your search query or filter mode.</p>
                  </div>
                ) : (
                  processedMessages.map((msg) => {
                    const isSelected = msg.id === selectedId;
                    const isStarred = !!starredIds[msg.id];
                    const msgScore = msg.score || 50;

                    return (
                      <div
                        key={msg.id}
                        onClick={() => handleSelectMessage(msg)}
                        className={`p-3.5 cursor-pointer transition-all relative group ${
                          isSelected
                            ? 'bg-indigo-50/40 border-l-4 border-indigo-900'
                            : 'hover:bg-slate-50/70 border-l-4 border-transparent'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            {/* Avatar Badge */}
                            <div className="size-7 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 text-white font-extrabold text-[10px] flex items-center justify-center shrink-0 shadow-2xs">
                              {getInitials(msg.senderName)}
                            </div>
                            <h4 className="text-xs font-bold text-slate-900 truncate">{msg.senderName}</h4>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {/* Score Badge */}
                            <span className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded-md border ${getScoreBadgeStyles(msgScore)}`}>
                              {msgScore} pts
                            </span>

                            {msg.isNew && (
                              <span className="size-2 rounded-full bg-indigo-600 animate-pulse" title="Unread Message" />
                            )}
                          </div>
                        </div>

                        <p className="text-[11px] text-slate-700 font-semibold mt-1.5 truncate leading-tight">
                          {msg.subject}
                        </p>
                        
                        <div className="flex items-center justify-between gap-2 mt-1">
                          <span className="text-[10px] text-slate-400 font-medium truncate">{msg.company}</span>
                          <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">{msg.timestamp}</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Column: Selected Message Details (7 Cols) */}
            {selectedMessage ? (
              <div className={`md:col-span-7 p-4 sm:p-6 overflow-y-auto h-full min-h-0 space-y-5 sm:space-y-6 flex-col justify-between bg-white ${
                mobileTab === 'detail' ? 'flex' : 'hidden md:flex'
              }`}>
                <div className="space-y-5">
                  {/* Mobile Back Button */}
                  <div className="md:hidden pb-2 border-b border-slate-100">
                    <button
                      type="button"
                      onClick={() => setMobileTab('feed')}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-900 bg-indigo-50 px-3 py-1.5 rounded-xl transition-all cursor-pointer"
                    >
                      <ArrowLeft className="size-3.5" />
                      <span>Back to Messages Feed</span>
                    </button>
                  </div>

                  {/* Top Details Header */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded border border-slate-200/60">
                          {selectedMessage.code}
                        </span>
                        <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                          <Clock className="size-3 text-slate-400" /> {selectedMessage.timestamp}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 mt-1.5 leading-snug">
                        {selectedMessage.subject}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {selectedMessage.isNew && (
                        <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-indigo-100">
                          New Inquiry
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={handleConvertToTicket}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-indigo-900 bg-slate-50 hover:bg-indigo-50 px-2.5 py-1 rounded-xl border border-slate-200/80 transition-all cursor-pointer"
                        title="Convert into Support Ticket"
                      >
                        <Ticket className="size-3.5 text-indigo-700" />
                        <span>Convert Ticket</span>
                      </button>
                    </div>
                  </div>

                  {/* Dynamic Lead Scoring Panel */}
                  <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-900 text-white rounded-2xl p-4 shadow-sm space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <Zap className="size-4 text-amber-400 fill-amber-400" />
                        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-200">
                          Lead & Urgency Score
                        </span>
                      </div>
                      <span className={`text-xs font-extrabold px-3 py-0.5 rounded-full border ${getScoreBadgeStyles(selectedMessage.score || 50)}`}>
                        {selectedMessage.scoreCategory || 'Medium Intent'} ({selectedMessage.score || 50}/100)
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() => handleUpdateScore(selectedMessage.id, 95)}
                          className="px-2.5 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/30 rounded-lg text-[11px] font-bold cursor-pointer transition-all"
                        >
                          High (95)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateScore(selectedMessage.id, 70)}
                          className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/30 rounded-lg text-[11px] font-bold cursor-pointer transition-all"
                        >
                          Medium (70)
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateScore(selectedMessage.id, 40)}
                          className="px-2.5 py-1 bg-slate-500/20 hover:bg-slate-500/30 text-slate-300 border border-slate-400/30 rounded-lg text-[11px] font-bold cursor-pointer transition-all"
                        >
                          Low (40)
                        </button>
                      </div>

                      <div className="flex items-center gap-1 self-end sm:self-auto">
                        <button
                          type="button"
                          onClick={() => handleUpdateScore(selectedMessage.id, (selectedMessage.score || 50) - 5)}
                          className="px-2 py-0.5 bg-white/10 hover:bg-white/20 rounded text-xs font-bold cursor-pointer"
                          title="Decrease Score by 5"
                        >
                          -5
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateScore(selectedMessage.id, (selectedMessage.score || 50) + 5)}
                          className="px-2 py-0.5 bg-white/10 hover:bg-white/20 rounded text-xs font-bold cursor-pointer"
                          title="Increase Score by 5"
                        >
                          +5
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Sender Contact Card Grid */}
                  <div className="bg-slate-50/70 border border-slate-200/70 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs shadow-2xs">
                    <div className="flex items-start gap-2.5 group">
                      <div className="p-1.5 rounded-lg bg-white border border-slate-200/60 text-slate-500 group-hover:text-indigo-600 transition-colors shrink-0">
                        <User className="size-4"/>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">NAME</p>
                        <p className="font-bold text-slate-900 mt-0.5 truncate">{selectedMessage.senderName}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 group">
                      <div className="p-1.5 rounded-lg bg-white border border-slate-200/60 text-slate-500 group-hover:text-indigo-600 transition-colors shrink-0">
                        <Mail className="size-4"/>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">EMAIL</p>
                          <button
                            type="button"
                            onClick={() => handleCopy(selectedMessage.senderEmail, 'Email')}
                            className="text-[10px] text-indigo-600 hover:underline flex items-center gap-0.5 font-semibold cursor-pointer"
                          >
                            {copiedField === 'Email' ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
                            <span>Copy</span>
                          </button>
                        </div>
                        <p className="font-bold text-slate-900 mt-0.5 truncate" title={selectedMessage.senderEmail}>
                          {selectedMessage.senderEmail}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 group">
                      <div className="p-1.5 rounded-lg bg-white border border-slate-200/60 text-slate-500 group-hover:text-indigo-600 transition-colors shrink-0">
                        <Building2 className="size-4"/>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">COMPANY</p>
                        <p className="font-bold text-slate-900 mt-0.5 truncate">{selectedMessage.company}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 group">
                      <div className="p-1.5 rounded-lg bg-white border border-slate-200/60 text-slate-500 group-hover:text-indigo-600 transition-colors shrink-0">
                        <Phone className="size-4"/>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">PHONE</p>
                          <button
                            type="button"
                            onClick={() => handleCopy(selectedMessage.phone, 'Phone')}
                            className="text-[10px] text-indigo-600 hover:underline flex items-center gap-0.5 font-semibold cursor-pointer"
                          >
                            {copiedField === 'Phone' ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
                            <span>Copy</span>
                          </button>
                        </div>
                        <p className="font-bold text-slate-900 mt-0.5 truncate">{selectedMessage.phone}</p>
                      </div>
                    </div>
                  </div>

                  {/* Message Content Container */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">MESSAGE BODY</p>
                    <div className="bg-slate-50/40 border border-slate-200/80 rounded-2xl p-4 text-xs text-slate-800 leading-relaxed shadow-2xs font-medium space-y-2">
                      <p>{selectedMessage.message}</p>
                    </div>
                  </div>

                  {/* Quick Inline Reply Box */}
                  <form onSubmit={handleSendQuickReply} className="space-y-2 pt-2 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                        Quick Reply
                      </label>
                      <span className="text-[10px] text-slate-400">Direct response via system mailer</span>
                    </div>

                    <div className="relative">
                      <textarea
                        rows={3}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder={`Type a reply to ${selectedMessage.senderName}...`}
                        className="w-full bg-slate-50/60 border border-slate-200 rounded-2xl p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium transition-all"
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          window.location.href = `mailto:${selectedMessage.senderEmail}?subject=Re: ${encodeURIComponent(selectedMessage.subject)}`;
                        }}
                        className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-indigo-900 font-semibold cursor-pointer"
                      >
                        <ExternalLink className="size-3.5" />
                        <span>Open in Email Client</span>
                      </button>

                      <button
                        type="submit"
                        disabled={isSendingReply || !replyText.trim()}
                        className="inline-flex items-center gap-1.5 bg-[#1E254B] hover:bg-[#161B37] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-xs transition-all cursor-pointer active:scale-98 self-end sm:self-auto"
                      >
                        {isSendingReply ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Send className="size-3.5" />
                        )}
                        <span>Send Response</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            ) : (
              <div className="md:col-span-7 p-12 flex flex-col items-center justify-center gap-2 text-slate-400">
                <Inbox className="size-10 text-slate-300" />
                <p className="text-xs font-semibold text-slate-600">Select a contact message to view details</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
