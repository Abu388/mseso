'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function HomeTestimonialAndCta() {
  return (
    <>
      {/* Testimonial Section */}
      <section className="bg-[#0C1C45] py-24 text-white text-center">
        <div className="max-w-4xl mx-auto px-6 space-y-6">
          <blockquote className="text-2xl sm:text-[38.37px] font-medium tracking-tight leading-snug sm:leading-[53px] text-[#FAFCFE]">
            &ldquo;Mseso replaced four tools and cut our incident response time in half. Our field coordinators finally sleep at night.&rdquo;
          </blockquote>
          <div className="pt-2 text-center">
            <h4 className="text-[20px] font-semibold text-[#FAFCFE] leading-[41px]">
              Sina Abdu
            </h4>
            <p className="text-[20px] font-normal text-[#94A3B8] leading-[41px]">
              Head of Security, Security Analyst
            </p>
          </div>
        </div>
      </section>

      {/* Floating CTA Banner Section */}
      <section id="contact" className="bg-white py-20 px-6 sm:px-10 lg:px-16">
        <div className="max-w-[1440px] mx-auto bg-[#F5F8FB] rounded-[25.58px] p-10 sm:p-14 shadow-xs flex flex-col md:flex-row items-center justify-between gap-8 text-[#0C1C45] border border-slate-100">
          <div className="space-y-3 max-w-xl">
            <h2 className="text-3xl sm:text-4xl lg:text-[51.16px] font-semibold tracking-tight text-[#0C1C45] leading-[1.05] lg:leading-[51px]">
              Ready to see Mseso in your operation?
            </h2>
            <p className="text-sm sm:text-[19.18px] text-[#0C1C45]/70 leading-relaxed sm:leading-[30px] font-normal">
              Book a 30-minute walkthrough with our team. We&apos;ll map Mseso to a real scenario from your last quarter.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link 
              className="h-[49px] inline-flex items-center justify-center gap-2 bg-[#27EAEA] hover:bg-[#20d4d4] text-[#0C1C45] font-normal text-[14.92px] px-6 rounded-full transition-all shadow-sm active:scale-98" 
              href="/demo"
            >
              <span>Request demo</span>
              <ArrowRight className="size-4 stroke-[2.5]"/>
            </Link>
            <Link 
              className="h-[49px] inline-flex items-center justify-center border border-[#0C1C45] hover:bg-white text-[#0C1C45] font-normal text-[14.92px] px-6 rounded-full transition-all active:scale-98" 
              href="#platform"
            >
              Explore platform
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
