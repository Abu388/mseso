'use client';

import React from 'react';
import { METRICS_LIST } from '@/config/home-content';

export default function HomeMetrics() {
  return (
    <section id="impact" className="bg-[#0C1C45] py-20 text-white border-y border-slate-800">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 sm:gap-10 lg:gap-12">
          {METRICS_LIST.map((m, idx) => (
            <div key={idx} className="space-y-1.5 border-l-[1.07px] border-[#FFFFFF26] pl-4 sm:pl-6">
              <p className="text-[32px] sm:text-[42px] lg:text-[51.16px] font-semibold leading-none lg:leading-[51.16px] tracking-[-1.28px] text-white">
                {m.value}
              </p>
              <p className="text-[12px] sm:text-[14.92px] font-normal leading-[21.32px] tracking-[1.49px] text-[#94A3B8] uppercase">
                {m.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
