'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Bell, 
  Route, 
  MapPin, 
  Users, 
  MessageSquare, 
  ShieldCheck, 
  ChevronRight 
} from 'lucide-react';
import { FEATURES_LIST } from '@/config/home-content';

const iconMap: Record<string, React.ReactNode> = {
  Bell: <Bell className="size-5 text-[#0F172A]"/>,
  Route: <Route className="size-5 text-[#0F172A]"/>,
  MapPin: <MapPin className="size-5 text-[#0F172A]"/>,
  Users: <Users className="size-5 text-[#0F172A]"/>,
  MessageSquare: <MessageSquare className="size-5 text-[#0F172A]"/>,
  ShieldCheck: <ShieldCheck className="size-5 text-[#0F172A]"/>
};

export default function HomeFeatures() {
  return (
    <section id="platform" className="py-24 bg-white text-slate-900">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 space-y-12">
        <div>
          <p className="text-[12.79px] font-semibold leading-[17.05px] tracking-[1.28px] text-[#475569] uppercase">ONE PLATFORM</p>
          <h2 className="text-[32px] sm:text-[42px] lg:text-[51.16px] font-semibold text-[#0F172A] tracking-[-1.28px] mt-1.5 leading-[1.15] lg:leading-[51.16px] max-w-[664px]">
            Everything your safety team needs, working as one.
          </h2>
          <p className="text-[15px] sm:text-[19.19px] font-normal text-[#596475] max-w-[775px] mt-3 leading-[29.84px] tracking-normal">
            Mseso unifies the tools scattered across radios, spreadsheets, and group chats into a single operational picture, so decisions get made faster.
          </p>
        </div>

        {/* 2x3 Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES_LIST.map((f) => (
            <div
              key={f.id}
              className="p-8 rounded-2xl bg-white border border-slate-200/80 hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between min-h-[260px] group"
            >
              <div className="space-y-3">
                <div className="size-10 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-center shadow-2xs group-hover:bg-[#00E5D9] transition-colors">
                  {iconMap[f.iconName]}
                </div>
                <h3 className="text-[19.19px] font-semibold leading-[29.84px] tracking-normal text-[#0F172A]">{f.title}</h3>
                <p className="text-[14.92px] font-normal leading-[24.25px] tracking-normal text-[#596475]">{f.description}</p>
              </div>

              <Link className="inline-flex items-center gap-1 text-xs font-bold text-[#0F172A] hover:text-[#00C2B8] transition-colors pt-2" href={f.href}>
                <span>Learn more</span>
                <ChevronRight className="size-3.5"/>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
