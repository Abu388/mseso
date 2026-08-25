'use client';

import { useState } from 'react';
import { Send, MessageSquare, History, Calendar, AlertTriangle, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CommunicationTab, ScheduledDraftRecord } from '@/types/communication';
import CreateMessagesPanel from './components/CreateMessagesPanel';
import GroupChatsPanel from './components/GroupChatsPanel';
import BroadcastHistoryPanel from './components/BroadcastHistoryPanel';
import ScheduledDraftsPanel from './components/ScheduledDraftsPanel';
import EmergencyDispatchModal from './components/EmergencyDispatchModal';

const TABS: { key: CommunicationTab; label: string; icon: typeof Send }[] = [
  { key: 'create-messages', label: 'Create Messages', icon: Send },
  { key: 'group-chats', label: 'Group Chats', icon: MessageSquare },
  { key: 'broadcast-history', label: 'Broadcast History', icon: History },
  { key: 'scheduled-drafts', label: 'Scheduled & Drafts', icon: Calendar },
];

export default function CommunicationCenterView() {
  const [activeTab, setActiveTab] = useState<CommunicationTab>('create-messages');
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [draftToEdit, setDraftToEdit] = useState<ScheduledDraftRecord | null>(null);

  const handleEditDraft = (draft: ScheduledDraftRecord) => {
    setDraftToEdit(draft);
    setActiveTab('create-messages');
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Communication Center
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Internal messaging, multi-channel broadcasts, live team chats, and safety alerts.
          </p>
        </div>

        {/* Rapid Emergency Broadcast Trigger */}
        <button
          type="button"
          onClick={() => setIsEmergencyModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold shadow-sm hover:shadow-md transition-all self-start sm:self-auto"
        >
          <ShieldAlert className="size-4 text-white animate-pulse" />
          <span>Emergency Broadcast</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50">
                <MessageSquare className="h-5 w-5 text-indigo-600" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                  Communication Hub
                </h2>
                <p className="mt-0.5 text-[11px] text-slate-500 leading-relaxed">
                  Manage communication channels & alerts.
                </p>
              </div>
            </div>

            <nav className="mt-4 space-y-1">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={cn(
                      'w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all',
                      isActive
                        ? 'bg-indigo-900 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100'
                    )}
                  >
                    <Icon className={cn('size-4', isActive ? 'text-white' : 'text-slate-400')} />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Panel */}
        <main className="lg:col-span-9">
          {activeTab === 'create-messages' && (
            <CreateMessagesPanel initialDraft={draftToEdit} />
          )}
          {activeTab === 'group-chats' && <GroupChatsPanel />}
          {activeTab === 'broadcast-history' && <BroadcastHistoryPanel />}
          {activeTab === 'scheduled-drafts' && (
            <ScheduledDraftsPanel onEditDraft={handleEditDraft} />
          )}
        </main>
      </div>

      {/* Emergency SOS Modal */}
      <EmergencyDispatchModal
        isOpen={isEmergencyModalOpen}
        onClose={() => setIsEmergencyModalOpen(false)}
      />
    </div>
  );
}

