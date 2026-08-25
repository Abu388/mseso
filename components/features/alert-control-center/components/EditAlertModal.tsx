'use client';

import { useState } from 'react';
import {
  X, Loader2, Pencil, Bell, Smartphone, MessageSquare, MapPin,
  ListChecks, Mail, CheckCircle2, AlertTriangle, Trash2, Plus,
} from 'lucide-react';
import type { AlertLogItem, AlertPriority, AlertStatus, AlertPollingQuestion, AlertPollingOption } from '@/types/alerts-log';
import type { DeliveryChannel } from '@/types/alert';
import { useUpdateAlert } from '@/hooks/mutations/useUpdateAlert';
import { cn } from '@/lib/utils';

interface EditAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  alert: AlertLogItem | null;
}

const DELIVERY_CHANNELS: { value: DeliveryChannel; label: string; icon: typeof Bell }[] = [
  { value: 'Push', label: 'Push', icon: Bell },
  { value: 'SMS', label: 'SMS', icon: Smartphone },
  { value: 'Email', label: 'Email', icon: Mail },
];

const STAFF_OPTIONS = [
  { id: 'staff-all', name: 'All Staff' },
  { id: 'staff-field', name: 'All Field Staff' },
  { id: 'staff-security', name: 'Security Operations Team' },
  { id: 'staff-hr', name: 'HR & Admin Team' },
];

const STATUS_OPTIONS: AlertStatus[] = ['Active', 'Delivered', 'Revoked', 'Failed', 'Closed'];
const PRIORITY_OPTIONS: AlertPriority[] = ['Critical', 'Major', 'Minor', 'Average'];

let qCounter = 100;
const nextQId = () => `q-${++qCounter}`;
const nextOptValue = (label: string) =>
  label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || `opt-${Date.now()}`;

