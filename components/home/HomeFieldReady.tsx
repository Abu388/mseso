'use client';

import React from 'react';
import Image from 'next/image';

export default function HomeFieldReady() {
  const points = [
    'Works offline with automatic sync when back online',
    'Multi-channel delivery: SMS, push, email',
    'Role-based access for admins, coordinators, and staff',
    'Deployable in days, not months'
  ];

  return (
    <section id="about" className="py-24 bg-[#F8FAFC] border-t border-slate-100 text-slate-900">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Image with Overlay Badge */}
        <div className="lg:col-span-6 relative">
          <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden shadow-lg border border-slate-200 group">
            <Image 
              alt="Field worker utilizing Mseso on tablet" 
              className="object-cover transition-transform duration-500 group-hover:scale-105" 
              fill 
              src="/images/home/field-operations.png"
            />
            {/* Live Status Overlay Badge */}
            <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-2.5">
              <span className="size-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <div className="text-[11px] font-bold text-[#0C1C45]">
                <p className="text-[10px] text-[#94A3B8] font-medium uppercase tracking-wider">All staff safe</p>
                Borena field team · 24 on trip
              </div>
            </div>
          </div>
        </div>

        {/* Right Content */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <p className="text-[12.79px] font-semibold leading-[17.05px] tracking-[1.28px] text-[#475569] uppercase">BUILT FOR THE FIELD</p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-[#0C1C45] tracking-tight mt-1.5 leading-tight">
              Designed with the people who go where others won&apos;t.
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-3 leading-relaxed font-normal">
              Mseso works on any device, any network and stays useful when connectivity doesn&apos;t.
            </p>
          </div>

          <div className="space-y-3.5 pt-2">
            {points.map((pt, i) => (
              <div key={i} className="flex items-center gap-3">
                <Image 
                  src="/images/home/SVG.svg" 
                  alt="Check icon" 
                  width={21.32} 
                  height={21.32} 
                  className="w-[21.32px] h-[21.32px] shrink-0 object-contain"
                />
                <span className="text-[17.05px] font-normal leading-[25.58px] tracking-normal text-[#334155]">{pt}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
