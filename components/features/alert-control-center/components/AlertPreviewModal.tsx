'use client';

import {
  X,
  Eye,
  AlertTriangle,
  Shield,
  MessageSquare,
  Bell,
  Mail,
  CheckCircle2,
  MapPin,
  Clock,
  Send,
  Radio,
  Users,
} from 'lucide-react';
import type { CreateAlertFormValues, PriorityLevel, DeliveryChannel } from '@/types/alert';
import { cn } from '@/lib/utils';

interface AlertPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  formData: CreateAlertFormValues;
}

const PRIORITY_STYLES: Record<
  PriorityLevel,
  { bg: string; text: string; border: string; dot: string; label: string }
> = {
  Critical: {
    bg: 'bg-red-500',
    text: 'text-red-600',
    border: 'border-red-200',
    dot: 'bg-red-500',
    label: 'CRITICAL',
  },
  Major: {
    bg: 'bg-amber-500',
    text: 'text-amber-600',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
    label: 'MAJOR',
  },
  Minor: {
    bg: 'bg-sky-500',
    text: 'text-sky-600',
    border: 'border-sky-200',
    dot: 'bg-sky-500',
    label: 'MINOR',
  },
  Average: {
    bg: 'bg-slate-400',
    text: 'text-slate-600',
    border: 'border-slate-200',
    dot: 'bg-slate-400',
    label: 'AVERAGE',
  },
};

const CHANNEL_ICONS: Record<DeliveryChannel, typeof MessageSquare> = {
  SMS: MessageSquare,
  Push: Bell,
  Email: Mail,
};

const STAFF_LABELS: Record<string, string> = {
  'staff-all': 'All Staff',
  'all-field': 'All Field Staff',
  'dept-sec': 'Security Operations Team',
  'dept-hr': 'HR & Admin Team',
};

