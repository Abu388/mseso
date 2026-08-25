import { createPortal } from 'react-dom';
import { useEffect, useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { X, Loader2, Pencil, CalendarDays, AlertTriangle, Tag, FileText, Paperclip } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Incident } from '@/types/incident';
import { LocationAutocomplete } from './LocationAutocomplete';
import {
  useUpdateIncident,
  createIncidentSchema,
  type CreateIncidentFormValues
} from '@/hooks/mutations/useUpdateIncident';

interface EditIncidentModalProps {
  isOpen: boolean;
  onClose: () => void;
  incident: Incident | null;
}

export const EditIncidentModal = ({ isOpen, onClose, incident }: EditIncidentModalProps) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const updateMutation = useUpdateIncident(() => {
    onClose();
  });

  const getDefaultValues = (): CreateIncidentFormValues => {
    if (!incident) {
      return {
        date: '',
        time: '12:00',
        location: '',
        severity: 'Minor',
        type: 'Other',
        description: '',
        attachments: undefined
      };
    }
    return {
      date: incident.date,
      time: incident.time,
      location: incident.location,
      severity: incident.severity as CreateIncidentFormValues['severity'],
      type: incident.type as CreateIncidentFormValues['type'],
      description: incident.description,
      attachments: undefined
    };
  };

  const form = useForm({
    defaultValues: getDefaultValues(),
    validators: {
      onChange: createIncidentSchema
    },
    onSubmit: async ({ value }) => {
      if (!incident) return;
      await updateMutation.mutateAsync({ id: incident.id, ...value, status: incident.status, assignedTo: incident.assignedTo, lastUpdate: new Date().toLocaleString() });
    }
  });

  useEffect(() => {
    if (incident && isOpen) {
      form.setFieldValue('date', incident.date);
      form.setFieldValue('time', incident.time);
      form.setFieldValue('location', incident.location);
      form.setFieldValue('severity', incident.severity as CreateIncidentFormValues['severity']);
      form.setFieldValue('type', incident.type as CreateIncidentFormValues['type']);
      form.setFieldValue('description', incident.description);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incident, isOpen]);

  if (!isOpen || !incident || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto">
      <div
        className="bg-white rounded-2xl w-full max-w-lg max-h-[min(640px,calc(100vh-5rem))] my-auto shadow-2xl border border-slate-100 overflow-hidden flex flex-col"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="relative px-6 pt-6 pb-4">
          <div className="absolute inset-0 bg-linear-to-br from-amber-50 via-white to-orange-50/30" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center size-10 rounded-xl bg-amber-500 shadow-lg shadow-amber-500/25">
                <Pencil className="size-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Edit Incident</h2>
                <p className="text-sm text-gray-500 mt-0.5">Update incident #{incident.id}</p>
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

        {/* Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
          className="p-6 space-y-5 text-sm font-medium text-slate-700 overflow-y-auto flex-1 min-h-0"
        >
          {/* Date & Time */}
          <div>
            <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 mb-2">
              <CalendarDays className="size-4 text-blue-500" />
              Date & Time
            </label>
            <div className="grid grid-cols-2 gap-3">
              <form.Field name="date">
                {(field) => (
                  <div>
                    <input
                      type="date"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      className={cn(
                        'w-full bg-gray-50/80 border border-gray-200 rounded-xl py-2.5 px-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm transition-all',
                        field.state.meta.errors.length > 0 && 'border-red-400 focus:ring-red-500/20 focus:border-red-500'
                      )}
                    />
                  </div>
                )}
              </form.Field>
              <form.Field name="time">
                {(field) => (
                  <div>
                    <input
                      type="time"
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      className={cn(
                        'w-full bg-gray-50/80 border border-gray-200 rounded-xl py-2.5 px-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm transition-all scheme-light',
                        field.state.meta.errors.length > 0 && 'border-red-400 focus:ring-red-500/20 focus:border-red-500'
                      )}
                    />
                  </div>
                )}
              </form.Field>
            </div>
          </div>

          {/* Location */}
          <form.Field name="location">
            {(field) => (
              <LocationAutocomplete
                value={field.state.value}
                onChange={field.handleChange}
                error={field.state.meta.errors.length > 0 ? String(field.state.meta.errors[0]) : undefined}
              />
            )}
          </form.Field>

          {/* Severity & Type */}
          <div className="grid grid-cols-2 gap-3">
            <form.Field name="severity">
              {(field) => (
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 mb-2">
                    <AlertTriangle className="size-4 text-amber-500" />
                    Severity
                  </label>
                  <select
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value as CreateIncidentFormValues['severity'])}
                    className="w-full bg-gray-50/80 border border-gray-200 rounded-xl py-2.5 px-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm transition-all cursor-pointer"
                  >
                    <option value="Critical">🔴 Critical</option>
                    <option value="Major">🟠 Major</option>
                    <option value="Minor">🔵 Minor</option>
                    <option value="Low">⚪ Low</option>
                  </select>
                </div>
              )}
            </form.Field>

            <form.Field name="type">
              {(field) => (
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 mb-2">
                    <Tag className="size-4 text-purple-500" />
                    Type
                  </label>
                  <select
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value as CreateIncidentFormValues['type'])}
                    className="w-full bg-gray-50/80 border border-gray-200 rounded-xl py-2.5 px-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm transition-all cursor-pointer"
                  >
                    <option value="Technical">🔧 Technical</option>
                    <option value="Environmental">🌿 Environmental</option>
                    <option value="Security">🔒 Security</option>
                    <option value="Safety">⚠️ Safety</option>
                    <option value="Other">📌 Other</option>
                  </select>
                </div>
              )}
            </form.Field>
          </div>

          {/* Description */}
          <form.Field name="description">
            {(field) => (
              <div>
                <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 mb-2">
                  <FileText className="size-4 text-indigo-500" />
                  Description
                </label>
                <textarea
                  rows={4}
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="Describe the incident in detail..."
                  className={cn(
                    'w-full bg-gray-50/80 border border-gray-200 rounded-xl p-3 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm resize-none transition-all',
                    field.state.meta.errors.length > 0 && 'border-red-400 focus:ring-red-500/20 focus:border-red-500'
                  )}
                />
                {field.state.meta.errors.length > 0 && (
                  <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1">
                    <span className="size-1 rounded-full bg-red-500" />
                    {String(field.state.meta.errors[0])}
                  </p>
                )}
              </div>
            )}
          </form.Field>

          {/* Attachments */}
          <form.Field name="attachments">
            {(field) => (
              <div>
                <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 mb-2">
                  <Paperclip className="size-4 text-gray-500" />
                  Attachments
                </label>
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-4 bg-gray-50/50 hover:border-amber-300 hover:bg-amber-50/30 transition-colors text-center">
                  <input
                    type="file"
                    multiple
                    onChange={(e) => field.handleChange(e.target.files)}
                    className="hidden"
                    id="edit-file-upload"
                  />
                  <label htmlFor="edit-file-upload" className="cursor-pointer">
                    <Paperclip className="size-6 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600 font-medium">
                      Click to upload files
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      PDF, Images, Documents
                    </p>
                  </label>
                </div>
              </div>
            )}
          </form.Field>

          {/* Submit */}
          <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting] as const}>
            {([canSubmit, isSubmitting]) => (
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={!canSubmit || isSubmitting || updateMutation.isPending}
                  className="w-full py-3.5 bg-linear-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 disabled:opacity-50 text-white font-semibold rounded-xl shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 transition-all flex items-center justify-center gap-2 text-sm"
                >
                  {(isSubmitting || updateMutation.isPending) && (
                    <Loader2 className="size-4 animate-spin" />
                  )}
                  Save Changes
                </button>
              </div>
            )}
          </form.Subscribe>
        </form>
      </div>
    </div>,
    document.body
  );
};
