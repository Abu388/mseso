'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Radio } from 'lucide-react';
import { HERO_CONFIG } from '@/config/home-content';

export default function HomeHero() {
  return (
    <section className="relative bg-[#0C1C45] text-white py-20 overflow-hidden min-h-[640px] flex items-center">
      {/* Full-width Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          alt="Mseso Security Command Center Specialist"
          src="/images/home/hero-banner.png"
          fill
          className="object-cover object-right lg:object-center"
          priority
        />
        {/* Left Primary #0C1C45 Gradient Mask */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0C1C45] via-[#0C1C45]/95 sm:via-[#0C1C45]/85 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0C1C45] via-transparent to-transparent opacity-90" />
      </div>

      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 relative z-10 w-full">
        <div className="max-w-2xl flex flex-col gap-[20px]">
          {/* Tag Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/5 border border-white/20 text-[12.8px] font-normal text-[#FAFCFE] uppercase tracking-wider backdrop-blur-xs self-start">
            <Radio className="size-3.5 animate-pulse text-[#27EAEA]" />
            <span>{HERO_CONFIG.tag}</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-[76.74px] font-medium tracking-[-1.92px] text-[#FAFCFE] leading-tight lg:leading-[80.58px] max-w-[594.46px]">
            When seconds <br /> decide safety, <br /> <span className="text-[#27EAEA]">Mseso</span> is already <br /> moving.
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-[21px] text-[#FAFCFE]/70 leading-relaxed sm:leading-[30px] font-normal max-w-2xl">
            {HERO_CONFIG.subtitle}
          </p>

          {/* Action Buttons & Store Badges */}
          <div className="flex flex-col gap-[17px]">
            {/* Top Row: Action Buttons */}
            <div className="flex flex-wrap items-center gap-[17px]">
              <Link
                className="h-[49px] w-[192.6px] inline-flex items-center justify-center gap-2.5 bg-[#27EAEA] hover:bg-[#20d4d4] text-[#0C1C45] font-normal text-[14.9px] rounded-full transition-all shadow-md active:scale-98"
                href="/demo"
              >
                <span>Request a demo</span>
                <ArrowRight className="size-4 stroke-[2.5]" />
              </Link>
              <Link
                className="h-[49px] w-[192.6px] inline-flex items-center justify-center bg-transparent hover:bg-white/5 text-[#FAFCFE] font-normal text-[14.9px] border border-white/25 rounded-full backdrop-blur-xs transition-all active:scale-98"
                href="#platform"
              >
                See the platform
              </Link>
            </div>

            {/* Bottom Row: Store Download Badges */}
            <div className="flex flex-wrap items-center gap-[17px]">
              <div className="relative h-[49px] w-[192.6px] rounded-full overflow-hidden cursor-pointer hover:opacity-90 transition-opacity bg-black shadow-md">
                <Image alt="Get it on Google Play" fill className="object-contain p-1" src="/images/home/google-play-badge.svg" />
              </div>
              <div className="relative h-[49px] w-[192.6px] rounded-full overflow-hidden cursor-pointer hover:opacity-90 transition-opacity bg-black shadow-md">
                <Image alt="Download on App Store" fill className="object-contain p-1" src="/images/home/app-store-badge.svg" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