export const AlertPreviewModal = ({ isOpen, onClose, formData }: AlertPreviewModalProps) => {
  if (!isOpen) return null;

  const priority = PRIORITY_STYLES[formData.priority];
  const staffTarget = STAFF_LABELS[formData.targetStaffIds[0]] || 'No recipients selected';
  const hasMobileContent =
    formData.mobileDisplay.incidentTitle ||
    formData.mobileDisplay.incidentBody ||
    formData.mobileDisplay.recommendationTitle ||
    formData.mobileDisplay.recommendationBody ||
    formData.mobileDisplay.summaryTitle ||
    formData.mobileDisplay.summaryBody;

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 pt-16 sm:pt-4">
      <div
        className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] shadow-2xl border border-gray-100 overflow-hidden flex flex-col"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="relative px-6 pt-6 pb-4">
          <div className="absolute inset-0 bg-linear-to-br from-violet-50 via-white to-blue-50/30" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center size-10 rounded-xl bg-violet-600 shadow-lg shadow-violet-600/25">
                <Eye className="size-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Alert Preview</h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  How staff will see this alert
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

        <div className="h-px bg-linear-to-r from-transparent via-gray-200 to-transparent mx-6" />

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto flex-1 min-h-0 space-y-5">
          {/* Metadata Bar */}
          <div className="flex items-center gap-3 flex-wrap">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ring-1 ring-inset',
                formData.priority === 'Critical'
                  ? 'bg-red-50 text-red-700 ring-red-200'
                  : formData.priority === 'Major'
                    ? 'bg-amber-50 text-amber-700 ring-amber-200'
                    : formData.priority === 'Minor'
                      ? 'bg-sky-50 text-sky-700 ring-sky-200'
                      : 'bg-slate-50 text-slate-700 ring-slate-200'
              )}
            >
              <span className={cn('size-1.5 rounded-full', priority.dot)} />
              {priority.label}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-gray-100 text-slate-600">
              <Radio className="size-3" />
              {formData.mode} Mode
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-gray-100 text-slate-600">
              <Users className="size-3" />
              {staffTarget}
            </span>
            {formData.deliveryChannels.length > 0 && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-gray-100 text-slate-600">
                <Send className="size-3" />
                {formData.deliveryChannels.join(', ')}
              </span>
            )}
          </div>

          {/* Phone Preview Frame */}
          <div className="border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
            {/* Phone Status Bar */}
            <div className="bg-linear-to-br from-slate-800 to-slate-900 px-5 py-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[11px] font-semibold text-slate-400">9:41 AM</p>
                <div className="flex items-center gap-1">
                  <div className="size-1 rounded-full bg-slate-500" />
                  <div className="size-1 rounded-full bg-slate-500" />
                  <div className="size-1 rounded-full bg-slate-500" />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    'flex items-center justify-center size-10 rounded-xl',
                    priority.bg
                  )}
                >
                  <AlertTriangle className="size-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white truncate">
                    {formData.popupTitle || 'Untitled Alert'}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span
                      className={cn(
                        'text-[10px] font-bold px-1.5 py-0.5 rounded',
                        'bg-white/15 text-white'
                      )}
                    >
                      {priority.label}
                    </span>
                    <span className="text-[10px] text-slate-400">Just now</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Alert Body */}
            <div className="bg-white p-5 space-y-4">
              {/* Description */}
              {formData.popupDescription && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {formData.popupDescription}
                  </p>
                </div>
              )}

              {/* Delivery Channels */}
              {formData.deliveryChannels.length > 0 && (
                <div className="flex items-center gap-2">
                  {formData.deliveryChannels.map((ch) => {
                    const Icon = CHANNEL_ICONS[ch];
                    return (
                      <span
                        key={ch}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-600 text-[11px] font-semibold"
                      >
                        <Icon className="size-3" />
                        {ch}
                      </span>
                    );
                  })}
                </div>
              )}

              {/* Mobile Display Sections */}
              {hasMobileContent && (
                <div className="space-y-3 pt-2 border-t border-gray-100">
                  {/* Incident */}
                  {(formData.mobileDisplay.incidentTitle ||
                    formData.mobileDisplay.incidentBody) && (
                    <div className="space-y-1.5">
                      {formData.mobileDisplay.incidentTitle && (
                        <p className="text-sm font-bold text-slate-800">
                          {formData.mobileDisplay.incidentTitle}
                        </p>
                      )}
                      {formData.mobileDisplay.incidentBody && (
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {formData.mobileDisplay.incidentBody}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Timestamp */}
                  {formData.mobileDisplay.timestampMetadata && (
                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      <Clock className="size-3" />
                      {formData.mobileDisplay.timestampMetadata}
                    </div>
                  )}

                  {/* Recommendation */}
                  {(formData.mobileDisplay.recommendationTitle ||
                    formData.mobileDisplay.recommendationBody) && (
                    <div className="bg-emerald-50 rounded-xl p-3.5 space-y-1.5">
                      {formData.mobileDisplay.recommendationTitle && (
                        <p className="text-xs font-bold text-emerald-800">
                          {formData.mobileDisplay.recommendationTitle}
                        </p>
                      )}
                      {formData.mobileDisplay.recommendationBody && (
                        <p className="text-[11px] text-emerald-700 leading-relaxed">
                          {formData.mobileDisplay.recommendationBody}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Summary */}
                  {(formData.mobileDisplay.summaryTitle ||
                    formData.mobileDisplay.summaryBody) && (
                    <div className="bg-sky-50 rounded-xl p-3.5 space-y-1.5">
                      {formData.mobileDisplay.summaryTitle && (
                        <p className="text-xs font-bold text-sky-800">
                          {formData.mobileDisplay.summaryTitle}
                        </p>
                      )}
                      {formData.mobileDisplay.summaryBody && (
                        <p className="text-[11px] text-sky-700 leading-relaxed">
                          {formData.mobileDisplay.summaryBody}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* File Attachment */}
              {formData.attachmentFile && (
                <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                  <div className="flex items-center justify-center size-8 rounded-lg bg-gray-200">
                    <MapPin className="size-4 text-slate-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-semibold text-slate-700 truncate">
                      {formData.attachmentFile.name}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {(formData.attachmentFile.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
              )}

              {/* Safety Check */}
              <div className="pt-3 border-t border-gray-100 space-y-3">
                <div className="flex items-center gap-2">
                  <Shield className="size-4 text-violet-500" />
                  <p className="text-xs font-bold text-slate-700">Safety Check</p>
                </div>
                <p className="text-sm font-semibold text-slate-800">Are you safe?</p>
                <div className="space-y-2">
                  <button
                    type="button"
                    className="w-full flex items-center gap-3 bg-emerald-50 text-emerald-700 font-semibold text-xs px-4 py-3 rounded-xl border border-emerald-200"
                  >
                    <CheckCircle2 className="size-4" />
                    Yes, I am safe
                  </button>
                  <button
                    type="button"
                    className="w-full flex items-center gap-3 bg-red-50 text-red-700 font-semibold text-xs px-4 py-3 rounded-xl border border-red-200"
                  >
                    <AlertTriangle className="size-4" />
                    No, I need help
                  </button>
                  <button
                    type="button"
                    className="w-full flex items-center gap-3 bg-gray-50 text-slate-600 font-semibold text-xs px-4 py-3 rounded-xl border border-gray-200"
                  >
                    <MapPin className="size-4" />
                    Not in the area
                  </button>
                </div>
              </div>

              {/* Polling Questions */}
              {formData.mode === 'Polling' &&
                formData.pollingQuestions &&
                formData.pollingQuestions.length > 0 && (
                  <div className="pt-3 border-t border-gray-100 space-y-3">
                    <div className="flex items-center gap-2">
                      <Radio className="size-4 text-indigo-500" />
                      <p className="text-xs font-bold text-slate-700">Polling Questions</p>
                    </div>
                    {formData.pollingQuestions.map((q, idx) => (
                      <div
                        key={q.id}
                        className="bg-indigo-50/50 rounded-xl p-3.5 space-y-2.5"
                      >
                        <div className="flex items-center gap-2">
                          <span className="flex items-center justify-center size-5 rounded-full bg-indigo-100 text-indigo-700 text-[10px] font-bold">
                            {idx + 1}
                          </span>
                          <p className="text-xs font-semibold text-slate-700">
                            {q.questionText || `Question ${idx + 1}`}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {q.options.map((opt, oIdx) => {
                            const colors = [
                              'bg-emerald-50 text-emerald-700 border-emerald-200',
                              'bg-red-50 text-red-700 border-red-200',
                              'bg-amber-50 text-amber-700 border-amber-200',
                            ];
                            return (
                              <span
                                key={oIdx}
                                className={`${colors[oIdx % colors.length]} text-[10px] px-2.5 py-1 rounded-full font-semibold border`}
                              >
                                {opt}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
            </div>
          </div>

          {/* Empty State Warning */}
          {!formData.popupTitle && !formData.popupDescription && (
            <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4">
              <AlertTriangle className="size-4 text-amber-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-amber-800">Incomplete alert</p>
                <p className="text-[11px] text-amber-600 mt-0.5">
                  Some fields are empty. Fill in the popup title and description before sending.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="h-px bg-linear-to-r from-transparent via-gray-200 to-transparent mx-6" />
        <div className="px-6 py-4 flex items-center justify-between">
          <p className="text-[11px] text-slate-400">
            This is a preview — staff will receive the alert as shown above
          </p>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-slate-700 hover:bg-gray-50 shadow-sm transition-all"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
};
