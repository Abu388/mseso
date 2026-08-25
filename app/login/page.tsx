import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Shield, Radio, X } from 'lucide-react';
import SignInForm from '@/components/auth/SignInForm';

export default function LoginPage() {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white relative">
      {/* Back to Home Close (X) Button */}
      <Link 
        href="/" 
        aria-label="Back to home page"
        title="Back to home page"
        className="absolute top-6 right-6 z-50 p-2.5 rounded-full bg-white/10 sm:bg-slate-100 text-white sm:text-slate-600 hover:bg-white/20 sm:hover:bg-slate-200 border border-white/20 sm:border-slate-200 transition-all shadow-xs group cursor-pointer"
      >
        <X className="size-5 transition-transform group-hover:scale-110" />
      </Link>

      {/* Left Branding Hero Panel (6 Cols on Desktop) */}
      <div 
        style={{
          background: 'linear-gradient(135deg, #0C1C45 0%, rgba(12, 28, 69, 0.95) 50%, rgba(12, 28, 69, 0.8) 100%)'
        }}
        className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-between text-white relative overflow-hidden"
      >
        {/* Top Header */}
        <div className="space-y-8 z-10">
          <Link className="flex items-center gap-2.5" href="/">
            <Image 
              alt="Mseso Logo" 
              src="/images/home/logo.png" 
              width={36} 
              height={36} 
              className="h-9 w-auto object-contain brightness-125 shrink-0" 
              priority 
            />
            <span className="text-xl font-bold tracking-tight text-white">Mseso</span>
          </Link>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-semibold text-cyan-300">
            <Radio className="size-3.5"/>
            <span>ACCESS & SAFETY SUITE</span>
          </div>

          <div className="space-y-4 max-w-lg">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Welcome back to the operations center.
            </h1>
            <p className="text-sm sm:text-base text-slate-300/90 leading-relaxed">
              Monitor field teams, manage life-critical alerts, and coordinate missions from one secure place.
            </p>
          </div>
        </div>

        {/* Security Feature Badge & Footer */}
        <div className="space-y-8 pt-12 z-10">
          <div className="max-w-sm bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-4 flex items-center gap-3.5">
            <div className="size-10 rounded-xl bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
              <Shield className="size-5"/>
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">Secure by design</h4>
              <p className="text-[11px] text-slate-300/80 mt-0.5">
                Role-based access and full audit trails
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-400">
            © 2026 A RC. All rights reserved.
          </p>
        </div>
      </div>

      {/* Right Sign-in Form Panel (6 Cols on Desktop) */}
      <div className="lg:col-span-6 flex items-center justify-center p-8 sm:p-12 lg:p-16">
        <SignInForm/>
      </div>
    </div>
  );
}
