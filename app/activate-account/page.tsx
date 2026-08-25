'use client';

import React, { useState, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, Lock, ArrowRight, Loader2, AlertCircle, Eye, EyeOff, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { activateAccountApi } from '@/services/api/auth';

function ActivateAccountContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || searchParams.get('act') || '';
  const queryEmail = searchParams.get('email') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isActivated, setIsActivated] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!token) {
      setFormError('Activation link is invalid or incomplete. Please use the link from your activation email.');
      return;
    }

    if (password.length < 8) {
      setFormError('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setFormError('Passwords do not match. Please re-enter.');
      return;
    }

    setIsSubmitting(true);
    try {
      const success = await activateAccountApi(token, password);
      if (!success) {
        throw new Error('Activation failed. Please try again or contact your administrator.');
      }
      setIsActivated(true);
      toast.success('Account activated successfully!', {
        description: 'Your new password is ready. You can now sign in.',
      });
      setTimeout(() => {
        router.push('/login');
      }, 2500);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to activate account. Please try again.';
      setFormError(message);
      toast.error('Activation Error', { description: message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md space-y-7">
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Activate Your Account
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
          Verify your account and choose your own password to replace the temporary one from the email.
        </p>
      </div>

      {formError && (
        <div className="bg-red-50/90 border border-red-200 text-red-800 rounded-2xl p-4 flex items-start gap-3 shadow-xs animate-in fade-in duration-200">
          <AlertCircle className="size-5 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1 text-xs leading-relaxed">
            <p className="font-bold text-red-900 mb-0.5">Activation Failed</p>
            <p className="text-red-700">{formError}</p>
          </div>
        </div>
      )}

      {isActivated ? (
        <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-6 text-center space-y-4 animate-in fade-in duration-300">
          <div className="size-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="size-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-emerald-900">Account Ready!</h3>
            <p className="text-xs text-emerald-700 mt-1">
              Your account is verified and your new password is set. Redirecting you to the sign-in page...
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-all shadow-xs"
          >
            <span>Go to Sign In</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Account Context */}
          {queryEmail && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Work Email
              </label>
              <div className="relative">
                <Mail className="size-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  disabled
                  value={queryEmail}
                  className="w-full bg-slate-50/50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-3.5 text-xs text-slate-800 focus:outline-none cursor-not-allowed"
                />
              </div>
            </div>
          )}

          {/* New Password */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              New Password
            </label>
            <div className="relative">
              <Lock className="size-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-10 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0C1C45]/20 focus:border-[#0C1C45]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Confirm New Password
            </label>
            <div className="relative">
              <Lock className="size-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-3.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0C1C45]/20 focus:border-[#0C1C45]"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting || !token}
            className="w-full py-3 px-4 rounded-xl bg-[#0C1C45] hover:bg-[#152a63] text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Activating Account...</span>
              </>
            ) : (
              <>
                <span>Activate Account & Set Password</span>
                <ArrowRight className="size-4" />
              </>
            )}
          </button>
        </form>
      )}

      <p className="text-center text-xs text-slate-500">
        Already activated?{' '}
        <Link className="text-slate-900 font-bold hover:underline" href="/login">
          Back to Sign in
        </Link>
      </p>
    </div>
  );
}

export default function ActivateAccountPage() {
  return (
    <div className="min-h-screen w-full bg-slate-950 flex flex-col lg:flex-row font-sans selection:bg-cyan-500 selection:text-white">
      {/* Left Branding Hero Panel */}
      <div className="lg:w-1/2 relative flex flex-col justify-between p-8 sm:p-12 lg:p-16 overflow-hidden min-h-[380px] lg:min-h-screen">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-[#0C1C45] to-slate-950 z-0" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:3rem_3rem] z-0 opacity-40" />

        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <div className="relative size-10 rounded-2xl bg-white/10 p-2 backdrop-blur-md border border-white/10 group-hover:scale-105 transition-transform duration-300">
              <Image alt="Mseso Logo" src="/images/home/logo.png" fill className="object-contain p-1" />
            </div>
            <span className="text-xl font-black text-white tracking-tight">MSESO</span>
          </Link>
        </div>

        <div className="relative z-10 my-auto max-w-lg space-y-6 pt-10 pb-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold backdrop-blur-md">
            <ShieldCheck className="size-4 text-cyan-400" />
            <span>Account Onboarding Portal</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight">
            Welcome to the <br />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-400 via-cyan-400 to-teal-300">
              Mseso Platform
            </span>
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Your system administrator has provisioned your account. Set your own password to get started accessing operations and safety monitoring.
          </p>
        </div>

        <div className="relative z-10 pt-4">
          <p className="text-[11px] text-slate-400">
            © {new Date().getFullYear()} Mseso Operations & Safety Platform. All rights reserved.
          </p>
        </div>
      </div>

      {/* Right Activation Form Container */}
      <div className="lg:w-1/2 bg-white flex items-center justify-center p-6 sm:p-12 lg:p-16">
        <Suspense fallback={
          <div className="flex items-center gap-2 text-slate-500 text-sm">
            <Loader2 className="size-5 animate-spin text-[#0C1C45]" />
            <span>Loading activation portal...</span>
          </div>
        }>
          <ActivateAccountContent />
        </Suspense>
      </div>
    </div>
  );
}
