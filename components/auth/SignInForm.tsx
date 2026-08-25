'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useForm } from '@tanstack/react-form';
import { signInSchema, SignInSchemaType } from '@/schemas/auth.schema';
import { useSignIn } from '@/hooks/mutations/useSignIn';
import { Mail, Lock, ArrowRight, Loader2, AlertCircle, X, Eye, EyeOff, Building2, HelpCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function SignInForm() {
  const router = useRouter();
  const { mutateAsync: signIn, isPending } = useSignIn();
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);

  const defaultValues: SignInSchemaType = {
    email: '',
    password: '',
    rememberMe: false
  };

  const form = useForm({
    defaultValues,
    validators: {
      onChange: signInSchema
    },
    onSubmit: async ({ value }) => {
      setFormError(null);
      try {
        await signIn(value as SignInSchemaType);
        toast.success('Signed in successfully', {
          description: 'Welcome back to the operations center.'
        });
        router.push('/dashboard-overview');
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Sign-in failed. Please try again.';
        setFormError(message);
        toast.error('Authentication Error', {
          description: message
        });
      }
    }
  });

  return (
    <div className="w-full max-w-md space-y-7 relative">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Sign in to Mseso
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
          Enter your organization credentials to access the operations dashboard.
        </p>
      </div>

      {/* Top Form-Level API Error Banner */}
      {formError && (
        <div className="bg-red-50/90 border border-red-200 text-red-800 rounded-2xl p-4 flex items-start gap-3 shadow-xs animate-in fade-in duration-200">
          <AlertCircle className="size-5 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1 text-xs leading-relaxed">
            <p className="font-bold text-red-900 mb-0.5">Authentication Failed</p>
            <p className="text-red-700">{formError}</p>
          </div>
          <button
            type="button"
            onClick={() => setFormError(null)}
            className="text-red-400 hover:text-red-700 transition-colors p-0.5 rounded-lg hover:bg-red-100"
            aria-label="Dismiss error"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setFormError(null);
          form.handleSubmit();
        }}
        className="space-y-5"
      >
        {/* Work Email */}
        <form.Field
          name="email"
          children={(field) => {
            const hasError = Boolean(field.state.meta.errors?.[0]);
            const errorMessage = field.state.meta.errors?.[0]
              ? typeof field.state.meta.errors[0] === 'string'
                ? field.state.meta.errors[0]
                : (field.state.meta.errors[0] as { message?: string })?.message
              : null;

            return (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Work email
                </label>
                <div className="relative">
                  <Mail className={`size-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${hasError ? 'text-red-400' : 'text-slate-400'}`} />
                  <input
                    type="email"
                    disabled={isPending}
                    value={field.state.value}
                    onChange={(e) => {
                      if (formError) setFormError(null);
                      field.handleChange(e.target.value);
                    }}
                    placeholder="you@organization.org"
                    className={`w-full bg-slate-50/50 border rounded-xl py-2.5 pl-10 pr-3.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none transition-all ${
                      hasError
                        ? 'border-red-400 focus:ring-2 focus:ring-red-500/20 focus:border-red-500 bg-red-50/20'
                        : 'border-slate-200 focus:ring-2 focus:ring-[#0C1C45]/20 focus:border-[#0C1C45]'
                    }`}
                  />
                </div>
                {hasError && errorMessage && (
                  <div className="flex items-center gap-1 mt-1 text-[11px] text-red-600 font-medium">
                    <AlertCircle className="size-3.5 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}
              </div>
            );
          }}
        />

        {/* Password */}
        <form.Field
          name="password"
          children={(field) => {
            const hasError = Boolean(field.state.meta.errors?.[0]);
            const errorMessage = field.state.meta.errors?.[0]
              ? typeof field.state.meta.errors[0] === 'string'
                ? field.state.meta.errors[0]
                : (field.state.meta.errors[0] as { message?: string })?.message
              : null;

            return (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className={`size-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${hasError ? 'text-red-400' : 'text-slate-400'}`} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    disabled={isPending}
                    value={field.state.value}
                    onChange={(e) => {
                      if (formError) setFormError(null);
                      field.handleChange(e.target.value);
                    }}
                    placeholder="••••••••"
                    className={`w-full bg-slate-50/50 border rounded-xl py-2.5 pl-10 pr-10 text-xs text-slate-800 placeholder-slate-400 focus:outline-none transition-all ${
                      hasError
                        ? 'border-red-400 focus:ring-2 focus:ring-red-500/20 focus:border-red-500 bg-red-50/20'
                        : 'border-slate-200 focus:ring-2 focus:ring-[#0C1C45]/20 focus:border-[#0C1C45]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                {hasError && errorMessage && (
                  <div className="flex items-center gap-1 mt-1 text-[11px] text-red-600 font-medium">
                    <AlertCircle className="size-3.5 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}
              </div>
            );
          }}
        />

        {/* Remember me & Forgot password */}
        <div className="flex items-center justify-between text-xs">
          <form.Field
            name="rememberMe"
            children={(field) => (
              <label className="flex items-center gap-2 text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  disabled={isPending}
                  checked={Boolean(field.state.value)}
                  onChange={(e) => field.handleChange(e.target.checked)}
                  className="size-4 rounded border-slate-300 text-[#0C1C45] focus:ring-[#0C1C45]"
                />
                <span>Remember me</span>
              </label>
            )}
          />

          <Link className="font-semibold text-slate-900 hover:underline" href="/forgot-password">
            Forgot password?
          </Link>
        </div>

        {/* Submit CTA */}
        <button
          type="submit"
          disabled={isPending}
          className="w-full py-3 px-4 rounded-xl bg-[#0C1C45] hover:bg-[#152a63] text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin"/>
              <span>Authenticating...</span>
            </>
          ) : (
            <>
              <span>Sign in</span>
              <ArrowRight className="size-4"/>
            </>
          )}
        </button>
      </form>

      {/* Admin Created Account Info Trigger */}
      <p className="text-center text-xs text-slate-500">
        Accounts are provisioned by your system administrator.{' '}
        <button
          type="button"
          onClick={() => setIsContactModalOpen(true)}
          className="text-slate-900 font-bold hover:underline bg-transparent border-0 cursor-pointer inline p-0"
        >
          Contact administrator
        </button>
      </p>

      {/* Organization Account Info Dialog Box Modal */}
      {isContactModalOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setIsContactModalOpen(false)}
        >
          <div 
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 relative space-y-6 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="size-11 rounded-2xl bg-[#0C1C45]/10 border border-[#0C1C45]/20 flex items-center justify-center text-[#0C1C45]">
                  <HelpCircle className="size-6" />
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                    Need an account?
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Mseso Platform Access Guidance
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsContactModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 transition-colors p-1.5 rounded-full hover:bg-slate-100"
                aria-label="Close dialog"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Modal Content Paragraphs */}
            <div className="space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed border-y border-slate-100 py-4">
              <p>
                If your organization is already subscribed to <strong className="text-slate-900 font-bold">Mseso Platform</strong>, please contact your administrator to request a user account. You can then download the Mseso mobile app from Google Play or the App Store and log in with the credentials provided.
              </p>
              <p>
                If your organization is not yet subscribed, or you&apos;d like to learn more about subscribing, please contact us at{' '}
                <a 
                  href="mailto:info@arcict.et" 
                  className="text-[#0C1C45] font-extrabold hover:underline inline-flex items-center gap-1"
                >
                  <span>info@arcict.et</span>
                  <ArrowRight className="size-3" />
                </a>
              </p>
            </div>

            {/* App Badges & Action */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-1">
              <div className="flex items-center gap-2">
                <div className="relative h-8 w-28 opacity-90 hover:opacity-100 transition-opacity">
                  <Image alt="Get it on Google Play" fill className="object-contain" src="/images/home/google-play-badge.svg" />
                </div>
                <div className="relative h-8 w-28 opacity-90 hover:opacity-100 transition-opacity">
                  <Image alt="Download on App Store" fill className="object-contain" src="/images/home/app-store-badge.svg" />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsContactModalOpen(false)}
                className="w-full sm:w-auto px-5 py-2.5 bg-[#0C1C45] hover:bg-[#162a5c] text-white text-xs font-bold rounded-xl transition-all shadow-xs"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
