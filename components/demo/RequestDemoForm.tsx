'use client';

import React from 'react';
import { useForm } from '@tanstack/react-form';
import { requestDemoSchema, RequestDemoSchemaType } from '@/schemas/demo.schema';
import { useMutation } from '@tanstack/react-query';
import { ArrowRight, ChevronDown, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function RequestDemoForm() {
  const { mutateAsync: submitDemo, isPending } = useMutation({
    mutationFn: async (payload: RequestDemoSchemaType) => {
      await new Promise((resolve) => setTimeout(resolve, 600));
      return { success: true, payload };
    }
  });

  const defaultValues: RequestDemoSchemaType = {
    firstName: '',
    lastName: '',
    workEmail: '',
    organization: '',
    staffCount: '1–50',
    message: ''
  };

  const form = useForm({
    defaultValues,
    validators: {
      onChange: requestDemoSchema
    },
    onSubmit: async ({ value }) => {
      try {
        await submitDemo(value);
        toast.success('Thank you! Our operations specialist will contact you within one business day.');
      } catch (err) {
        console.error('Submission failed', err);
        toast.error('Submission failed. Please try again.');
      }
    }
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-wider text-[#0C1C44] uppercase">
          REQUEST A DEMO
        </p>
        <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#091123] mt-1">
          Tell us about your operation.
        </h2>
        <p className="text-sm text-[#596475] mt-2">
          We&apos;ll respond within one business day with a tailored walkthrough.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
        className="space-y-4"
      >
        {/* Name Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <form.Field
            name="firstName"
            children={(field) => (
              <div>
                <label className="block text-xs font-medium text-[#091123] mb-1.5">First name</label>
                <input
                  type="text"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  placeholder="Sara"
                  className="w-full bg-white border border-[#E0E5EB] rounded-xl py-2.5 px-3.5 text-xs text-[#091123] placeholder-[#091123]/50 focus:outline-none focus:ring-2 focus:ring-[#0C1C45]/20 focus:border-[#0C1C45] transition-colors"
                />
                {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                  <p className="text-[11px] text-red-500 mt-1">
                    {field.state.meta.errors.join(', ')}
                  </p>
                )}
              </div>
            )}
          />

          <form.Field
            name="lastName"
            children={(field) => (
              <div>
                <label className="block text-xs font-medium text-[#091123] mb-1.5">Last name</label>
                <input
                  type="text"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  placeholder="Ahmed"
                  className="w-full bg-white border border-[#E0E5EB] rounded-xl py-2.5 px-3.5 text-xs text-[#091123] placeholder-[#091123]/50 focus:outline-none focus:ring-2 focus:ring-[#0C1C45]/20 focus:border-[#0C1C45] transition-colors"
                />
                {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                  <p className="text-[11px] text-red-500 mt-1">
                    {field.state.meta.errors.join(', ')}
                  </p>
                )}
              </div>
            )}
          />
        </div>

        {/* Email & Organization Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <form.Field
            name="workEmail"
            children={(field) => (
              <div>
                <label className="block text-xs font-medium text-[#091123] mb-1.5">Work email</label>
                <input
                  type="email"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  placeholder="sara@org.org"
                  className="w-full bg-white border border-[#E0E5EB] rounded-xl py-2.5 px-3.5 text-xs text-[#091123] placeholder-[#091123]/50 focus:outline-none focus:ring-2 focus:ring-[#0C1C45]/20 focus:border-[#0C1C45] transition-colors"
                />
                {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                  <p className="text-[11px] text-red-500 mt-1">
                    {field.state.meta.errors.join(', ')}
                  </p>
                )}
              </div>
            )}
          />

          <form.Field
            name="organization"
            children={(field) => (
              <div>
                <label className="block text-xs font-medium text-[#091123] mb-1.5">Organization</label>
                <input
                  type="text"
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  placeholder="Relief Agency"
                  className="w-full bg-white border border-[#E0E5EB] rounded-xl py-2.5 px-3.5 text-xs text-[#091123] placeholder-[#091123]/50 focus:outline-none focus:ring-2 focus:ring-[#0C1C45]/20 focus:border-[#0C1C45] transition-colors"
                />
                {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                  <p className="text-[11px] text-red-500 mt-1">
                    {field.state.meta.errors.join(', ')}
                  </p>
                )}
              </div>
            )}
          />
        </div>

        {/* Staff Count */}
        <form.Field
          name="staffCount"
          children={(field) => (
            <div>
              <label className="block text-xs font-medium text-[#091123] mb-1.5">
                How many field staff do you manage?
              </label>
              <div className="relative">
                <select
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value as any)}
                  onBlur={field.handleBlur}
                  className="w-full bg-white border border-[#E0E5EB] rounded-xl py-2.5 px-3.5 text-xs text-[#091123] appearance-none focus:outline-none focus:ring-2 focus:ring-[#0C1C45]/20 focus:border-[#0C1C45] cursor-pointer transition-colors"
                >
                  <option value="1–50">1–50</option>
                  <option value="51–200">51–200</option>
                  <option value="201–1,000">201–1,000</option>
                  <option value="1,000+">1,000+</option>
                </select>
                <ChevronDown className="size-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"/>
              </div>
              {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                <p className="text-[11px] text-red-500 mt-1">
                  {field.state.meta.errors.join(', ')}
                </p>
              )}
            </div>
          )}
        />

        {/* Discussion Topic */}
        <form.Field
          name="message"
          children={(field) => (
            <div>
              <label className="block text-xs font-medium text-[#091123] mb-1.5">
                What would you like to discuss?
              </label>
              <textarea
                rows={4}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                placeholder="We operate across 3 countries and need faster alert delivery..."
                className="w-full bg-white border border-[#E0E5EB] rounded-xl p-3.5 text-xs text-[#091123] placeholder-[#091123]/50 focus:outline-none focus:ring-2 focus:ring-[#0C1C45]/20 focus:border-[#0C1C45] resize-none transition-colors"
              />
              {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                <p className="text-[11px] text-red-500 mt-1">
                  {field.state.meta.errors.join(', ')}
                </p>
              )}
            </div>
          )}
        />

        {/* Action Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 bg-[#0C1C45] hover:bg-[#162a5c] text-white text-xs font-semibold px-7 py-3 rounded-full transition-all shadow-sm disabled:opacity-50 cursor-pointer active:scale-98"
          >
            {isPending ? (
              <Loader2 className="size-3.5 animate-spin"/>
            ) : (
              <>
                <span>Request demo</span>
                <ArrowRight className="size-3.5"/>
              </>
            )}
          </button>
        </div>

        <p className="text-[11px] text-[#596475] pt-1">
          By submitting, you agree to be contacted about Mseso. We never share your details.
        </p>
      </form>
    </div>
  );
}
