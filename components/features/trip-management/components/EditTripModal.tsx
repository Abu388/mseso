'use client';

import { useEffect, useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { z } from 'zod';
import {
  X,
  Loader2,
  Pencil,
  MapPin,
  CalendarDays,
  Shield,
  FileText,
  Search,
  Users
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Trip } from '@/types/trip';
import { mockUsersList } from '@/services/mock/trip.mock';
import { useUpdateTrip } from '@/hooks/mutations/trip/useUpdateTrip';

const editTripSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  start_date: z.string().min(1, 'Start date is required'),
  end_date: z.string().min(1, 'End date is required'),
  start_label: z.string().min(2, 'Start location is required'),
  end_label: z.string().min(2, 'End location is required'),
  description: z.string(),
  risk_level: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  assignedUserIds: z.array(z.string()).min(1, 'Assign at least one user')
});

type EditTripFormValues = z.infer<typeof editTripSchema>;

interface EditTripModalProps {
  isOpen: boolean;
  onClose: () => void;
  trip: Trip | null;
}

export const EditTripModal = ({ isOpen, onClose, trip }: EditTripModalProps) => {
  const [userSearch, setUserSearch] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const updateTripMutation = useUpdateTrip();

  const getDefaultValues = (): EditTripFormValues => {
    if (!trip) {
      return {
        title: '',
        start_date: '',
        end_date: '',
        start_label: '',
        end_label: '',
        description: '',
        risk_level: 'LOW',
        assignedUserIds: []
      };
    }
    return {
      title: trip.title,
      start_date: trip.start_date,
      end_date: trip.end_date,
      start_label: trip.start_label,
      end_label: trip.end_label,
      description: trip.description || '',
      risk_level: trip.risk_level,
      assignedUserIds: (trip.worker_ids ?? []).map((id) => `u${id}`)
    };
  };

  const form = useForm({
    defaultValues: getDefaultValues(),
    validators: {
      onChange: editTripSchema
    },
    onSubmit: async ({ value }) => {
      if (!trip) return;
      setIsSubmitting(true);
      try {
        await updateTripMutation.mutateAsync({
          id: trip.id,
          data: {
            title: value.title,
            start_date: value.start_date,
            end_date: value.end_date,
            start_label: value.start_label,
            end_label: value.end_label,
            description: value.description || null,
            risk_level: value.risk_level,
            worker_ids: value.assignedUserIds.map((id, index) => parseInt(id.replace(/\D/g, '')) || index + 1)
          }
        });
        onClose();
      } catch (err) {
        console.error('Failed to update trip:', err);
      } finally {
        setIsSubmitting(false);
      }
    }
  });

  useEffect(() => {
    if (trip && isOpen) {
      form.setFieldValue('title', trip.title);
      form.setFieldValue('start_date', trip.start_date);
      form.setFieldValue('end_date', trip.end_date);
      form.setFieldValue('start_label', trip.start_label);
      form.setFieldValue('end_label', trip.end_label);
      form.setFieldValue('description', trip.description || '');
      form.setFieldValue('risk_level', trip.risk_level);
      form.setFieldValue('assignedUserIds', (trip.worker_ids ?? []).map((id) => `u${id}`));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trip, isOpen]);

  if (!isOpen || !trip) return null;

  const filteredUsers = mockUsersList.filter(
    (u) =>
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 pt-16 sm:pt-4">
      <div
        className="bg-white rounded-2xl w-full max-w-lg max-h-[85vh] shadow-2xl border border-gray-100 overflow-hidden flex flex-col"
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
                <h2 className="text-xl font-bold text-slate-900">Edit Trip</h2>
                <p className="text-sm text-gray-500 mt-0.5">Editing #{trip.id}</p>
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
          className="p-6 space-y-4 text-sm font-medium text-slate-700 overflow-y-auto flex-1 min-h-0"
        >
          {/* Title */}
          <form.Field name="title">
            {(field) => (
              <div>
                <label className="flex items-center gap-1.5 mb-1.5 text-slate-800 font-semibold text-xs">
                  <FileText className="size-3.5 text-indigo-500" />
                  Trip Title *
                </label>
                <input
                  type="text"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className={cn(
                    'w-full bg-gray-50/80 border border-gray-200 rounded-xl py-2.5 px-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm transition-all',
                    field.state.meta.errors.length > 0 && 'border-red-400 focus:ring-red-500/20 focus:border-red-500'
                  )}
                />
              </div>
            )}
          </form.Field>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-3">
            <form.Field name="start_date">
              {(field) => (
                <div>
                  <label className="flex items-center gap-1.5 mb-1.5 text-slate-800 font-semibold text-xs">
                    <CalendarDays className="size-3.5 text-blue-500" />
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className="w-full bg-gray-50/80 border border-gray-200 rounded-xl py-2.5 px-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm transition-all scheme-light"
                  />
                </div>
              )}
            </form.Field>
            <form.Field name="end_date">
              {(field) => (
                <div>
                  <label className="flex items-center gap-1.5 mb-1.5 text-slate-800 font-semibold text-xs">
                    <CalendarDays className="size-3.5 text-indigo-500" />
                    End Date
                  </label>
                  <input
                    type="date"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className="w-full bg-gray-50/80 border border-gray-200 rounded-xl py-2.5 px-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm transition-all scheme-light"
                  />
                </div>
              )}
            </form.Field>
          </div>

          {/* Route */}
          <div className="grid grid-cols-2 gap-3">
            <form.Field name="start_label">
              {(field) => (
                <div>
                  <label className="flex items-center gap-1.5 mb-1.5 text-slate-800 font-semibold text-xs">
                    <MapPin className="size-3.5 text-emerald-500" />
                    Start Location
                  </label>
                  <input
                    type="text"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className="w-full bg-gray-50/80 border border-gray-200 rounded-xl py-2.5 px-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm transition-all"
                  />
                </div>
              )}
            </form.Field>
            <form.Field name="end_label">
              {(field) => (
                <div>
                  <label className="flex items-center gap-1.5 mb-1.5 text-slate-800 font-semibold text-xs">
                    <MapPin className="size-3.5 text-red-500" />
                    End Location
                  </label>
                  <input
                    type="text"
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    className="w-full bg-gray-50/80 border border-gray-200 rounded-xl py-2.5 px-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm transition-all"
                  />
                </div>
              )}
            </form.Field>
          </div>

          {/* Classification */}
          <div>
            <form.Field name="risk_level">
              {(field) => (
                <div>
                  <label className="flex items-center gap-1.5 mb-1.5 text-slate-800 font-semibold text-xs">
                    <Shield className="size-3.5 text-amber-500" />
                    Risk Level
                  </label>
                  <select
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value as EditTripFormValues['risk_level'])}
                    className="w-full bg-gray-50/80 border border-gray-200 rounded-xl py-2.5 px-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm transition-all cursor-pointer"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>
              )}
            </form.Field>
          </div>

          {/* Description */}
          <form.Field name="description">
            {(field) => (
              <div>
                <label className="flex items-center gap-1.5 mb-1.5 text-slate-800 font-semibold text-xs">
                  <FileText className="size-3.5 text-indigo-500" />
                  Description
                </label>
                <textarea
                  rows={2}
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  className="w-full bg-gray-50/80 border border-gray-200 rounded-xl p-3 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm transition-all resize-none"
                />
              </div>
            )}
          </form.Field>

          {/* Assign Users */}
          <form.Field name="assignedUserIds">
            {(field) => (
              <div>
                <label className="flex items-center gap-1.5 mb-1.5 text-slate-800 font-semibold text-xs">
                  <Users className="size-3.5 text-violet-500" />
                  Assign Users
                </label>
                <div className="border border-gray-200 rounded-xl p-3 space-y-2 bg-gray-50/40">
                  <div className="relative">
                    <input
                      type="text"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Search users..."
                      className="w-full bg-white border border-gray-200 rounded-xl py-2 pl-3 pr-9 text-xs text-slate-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                    <Search className="size-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                  <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
                    {filteredUsers.map((user) => {
                      const isChecked = field.state.value.includes(user.id);
                      return (
                        <div
                          key={user.id}
                          onClick={() => {
                            const updated = isChecked
                              ? field.state.value.filter((id) => id !== user.id)
                              : [...field.state.value, user.id];
                            field.handleChange(updated);
                          }}
                          className={cn(
                            'flex items-center gap-2.5 p-2 rounded-lg cursor-pointer border transition-all',
                            isChecked
                              ? 'bg-blue-50/80 border-blue-200'
                              : 'bg-white border-transparent hover:bg-slate-50'
                          )}
                        >
                          <div
                            className={cn(
                              'size-5 rounded-md border-2 flex items-center justify-center transition-all shrink-0',
                              isChecked ? 'bg-blue-600 border-blue-600' : 'border-gray-300 bg-white'
                            )}
                          >
                            {isChecked && (
                              <svg className="size-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </div>
                          <div className="size-7 rounded-full bg-gray-100 text-slate-700 text-[10px] font-bold flex items-center justify-center shrink-0">
                            {user.initials}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-800 text-xs truncate">{user.name}</p>
                            <p className="text-[10px] text-gray-400 truncate">{user.email}</p>
                          </div>
                          <span className="text-[10px] bg-gray-100 text-slate-600 px-2 py-0.5 rounded-full font-medium shrink-0">
                            {user.role}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </form.Field>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-linear-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold rounded-xl shadow-md shadow-amber-500/20 hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="size-4 animate-spin" />}
              Save Changes
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-white border border-gray-200 text-slate-700 hover:bg-gray-50 font-semibold rounded-xl shadow-sm transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
