'use client';

import React from 'react';
import { STEPS_LIST } from '@/config/home-content';

export default function HomeHowItWorks() {
  return (
    <section id="how-it-works" className="py-24 bg-white border-t border-slate-100 text-slate-900">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Title */}
        <div className="lg:col-span-4 space-y-2">
          <p className="text-[12.79px] font-semibold leading-[17.05px] tracking-[1.28px] text-[#0C1C45] uppercase">HOW IT WORKS</p>
          <h2 className="text-[32px] sm:text-[42px] lg:text-[51.16px] font-semibold text-[#091123] tracking-[-1.28px] mt-1.5 leading-[1.15] lg:leading-[51.16px] max-w-[338px]">
            From signal to safety in three moves.
          </h2>
        </div>

        {/* Right 3-Step Stack */}
        <div className="lg:col-span-7 lg:col-start-6 space-y-8">
          {STEPS_LIST.map((step) => (
            <div key={step.step} className="flex items-start gap-6 border-b border-slate-100 pb-8 last:border-b-0">
              <span className="text-3xl text-slate-300 shrink-0 font-semibold">
                {step.step}
              </span>
              <div className="space-y-1 min-w-0">
                <h3 className="text-lg font-bold text-[#0F172A]">{step.title}</h3>
                <p className="text-xs sm:text-sm text-[#596475] leading-relaxed font-normal whitespace-normal lg:whitespace-nowrap">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