export const EditAlertModal = ({ isOpen, onClose, alert: alertItem }: EditAlertModalProps) => {
  const updateMutation = useUpdateAlert(() => onClose());
  const [channels, setChannels] = useState<DeliveryChannel[]>(alertItem?.deliveryChannels || []);
  const [selectedStaffIds, setSelectedStaffIds] = useState<string[]>(alertItem?.targetStaffIds || []);
  const [questions, setQuestions] = useState<AlertPollingQuestion[]>(alertItem?.pollingQuestions || []);

  if (!isOpen || !alertItem) return null;

  /* ── Delivery Channels ── */
  const toggleChannel = (ch: DeliveryChannel) => {
    setChannels((prev) => (prev.includes(ch) ? prev.filter((c) => c !== ch) : [...prev, ch]));
  };

  /* ── Recipients ── */
  const toggleStaff = (id: string) => {
    setSelectedStaffIds((prev) => {
      if (prev.includes(id)) return prev.filter((s) => s !== id);
      if (id === 'staff-all') return ['staff-all'];
      return [...prev.filter((s) => s !== 'staff-all'), id];
    });
  };

  /* ── Polling Questions ── */
  const addQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      { id: nextQId(), questionText: '', options: [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }] },
    ]);
  };

  const removeQuestion = (qIdx: number) => {
    setQuestions((prev) => prev.filter((_, i) => i !== qIdx));
  };

  const updateQuestionText = (qIdx: number, text: string) => {
    setQuestions((prev) => prev.map((q, i) => (i === qIdx ? { ...q, questionText: text } : q)));
  };

  const addOption = (qIdx: number) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIdx
          ? { ...q, options: [...q.options, { value: `opt-${Date.now()}`, label: '' }] }
          : q
      )
    );
  };

  const removeOption = (qIdx: number, oIdx: number) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIdx ? { ...q, options: q.options.filter((_, j) => j !== oIdx) } : q
      )
    );
  };

  const updateOptionLabel = (qIdx: number, oIdx: number, label: string) => {
    setQuestions((prev) =>
      prev.map((q, i) =>
        i === qIdx
          ? {
              ...q,
              options: q.options.map((opt, j) =>
                j === oIdx ? { value: nextOptValue(label), label } : opt
              ),
            }
          : q
      )
    );
  };

  /* ── Submit ── */
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await updateMutation.mutateAsync({
      ...alertItem,
      targetStaffIds: selectedStaffIds,
      staffName: STAFF_OPTIONS.find((s) => selectedStaffIds.includes(s.id))?.name || alertItem.staffName,
      popupTitle: String(fd.get('popupTitle')),
      popupDescription: String(fd.get('popupDescription')),
      status: String(fd.get('status')) as AlertStatus,
      priority: String(fd.get('priority')) as AlertPriority,
      deliveryChannels: channels,
      pollingQuestions: questions,
      details: {
        ...alertItem.details,
        incidentTitle: String(fd.get('incidentTitle')),
        incidentBody: String(fd.get('incidentBody')),
        timestamp: String(fd.get('timestamp')),
        recommendationTitle: String(fd.get('recommendationTitle')),
        recommendationBody: String(fd.get('recommendationBody')),
        summaryTitle: String(fd.get('summaryTitle')),
        summaryBody: String(fd.get('summaryBody')),
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 pt-16 sm:pt-4">
      <div
        className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] shadow-2xl border border-gray-100 overflow-hidden flex flex-col"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="relative px-6 pt-6 pb-4 shrink-0">
          <div className="absolute inset-0 bg-linear-to-br from-amber-50 via-white to-orange-50/30" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center size-10 rounded-xl bg-amber-500 shadow-lg shadow-amber-500/25">
                <Pencil className="size-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Edit Alert</h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  {alertItem.id} &middot; {alertItem.mode} mode
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-white/80 transition-colors"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>

        <div className="h-px bg-linear-to-r from-transparent via-gray-200 to-transparent mx-6 shrink-0" />

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-5 text-sm font-medium text-slate-700 overflow-y-auto flex-1 min-h-0"
        >
          {/* ── Configuration ── */}
          <Section icon={<Bell className="size-3.5 text-red-500" />} title="Configuration" />

          <div className="col-span-2">
            <Label>Popup Title</Label>
            <input name="popupTitle" type="text" defaultValue={alertItem.popupTitle} className={inputCls} />
          </div>
          <div className="col-span-2">
            <Label>Popup Description</Label>
            <textarea name="popupDescription" rows={2} defaultValue={alertItem.popupDescription} className={cn(inputCls, 'resize-none')} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Status</Label>
              <select name="status" defaultValue={alertItem.status} className={cn(inputCls, 'cursor-pointer')}>
                {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <Label>Priority</Label>
              <select name="priority" defaultValue={alertItem.priority} className={cn(inputCls, 'cursor-pointer')}>
                {PRIORITY_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>

          <div>
            <Label>Mode</Label>
            <div className="flex items-center gap-2 mt-1">
              <span className={cn(
                'px-3 py-1 rounded-full text-xs font-bold',
                alertItem.mode === 'Polling'
                  ? 'bg-red-100 text-red-700 ring-1 ring-red-200'
                  : 'bg-sky-100 text-sky-700 ring-1 ring-sky-200'
              )}>
                {alertItem.mode}
              </span>
              <span className="text-[11px] text-slate-400">Mode cannot be changed after creation</span>
            </div>
          </div>

          <div>
            <Label>Delivery Channels</Label>
            <div className="flex gap-2 mt-1.5">
              {DELIVERY_CHANNELS.map(({ value, label, icon: Icon }) => {
                const active = channels.includes(value);
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => toggleChannel(value)}
                    className={cn(
                      'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all',
                      active
                        ? 'bg-red-500 text-white border-red-500 shadow-sm'
                        : 'bg-white text-slate-500 border-gray-200 hover:border-gray-300'
                    )}
                  >
                    <Icon className="size-3" />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-px bg-linear-to-r from-transparent via-gray-200 to-transparent" />

          {/* ── Recipients ── */}
          <div className="flex items-center gap-2">
            <MapPin className="size-3.5 text-emerald-500" />
            <span className="text-xs font-bold text-slate-700">Recipients</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {STAFF_OPTIONS.map(({ id, name }) => {
              const active = selectedStaffIds.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => toggleStaff(id)}
                  className={cn(
                    'px-3 py-1.5 rounded-full text-xs font-semibold border transition-all',
                    active
                      ? 'bg-emerald-500 text-white border-emerald-500 shadow-sm'
                      : 'bg-white text-slate-500 border-gray-200 hover:border-gray-300'
                  )}
                >
                  {name}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-slate-400 -mt-2">
            {selectedStaffIds.length === 0
              ? 'Select at least one recipient'
              : `${selectedStaffIds.length} recipient group${selectedStaffIds.length > 1 ? 's' : ''} selected`}
          </p>

          <div className="h-px bg-linear-to-r from-transparent via-gray-200 to-transparent" />

          {/* ── Mobile Display ── */}
          <Section icon={<Smartphone className="size-3.5 text-sky-500" />} title="Mobile Display" />

          <div className="space-y-3">
            <div className="flex items-center gap-1.5 mb-1">
              <AlertTriangle className="size-3 text-red-500" />
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Incident</span>
            </div>
            <div>
              <Label>Incident Title</Label>
              <input name="incidentTitle" type="text" defaultValue={alertItem.details.incidentTitle} className={inputCls} />
            </div>
            <div>
              <Label>Incident Body</Label>
              <textarea name="incidentBody" rows={3} defaultValue={alertItem.details.incidentBody} className={cn(inputCls, 'resize-none')} />
            </div>
          </div>

          <div>
            <Label>Timestamp / Metadata</Label>
            <input name="timestamp" type="text" defaultValue={alertItem.details.timestamp} className={inputCls} />
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-1.5 mb-1">
              <CheckCircle2 className="size-3 text-emerald-500" />
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Recommendation</span>
            </div>
            <div>
              <Label>Recommendation Title</Label>
              <input name="recommendationTitle" type="text" defaultValue={alertItem.details.recommendationTitle} className={inputCls} />
            </div>
            <div>
              <Label>Recommendation Body</Label>
              <textarea name="recommendationBody" rows={2} defaultValue={alertItem.details.recommendationBody} className={cn(inputCls, 'resize-none')} />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-1.5 mb-1">
              <MessageSquare className="size-3 text-sky-500" />
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Summary</span>
            </div>
            <div>
              <Label>Summary Title</Label>
              <input name="summaryTitle" type="text" defaultValue={alertItem.details.summaryTitle} className={inputCls} />
            </div>
            <div>
              <Label>Summary Body</Label>
              <textarea name="summaryBody" rows={2} defaultValue={alertItem.details.summaryBody} className={cn(inputCls, 'resize-none')} />
            </div>
          </div>

          {/* ── Polling Questions (editable) ── */}
          {alertItem.mode === 'Polling' && (
            <>
              <div className="h-px bg-linear-to-r from-transparent via-gray-200 to-transparent" />

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ListChecks className="size-3.5 text-indigo-500" />
                  <span className="text-xs font-bold text-slate-700">Polling Questions</span>
                </div>
                <button
                  type="button"
                  onClick={addQuestion}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-semibold text-slate-600 transition-colors"
                >
                  <Plus className="size-3" />
                  Add Question
                </button>
              </div>

              {questions.length === 0 && (
                <p className="text-[11px] text-slate-400 italic py-2">No questions added yet.</p>
              )}

              <div className="space-y-4">
                {questions.map((q, qIdx) => {
                  const qResponses = (alertItem.responses || []).filter((r) => r.questionId === q.id);
                  return (
                    <div key={q.id} className="border border-indigo-100 rounded-xl bg-indigo-50/30 overflow-hidden">
                      {/* Question header */}
                      <div className="flex items-center gap-2 px-3 py-2.5 bg-indigo-50/50 border-b border-indigo-100/60">
                        <span className="flex items-center justify-center size-5 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold shrink-0">
                          {qIdx + 1}
                        </span>
                        <input
                          type="text"
                          value={q.questionText}
                          onChange={(e) => updateQuestionText(qIdx, e.target.value)}
                          placeholder="Enter question text..."
                          className="flex-1 bg-white/80 border border-indigo-200 rounded-lg py-1.5 px-2.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
                        />
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {qResponses.length} resp.
                        </span>
                        <button
                          type="button"
                          onClick={() => removeQuestion(qIdx)}
                          className="p-1 text-slate-400 hover:text-red-500 transition-colors shrink-0"
                          title="Remove question"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>

                      {/* Response options */}
                      <div className="p-3 space-y-2">
                        {q.options.map((opt, oIdx) => (
                          <div key={oIdx} className="flex items-center gap-2">
                            <span className="size-2 rounded-full bg-indigo-400 shrink-0" />
                            <input
                              type="text"
                              value={opt.label}
                              onChange={(e) => updateOptionLabel(qIdx, oIdx, e.target.value)}
                              placeholder="Option label..."
                              className="flex-1 bg-white/80 border border-gray-200 rounded-lg py-1.5 px-2.5 text-[11px] font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
                            />
                            <span className="text-[10px] font-mono text-slate-400 shrink-0 w-20 truncate" title={`value: ${opt.value}`}>
                              {opt.value}
                            </span>
                            {q.options.length > 2 && (
                              <button
                                type="button"
                                onClick={() => removeOption(qIdx, oIdx)}
                                className="p-0.5 text-slate-300 hover:text-red-500 transition-colors shrink-0"
                                title="Remove option"
                              >
                                <X className="size-3" />
                              </button>
                            )}
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => addOption(qIdx)}
                          className="flex items-center gap-1 text-[11px] font-semibold text-indigo-500 hover:text-indigo-700 transition-colors mt-1"
                        >
                          <Plus className="size-3" />
                          Add Option
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* ── Submit ── */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={updateMutation.isPending || selectedStaffIds.length === 0}
              className="w-full py-3.5 bg-linear-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 disabled:opacity-50 text-white font-semibold rounded-xl shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 transition-all flex items-center justify-center gap-2 text-sm"
            >
              {updateMutation.isPending && <Loader2 className="size-4 animate-spin" />}
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ── Shared Helpers ── */

const inputCls =
  'w-full bg-gray-50/80 border border-gray-200 rounded-xl py-2.5 px-3 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 shadow-sm transition-all';

function Label({ children }: { children: React.ReactNode }) {
  return <label className="text-xs font-semibold text-gray-600 mb-1.5 block">{children}</label>;
}

function Section({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <span className="text-xs font-bold text-slate-700">{title}</span>
    </div>
  );
}
