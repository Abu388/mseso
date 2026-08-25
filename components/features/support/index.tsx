'use client';

import React, { useState } from 'react';
import { useSupportData } from '@/hooks/queries/useSupport';
import SupportRequestsTable from './SupportRequestsTable';
import SupportSidebar from './SupportSidebar';
import ContactMessagesModal from './ContactMessagesModal';
import { SupportTicket, SupportCategory, SupportPriority } from '@/types/support';
import { History, MoreVertical, Loader2, HelpCircle, Plus, X, Clock, FileText, CheckCircle2, AlertCircle, Mail } from 'lucide-react';
import { toast } from 'sonner';

export default function SupportView() {
  const { data, isLoading } = useSupportData();

  // Active tickets state
  const [ticketsList, setTicketsList] = useState<SupportTicket[]>([]);

  // Modals state
  const [isActivityLogOpen, setIsActivityLogOpen] = useState(false);
  const [isCreateTicketOpen, setIsCreateTicketOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  // New ticket form
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newRequesterName, setNewRequesterName] = useState('');
  const [newRequesterEmail, setNewRequesterEmail] = useState('');
  const [newCategory, setNewCategory] = useState<SupportCategory>('Account & Access');
  const [newPriority, setNewPriority] = useState<SupportPriority>('Medium');

  // Audit activity log records
  const [activityLogs, setActivityLogs] = useState([
    { id: 'act-1', event: 'Ticket SUP-1048 assigned to You', time: '10 mins ago', user: 'System' },
    { id: 'act-2', event: 'Ticket SUP-1044 marked Resolved', time: '2 hours ago', user: 'Maya Chen' },
    { id: 'act-3', event: 'FAQ #103 updated and published', time: 'Yesterday', user: 'Jordan Lee' },
    { id: 'act-4', event: 'New bug report SUP-1047 triaged as Critical', time: 'Yesterday', user: 'Maya Chen' }
  ]);

  // Sync initial query data
  React.useEffect(() => {
    if (data?.tickets && ticketsList.length === 0) {
      setTicketsList(data.tickets);
    }
  }, [data, ticketsList.length]);

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newRequesterName.trim()) return;

    const initials = newRequesterName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();

    const createdTicket: SupportTicket = {
      id: `t-${Date.now()}`,
      ticketCode: `SUP-${Math.floor(1000 + Math.random() * 9000)}`,
      title: newTitle.trim(),
      description: newDescription.trim(),
      requesterName: newRequesterName.trim(),
      requesterEmail: newRequesterEmail.trim() || 'user@workspace.io',
      requesterInitials: initials || 'US',
      category: newCategory,
      priority: newPriority,
      status: 'Open',
      assignedTo: 'You',
      dateFormatted: 'Just now',
      messages: newDescription.trim()
        ? [
            {
              id: `msg-${Date.now()}`,
              senderName: newRequesterName.trim(),
              senderRole: 'requester',
              timestamp: 'Just now',
              content: newDescription.trim()
            }
          ]
        : []
    };

    setTicketsList((prev) => [createdTicket, ...prev]);
    setActivityLogs((prev) => [
      {
        id: `act-${Date.now()}`,
        event: `New support request ${createdTicket.ticketCode} created`,
        time: 'Just now',
        user: newRequesterName.trim()
      },
      ...prev
    ]);

    toast.success(`Support Ticket ${createdTicket.ticketCode} created successfully!`);

    setNewTitle('');
    setNewDescription('');
    setNewRequesterName('');
    setNewRequesterEmail('');
    setIsCreateTicketOpen(false);
  };

  if (isLoading || !data) {
    return (
      <div className="min-h-[60vh] p-8 flex flex-col items-center justify-center gap-3 text-slate-400">
        <Loader2 className="size-8 animate-spin text-indigo-900"/>
        <span className="text-xs font-semibold tracking-wide text-slate-600">Loading Support Module...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Top Page Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs">
        <div className="flex items-start gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 border border-indigo-100/60 shadow-2xs">
            <HelpCircle className="size-6 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Support Center
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5 leading-relaxed">
              Manage requests and resources submitted by users, customers, and your support team.
            </p>
          </div>
        </div>

        {/* Global Action Icons & Button */}
        <div className="flex flex-wrap items-center gap-2.5 self-end sm:self-center">
          <button
            type="button"
            onClick={() => setIsContactModalOpen(true)}
            className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 shadow-2xs transition-colors cursor-pointer"
          >
            <Mail className="size-3.5 text-slate-500"/>
            <span>Contact requests</span>
            <span className="bg-[#232B5D] text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
              2
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsCreateTicketOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1E254B] hover:bg-[#161B37] text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer active:scale-98"
          >
            <Plus className="size-4" />
            <span>Create Request</span>
          </button>

          <button
            type="button"
            onClick={() => setIsActivityLogOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 rounded-xl border border-slate-200/80 transition-all cursor-pointer shadow-2xs"
            title="View History Log"
          >
            <History className="size-4 text-slate-500"/>
            <span className="hidden md:inline"></span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setIsMoreMenuOpen((prev) => !prev)}
              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100/80 rounded-xl border border-slate-200/80 transition-all cursor-pointer shadow-2xs"
              title="More Options"
            >
              <MoreVertical className="size-4"/>
            </button>

            {isMoreMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-2xl shadow-xl z-20 py-2 text-xs font-semibold text-slate-700 animate-fade-in">
                <button
                  type="button"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    toast.info('Exporting support activity records...');
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                >
                  <FileText className="size-3.5 text-slate-400" />
                  <span>Export All Activity</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsMoreMenuOpen(false);
                    setIsActivityLogOpen(true);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                >
                  <Clock className="size-3.5 text-slate-400" />
                  <span>System Audit Log</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main 2-Column Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Support Requests Table (8 Cols) */}
        <div className="lg:col-span-8">
          <SupportRequestsTable tickets={ticketsList.length > 0 ? ticketsList : data.tickets} />
        </div>

        {/* Support Sidebar (4 Cols) */}
        <div className="lg:col-span-4">
          <SupportSidebar faqs={data.faqs} kb={data.kb} />
        </div>
      </div>

      {/* Activity Log Modal */}
      {isActivityLogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
                  <History className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Support Activity Audit Log</h3>
                  <p className="text-xs text-slate-500">Recent actions logged across support channels</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsActivityLogOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {activityLogs.map((log) => (
                <div key={log.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200/60 flex items-center justify-between text-xs">
                  <div className="space-y-0.5">
                    <p className="font-semibold text-slate-800">{log.event}</p>
                    <p className="text-[10px] text-slate-400">By {log.user}</p>
                  </div>
                  <span className="text-[10px] font-bold text-indigo-900 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100 shrink-0">
                    {log.time}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setIsActivityLogOpen(false)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl cursor-pointer"
              >
                Close Audit Log
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create New Support Ticket Modal */}
      {isCreateTicketOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700">
                  <Plus className="size-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">Create Support Request</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateTicketOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Ticket Subject / Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Cannot access monthly billing summary..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-500 placeholder:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Requester Name</label>
                  <input
                    type="text"
                    required
                    value={newRequesterName}
                    onChange={(e) => setNewRequesterName(e.target.value)}
                    placeholder="e.g. Alex Morgan"
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Requester Email</label>
                  <input
                    type="email"
                    value={newRequesterEmail}
                    onChange={(e) => setNewRequesterEmail(e.target.value)}
                    placeholder="alex@company.org"
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as SupportCategory)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
                  >
                    <option value="Account & Access">Account & Access</option>
                    <option value="Technical Issue">Technical Issue</option>
                    <option value="General Inquiry">General Inquiry</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Safety Concern">Safety Concern</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Priority Level</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as SupportPriority)}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Initial Description / Note</label>
                <textarea
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Provide background information or request details..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 placeholder:text-slate-500 placeholder:opacity-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateTicketOpen(false)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1E254B] hover:bg-[#161B37] text-white font-bold rounded-xl transition-all shadow-xs cursor-pointer"
                >
                  <Plus className="size-4" />
                  <span>Submit Ticket</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Contact Us Messages Modal */}
      <ContactMessagesModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
      />
    </div>
  );
}

