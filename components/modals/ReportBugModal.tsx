'use client';

import React from 'react';
import { useForm } from '@tanstack/react-form';
import { reportBugSchema, ReportBugSchemaType } from '@/schemas/bug-report.schema';
import { useMutation } from '@tanstack/react-query';
import { X, ChevronDown, Loader2 } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function ReportBugModal({ isOpen, onClose }: Props) {
  const { mutateAsync: submitBug, isPending } = useMutation({
    mutationFn: async (payload: ReportBugSchemaType) => {
      await new Promise((resolve) => setTimeout(resolve, 600));
      return { success: true };
    }
  });

  const defaultValues: ReportBugSchemaType = {
    summary: '',
    stepsToReproduce: '',
    severity: 'Medium',
    expectedBehavior: '',
    actualBehavior: '',
    attachmentFile: undefined
  };

  const form = useForm({
    defaultValues,
    validators: {
      onChange: reportBugSchema
    },
    onSubmit: async ({ value }) => {
      try {
        await submitBug(value);
        alert('Bug report submitted successfully! Our engineering team will review it.');
        form.reset();
        onClose();
      } catch (err) {
        console.error('Failed to submit bug report', err);
      }
    }
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <div 
        className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto space-y-6 relative animate-in fade-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-6 top-6 text-slate-400 hover:text-slate-700 p-1.5 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="size-5"/>
        </button>

        {/* Modal Title */}
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Report a Bug</h2>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
          className="space-y-4 text-xs"
        >
          {/* Issue Summary */}
          <form.Field
            name="summary"
            children={(field) => (
              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700">Issue Summary</label>
                <input
                  type="text"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="Brief description of the bug"
                  className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-colors"
                />
              </div>
            )}
          />

          {/* Steps to Reproduce */}
          <form.Field
            name="stepsToReproduce"
            children={(field) => (
              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700">Steps to Reproduce</label>
                <textarea
                  rows={3}
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="Describe the steps..."
                  className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 resize-none transition-colors"
                />
              </div>
            )}
          />

          {/* Severity */}
          <form.Field
            name="severity"
            children={(field) => (
              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700">Severity</label>
                <div className="relative">
                  <select
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value as any)}
                    className="w-full appearance-none bg-white border border-slate-200 rounded-xl py-2.5 pl-3.5 pr-8 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 cursor-pointer transition-colors"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                  <ChevronDown className="size-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"/>
                </div>
              </div>
            )}
          />

          {/* Expected Behavior */}
          <form.Field
            name="expectedBehavior"
            children={(field) => (
              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700">Expected Behavior</label>
                <textarea
                  rows={3}
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="What should have happened..."
                  className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 resize-none transition-colors"
                />
              </div>
            )}
          />

          {/* Actual Behavior */}
          <form.Field
            name="actualBehavior"
            children={(field) => (
              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700">Actual Behavior</label>
                <textarea
                  rows={3}
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="What actually happened..."
                  className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 resize-none transition-colors"
                />
              </div>
            )}
          />

          {/* Attachments (Optional) */}
          <div className="space-y-1.5">
            <label className="block font-semibold text-slate-700">Attachments (Optional)</label>
            <div className="flex items-center gap-2 border border-slate-200 rounded-xl p-1 bg-white">
              <label className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs py-1.5 px-3 rounded-lg cursor-pointer transition-colors">
                Choose File
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) form.setFieldValue('attachmentFile', file);
                  }}
                />
              </label>
              <span className="text-xs text-slate-400 truncate max-w-[200px]">
                {form.getFieldValue('attachmentFile')?.name || 'No file chosen'}
              </span>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3 bg-[#2D336B] hover:bg-[#232854] text-white font-bold rounded-xl transition-all shadow-xs flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isPending && <Loader2 className="size-3.5 animate-spin"/>}
              <span>Submit Bug Report</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
