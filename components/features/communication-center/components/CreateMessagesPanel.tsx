'use client';

import { useCallback, useEffect, useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { toast } from 'sonner';
import {
  Send,
  Loader2,
  ChevronDown,
  MessageSquare,
  Mail,
  Bell,
  Phone,
  Save,
  Users,
  Building2,
  Briefcase,
  Check,
  X,
  User,
  Sparkles,
  FileText,
  Clock,
  Calendar,
  Search,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { createMessageSchema, useCreateMessage } from '@/hooks/mutations/useCreateMessage';
import { useSaveDraft } from '@/hooks/mutations/useSaveDraft';
import {
  mockStaffList,
  mockTeamList,
  mockLocations,
  mockDepartments,
  mockMessageTemplates,
} from '@/services/mock/communication.mock';
import type {
  CreateMessageFormValues,
  DeliveryChannel,
  MessageType,
  MessageTemplate,
  PriorityLevel,
  RecipientBadge,
  ScheduledDraftRecord,
} from '@/types/communication';

const CHANNEL_OPTIONS: { key: DeliveryChannel; label: string; icon: typeof MessageSquare }[] = [
  { key: 'SMS', label: 'SMS', icon: MessageSquare },
  { key: 'Email', label: 'Email', icon: Mail },
  { key: 'Push', label: 'Push', icon: Bell },
  { key: 'Voice', label: 'Voice', icon: Phone },
];

const PRIORITY_OPTIONS: PriorityLevel[] = ['Normal', 'High', 'Critical'];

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

const inputClass =
  'w-full bg-white border border-slate-200 rounded-xl py-3 pl-4 pr-10 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 shadow-sm transition-all appearance-none cursor-pointer';

function avatarColorFor(id: string, index: number): string {
  const sum = id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return AVATAR_COLORS[(sum + index) % AVATAR_COLORS.length];
}

interface CreateMessagesPanelProps {
  initialDraft?: ScheduledDraftRecord | null;
}

export default function CreateMessagesPanel({ initialDraft }: CreateMessagesPanelProps) {
  const { mutateAsync: sendMessage, isPending } = useCreateMessage();
  const { mutateAsync: saveDraftMutation, isPending: isSavingDraft } = useSaveDraft();

  const [isScheduling, setIsScheduling] = useState(false);
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('09:00');
  const [recipientSearch, setRecipientSearch] = useState('');

  const defaultValues: CreateMessageFormValues = {
    messageType: 'Mass Message',
    title: '',
    priority: 'Normal',
    content: '',
    deliveryChannels: ['SMS'],
    recipients: mockStaffList,
  };

  const form = useForm({
    defaultValues,
    validators: {
      onChange: createMessageSchema,
    },
    onSubmit: async ({ value }) => {
      try {
        await sendMessage(value as CreateMessageFormValues);
        toast.success('Message sent successfully');
        form.reset();
      } catch (err) {
        console.error('Failed to send message', err);
        toast.error('Failed to send message');
      }
    },
  });

  useEffect(() => {
    if (initialDraft) {
      form.setFieldValue('title', initialDraft.title);
      form.setFieldValue('content', initialDraft.content);
      form.setFieldValue('priority', initialDraft.priority);
      form.setFieldValue('deliveryChannels', initialDraft.deliveryChannels);
      if (initialDraft.messageType) {
        form.setFieldValue('messageType', initialDraft.messageType);
      }
      if (initialDraft.recipients && initialDraft.recipients.length > 0) {
        form.setFieldValue('recipients', initialDraft.recipients);
      }
      if (!initialDraft.isDraft && initialDraft.scheduledFor) {
        setIsScheduling(true);
      }
      toast.info(`Loaded draft: "${initialDraft.title}"`);
    }
  }, [initialDraft, form]);

  const applyTemplate = useCallback(
    (tmpl: MessageTemplate) => {
      form.setFieldValue('title', tmpl.title);
      form.setFieldValue('content', tmpl.content);
      form.setFieldValue('priority', tmpl.priority);
      form.setFieldValue('deliveryChannels', tmpl.deliveryChannels);
      form.setFieldValue('messageType', tmpl.messageType);
      toast.info(`Applied template: ${tmpl.label}`);
    },
    [form]
  );

  const handleMessageTypeChange = useCallback(
    (next: MessageType) => {
      form.setFieldValue('messageType', next);
      form.setFieldValue('recipients', next === 'Mass Message' ? mockStaffList : mockTeamList);
    },
    [form]
  );

  const handleToggleRecipient = useCallback(
    (recipient: RecipientBadge, current: RecipientBadge[]) => {
      const exists = current.some((r) => r.id === recipient.id);
      form.setFieldValue(
        'recipients',
        exists ? current.filter((r) => r.id !== recipient.id) : [...current, recipient]
      );
    },
    [form]
  );

  const handleSaveDraft = useCallback(async () => {
    const values = form.state.values as CreateMessageFormValues;
    if (!values.title.trim() || !values.content.trim()) {
      toast.error('Add a title and message content before saving a draft');
      return;
    }
    try {
      await saveDraftMutation(values);
      toast.success('Draft saved! Find it in Scheduled & Drafts');
      form.reset();
    } catch {
      toast.error('Failed to save draft');
    }
  }, [form, saveDraftMutation]);

  const handleScheduleBroadcast = useCallback(async () => {
    const values = form.state.values as CreateMessageFormValues;
    if (!values.title.trim() || !values.content.trim()) {
      toast.error('Add a title and message content before scheduling');
      return;
    }
    if (!scheduledDate) {
      toast.error('Please select a date for the scheduled dispatch');
      return;
    }
    const scheduledFor = `${scheduledDate} at ${scheduledTime}`;
    try {
      await saveDraftMutation({
        ...values,
        isDraft: false,
        scheduledFor,
      });
      toast.success(`🗓️ Broadcast scheduled for ${scheduledFor}! View in Scheduled & Drafts`);
      form.reset();
      setIsScheduling(false);
    } catch {
      toast.error('Failed to schedule broadcast');
    }
  }, [form, scheduledDate, scheduledTime, saveDraftMutation]);

  const currentType = form.state.values.messageType;
  const recipients = form.state.values.recipients;
  const isTargeted = currentType === 'Targeted Message';
  const recipientCountLabel = `${recipients.length} ${isTargeted ? (recipients.length === 1 ? 'dept' : 'depts') : 'staff'}`;

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden animate-fade-in-up">
      {/* Header */}
      <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 tracking-tight">Create & Dispatch Message</h2>
          <p className="text-xs text-slate-500 mt-0.5">Send broadcast announcements or targeted team alerts across channels.</p>
        </div>
      </div>

      {/* Preset Message Templates Bar */}
      <div className="px-6 py-3.5 bg-indigo-50/60 border-b border-indigo-100 flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="flex items-center gap-1.5 shrink-0 text-indigo-900 text-xs font-bold">
          <Sparkles className="size-4 text-indigo-600" />
          <span>Quick Templates:</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {mockMessageTemplates.map((tmpl) => (
            <button
              key={tmpl.id}
              type="button"
              onClick={() => applyTemplate(tmpl)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-indigo-200/80 hover:border-indigo-400 hover:bg-indigo-50/50 text-xs font-medium text-slate-700 hover:text-indigo-900 transition-all shadow-xs"
              title={tmpl.description}
            >
              <FileText className="size-3.5 text-indigo-500 shrink-0" />
              <span>{tmpl.label}</span>
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (isScheduling) {
            handleScheduleBroadcast();
          } else {
            form.handleSubmit();
          }
        }}
        className="p-6 space-y-6"
      >
        {/* Message Type */}
        <form.Field name="messageType">
          {(field) => (
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleMessageTypeChange('Mass Message')}
                className={cn(
                  'flex items-center justify-center gap-2.5 rounded-xl border p-3 text-sm font-bold transition-all',
                  field.state.value === 'Mass Message'
                    ? 'border-indigo-600 bg-indigo-50/50 text-indigo-950 shadow-xs'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                )}
              >
                <Users className="size-4 text-indigo-600" />
                <span>Mass Message</span>
              </button>
              <button
                type="button"
                onClick={() => handleMessageTypeChange('Targeted Message')}
                className={cn(
                  'flex items-center justify-center gap-2.5 rounded-xl border p-3 text-sm font-bold transition-all',
                  field.state.value === 'Targeted Message'
                    ? 'border-indigo-600 bg-indigo-50/50 text-indigo-950 shadow-xs'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                )}
              >
                <Building2 className="size-4 text-indigo-600" />
                <span>Targeted Message</span>
              </button>
            </div>
          )}
        </form.Field>

        {/* Location & Department */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <form.Field name="location">
            {(field) => (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Location <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <select
                    value={field.state.value ?? ''}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Select location</option>
                    {mockLocations.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="size-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            )}
          </form.Field>

          <form.Field name="department">
            {(field) => (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Department <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <div className="relative">
                  <select
                    value={field.state.value ?? ''}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Select department</option>
                    {mockDepartments.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="size-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            )}
          </form.Field>
        </div>

        {/* Title */}
        <form.Field name="title">
          {(field) => {
            const error = field.state.meta.errors.find(Boolean);
            return (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Message Title <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="Enter a descriptive title for this broadcast..."
                  className={cn(
                    'w-full bg-white border border-slate-200 rounded-xl py-3 px-4 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 shadow-sm transition-all',
                    error && 'border-red-300 focus:border-red-400 focus:ring-red-500/20'
                  )}
                />
                {error && <p className="mt-1.5 text-[11px] text-red-500">{String(error)}</p>}
              </div>
            );
          }}
        </form.Field>

        {/* Priority */}
        <form.Field name="priority">
          {(field) => (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Priority Level <span className="text-red-400">*</span>
              </label>
              <div className="flex flex-wrap items-center gap-2.5">
                {PRIORITY_OPTIONS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => field.handleChange(p)}
                    className={cn(
                      'px-4 py-2 rounded-xl text-xs font-bold transition-all border',
                      field.state.value === p
                        ? p === 'Critical'
                          ? 'bg-rose-600 border-rose-600 text-white shadow-xs'
                          : p === 'High'
                          ? 'bg-amber-500 border-amber-500 text-white shadow-xs'
                          : 'bg-indigo-900 border-indigo-900 text-white shadow-xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    )}
                  >
                    {p} Priority
                  </button>
                ))}
              </div>
            </div>
          )}
        </form.Field>

        {/* Content */}
        <form.Field name="content">
          {(field) => {
            const error = field.state.meta.errors.find(Boolean);
            return (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Message Content <span className="text-red-400">*</span>
                </label>
                <textarea
                  rows={4}
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="Type your announcement content here..."
                  className={cn(
                    'w-full bg-white border border-slate-200 rounded-xl p-4 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 shadow-sm transition-all',
                    error && 'border-red-300 focus:border-red-400 focus:ring-red-500/20'
                  )}
                />
                {error && <p className="mt-1.5 text-[11px] text-red-500">{String(error)}</p>}
              </div>
            );
          }}
        </form.Field>

        {/* Delivery Channels */}
        <form.Field name="deliveryChannels">
          {(field) => {
            const current = field.state.value;
            const error = field.state.meta.errors.find(Boolean);
            return (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Delivery Channels <span className="text-red-400">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {CHANNEL_OPTIONS.map((ch) => {
                    const Icon = ch.icon;
                    const isSelected = current.includes(ch.key);
                    return (
                      <button
                        key={ch.key}
                        type="button"
                        onClick={() => {
                          const next = isSelected
                            ? current.filter((k) => k !== ch.key)
                            : [...current, ch.key];
                          field.handleChange(next);
                        }}
                        className={cn(
                          'flex items-center gap-2.5 rounded-xl border p-3 text-xs font-bold transition-all',
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50/50 text-indigo-950 shadow-xs'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        )}
                      >
                        <Icon className={cn('size-4', isSelected ? 'text-indigo-600' : 'text-slate-400')} />
                        <span>{ch.label}</span>
                      </button>
                    );
                  })}
                </div>
                {error && <p className="mt-1.5 text-[11px] text-red-500">{String(error)}</p>}
              </div>
            );
          }}
        </form.Field>

        {/* Recipients */}
        <form.Field name="recipients">
          {(field) => {
            const selected = field.state.value;
            const error = field.state.meta.errors.find(Boolean);
            const rawAvailable = isTargeted ? mockTeamList : mockStaffList;
            const available = rawAvailable.filter(
              (r) =>
                !selected.some((s) => s.id === r.id) &&
                r.name.toLowerCase().includes(recipientSearch.toLowerCase())
            );

            return (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
                <div className="flex items-center justify-between mb-3">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <Users className="size-3.5 text-slate-400" />
                    Recipients
                    <span className="text-red-400">*</span>
                  </label>
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                    {recipientCountLabel}
                  </span>
                </div>

                {/* Search Input for Recipients */}
                <div className="relative mb-3">
                  <Search className="size-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={recipientSearch}
                    onChange={(e) => setRecipientSearch(e.target.value)}
                    placeholder={
                      isTargeted ? 'Search teams or departments...' : 'Search staff recipients...'
                    }
                    className="w-full bg-white border border-slate-200 rounded-xl py-2 pl-9 pr-8 text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
                  />
                  {recipientSearch && (
                    <button
                      type="button"
                      onClick={() => setRecipientSearch('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>

                {/* Selected Badges */}
                <div className="flex flex-wrap gap-2">
                  {selected.map((r, i) => (
                    <span
                      key={r.id}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-2 shadow-xs"
                    >
                      {r.type === 'team' ? (
                        <span
                          className={cn(
                            'flex size-7 items-center justify-center rounded-full',
                            avatarColorFor(r.id, i)
                          )}
                        >
                          <Users className="size-3.5" />
                        </span>
                      ) : (
                        <span
                          className={cn(
                            'flex size-7 items-center justify-center rounded-full text-[10px] font-bold',
                            avatarColorFor(r.id, i)
                          )}
                        >
                          {r.initials ?? r.name.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                      <span className="text-xs font-semibold text-slate-700">{r.name}</span>
                      <button
                        type="button"
                        onClick={() => handleToggleRecipient(r, selected)}
                        className="text-slate-400 hover:text-red-500 transition-colors"
                        aria-label={`Remove ${r.name}`}
                      >
                        <X className="size-3.5" />
                      </button>
                    </span>
                  ))}
                  {selected.length === 0 && (
                    <span className="text-xs text-slate-400 py-1.5">No recipients selected</span>
                  )}
                </div>

                {/* Available Badges */}
                {available.length > 0 ? (
                  <div className="mt-3 pt-3 border-t border-slate-200">
                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      {isTargeted ? 'Available teams & departments' : 'Available staff members'}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {available.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => handleToggleRecipient(r, selected)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-500 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
                        >
                          {r.type === 'team' ? (
                            <Users className="size-3.5 text-indigo-500" />
                          ) : (
                            <User className="size-3.5 text-slate-400" />
                          )}
                          {r.name}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  recipientSearch && (
                    <div className="mt-3 pt-3 border-t border-slate-200 text-center py-2 text-xs text-slate-400">
                      No recipients matching &quot;{recipientSearch}&quot;
                    </div>
                  )
                )}

                {error && <p className="mt-2 text-[11px] text-red-500">{String(error)}</p>}
              </div>
            );
          }}
        </form.Field>

        {/* Scheduling Time Options Drawer */}
        {isScheduling && (
          <div className="p-4 bg-indigo-50/70 border border-indigo-200/80 rounded-2xl space-y-3 animate-fade-in-up">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-indigo-900 text-xs font-bold">
                <Clock className="size-4 text-indigo-600" />
                <span>Configure Scheduled Dispatch Time</span>
              </div>
              <button
                type="button"
                onClick={() => setIsScheduling(false)}
                className="text-slate-400 hover:text-slate-700 text-xs font-semibold"
              >
                Cancel Schedule Mode
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Dispatch Date</label>
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Dispatch Time</label>
                <input
                  type="time"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>
            <p className="text-[11px] text-slate-500">
              Broadcasting will queue in <strong>Scheduled & Drafts</strong> and trigger automatically at the selected time.
            </p>
          </div>
        )}

        {/* Action Bar */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={isSavingDraft}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Save className="size-4" />
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            onClick={() => setIsScheduling(!isScheduling)}
            className={cn(
              'inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold transition-colors',
              isScheduling
                ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            )}
          >
            <Clock className="size-4 text-indigo-600" />
            <span>{isScheduling ? 'Scheduling Mode Active' : 'Schedule Dispatch'}</span>
          </button>

          {isScheduling ? (
            <button
              type="button"
              onClick={handleScheduleBroadcast}
              disabled={isSavingDraft}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-800 transition-colors"
            >
              {isSavingDraft ? <Loader2 className="size-4 animate-spin" /> : <Clock className="size-4" />}
              <span>Confirm & Schedule Dispatch</span>
            </button>
          ) : (
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-800 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isPending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
              <span>{isTargeted ? 'Send Target Message' : 'Send Mass Message'}</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
