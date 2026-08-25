'use client';

import React from 'react';
import { useForm } from '@tanstack/react-form';
import { contactUsSchema, ContactUsSchemaType } from '@/schemas/contact.schema';
import { useMutation } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function ContactUsForm() {
  const { mutateAsync: sendMessage, isPending } = useMutation({
    mutationFn: async (payload: ContactUsSchemaType) => {
      await new Promise((resolve) => setTimeout(resolve, 600));
      return { success: true, payload };
    }
  });

  const defaultValues: ContactUsSchemaType = {
    fullName: '',
    phoneNumber: '',
    email: '',
    companyName: '',
    message: ''
  };

  const form = useForm({
    defaultValues,
    validators: {
      onChange: contactUsSchema
    },
    onSubmit: async ({ value }) => {
      try {
        await sendMessage(value);
        toast.success('Thank you! Your message has been sent successfully.');
        form.reset();
      } catch (err) {
        console.error('Failed to send contact message', err);
        toast.error('Failed to send message. Please try again.');
      }
    }
  });

  return (
    <div className="bg-[#0C1C45] rounded-[28px] p-8 sm:p-10 text-white shadow-xl">
      <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white mb-6">
        Get in Touch
      </h2>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
        className="space-y-4 text-xs"
      >
        {/* Full Name */}
        <form.Field
          name="fullName"
          children={(field) => (
            <div className="space-y-1.5">
              <label className="block font-semibold text-white/90">Full Name</label>
              <input
                type="text"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                placeholder="Adina Marew"
                className="w-full bg-[#0C1C45] border-2 border-white/25 rounded-xl py-2.5 px-3.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-white transition-colors"
              />
              {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                <p className="text-[11px] text-red-300 font-medium">
                  {field.state.meta.errors.join(', ')}
                </p>
              )}
            </div>
          )}
        />

        {/* Phone Number */}
        <form.Field
          name="phoneNumber"
          children={(field) => (
            <div className="space-y-1.5">
              <label className="block font-semibold text-white/90">Phone Number</label>
              <input
                type="tel"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                placeholder="+251 999 999 9999"
                className="w-full bg-[#0C1C45] border-2 border-white/25 rounded-xl py-2.5 px-3.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-white transition-colors"
              />
              {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                <p className="text-[11px] text-red-300 font-medium">
                  {field.state.meta.errors.join(', ')}
                </p>
              )}
            </div>
          )}
        />

        {/* E-mail */}
        <form.Field
          name="email"
          children={(field) => (
            <div className="space-y-1.5">
              <label className="block font-semibold text-white/90">E-mail *</label>
              <input
                type="email"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                placeholder="contact@Someone.com"
                className="w-full bg-[#0C1C45] border-2 border-white/25 rounded-xl py-2.5 px-3.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-white transition-colors"
              />
              {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                <p className="text-[11px] text-red-300 font-medium">
                  {field.state.meta.errors.join(', ')}
                </p>
              )}
            </div>
          )}
        />

        {/* Company Name */}
        <form.Field
          name="companyName"
          children={(field) => (
            <div className="space-y-1.5">
              <label className="block font-semibold text-white/90">Company Name</label>
              <input
                type="text"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                placeholder="Merahut"
                className="w-full bg-[#0C1C45] border-2 border-white/25 rounded-xl py-2.5 px-3.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-white transition-colors"
              />
              {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                <p className="text-[11px] text-red-300 font-medium">
                  {field.state.meta.errors.join(', ')}
                </p>
              )}
            </div>
          )}
        />

        {/* Your Message */}
        <form.Field
          name="message"
          children={(field) => (
            <div className="space-y-1.5">
              <label className="block font-semibold text-white/90">Your Message</label>
              <textarea
                rows={5}
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                placeholder="Enter your message"
                className="w-full bg-[#0C1C45] border-2 border-white/25 rounded-2xl p-3.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-white resize-none transition-colors"
              />
              {field.state.meta.isTouched && field.state.meta.errors.length > 0 && (
                <p className="text-[11px] text-red-300 font-medium">
                  {field.state.meta.errors.join(', ')}
                </p>
              )}
            </div>
          )}
        />

        {/* Send Button */}
        <div className="flex justify-center pt-3">
          <button
            type="submit"
            disabled={isPending}
            className="border-2 border-white bg-[#0C1C45] hover:bg-white/10 text-white font-semibold text-xs px-10 py-2.5 rounded-full transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer active:scale-98"
          >
            {isPending && <Loader2 className="size-3.5 animate-spin"/>}
            <span>Send</span>
          </button>
        </div>
      </form>
    </div>
  );
}
