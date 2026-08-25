'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import ReportBugModal from '@/components/modals/ReportBugModal';
import { ChevronsUp } from 'lucide-react';
import { FaXTwitter, FaGithub, FaLinkedinIn, FaFacebookF } from 'react-icons/fa6';

export default function HomeFooter() {
  const [isBugModalOpen, setIsBugModalOpen] = useState(false);

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      <footer className="w-full">
        {/* Main Footer Body with Primary Color #0C1C45 */}
        <div className="bg-[#0C1C45] text-slate-300 py-16 px-6 sm:px-10 lg:px-16">
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1fr_1fr] gap-8 lg:gap-10 xl:gap-14 items-start">
            
            {/* Column 1: Brand & Socials */}
            <div className="space-y-4">
              <div className="h-8 flex items-center gap-2.5 whitespace-nowrap">
                <Image 
                  alt="Mseso Logo" 
                  src="/images/home/logo.png" 
                  width={36} 
                  height={36} 
                  className="h-8 w-auto object-contain brightness-125 shrink-0" 
                />
                <span className="text-white text-base font-bold tracking-tight whitespace-nowrap">
                  Mseso <span className="text-slate-400 font-normal">· Access &amp; Safety</span>
                </span>
              </div>

              <p className="text-xs text-slate-300/80 leading-relaxed max-w-[240px]">
                MSESO is a platform that makes access, safety, and support services simple, accessible, and easier to manage.
              </p>

              <div className="flex items-center gap-4 text-slate-300 pt-2">
                <Link aria-label="X (formerly Twitter)" className="hover:text-white transition-colors" href="#">
                  <FaXTwitter className="size-4"/>
                </Link>
                <Link aria-label="GitHub" className="hover:text-white transition-colors" href="#">
                  <FaGithub className="size-4"/>
                </Link>
                <Link aria-label="LinkedIn" className="hover:text-white transition-colors" href="#">
                  <FaLinkedinIn className="size-4"/>
                </Link>
                <Link aria-label="Facebook" className="hover:text-white transition-colors" href="#">
                  <FaFacebookF className="size-4"/>
                </Link>
              </div>
            </div>

            {/* Column 2: Quick Links */}
            <div className="space-y-4">
              <div className="h-8 flex items-center">
                <h4 className="text-white font-bold text-sm tracking-tight">Quick Links</h4>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-300/80">
                <li>
                  <Link className="hover:text-white transition-colors" href="/">Home</Link>
                </li>
                <li>
                  <Link className="hover:text-white transition-colors" href="/demo">About Us</Link>
                </li>
                <li>
                  <Link className="hover:text-white transition-colors" href="#how-it-works">How It Works</Link>
                </li>
                <li>
                  <Link className="hover:text-white transition-colors" href="/contact">Contact Us</Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Support */}
            <div className="space-y-4">
              <div className="h-8 flex items-center">
                <h4 className="text-white font-bold text-sm tracking-tight">Support</h4>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-300/80">
                <li>
                  <Link className="hover:text-white transition-colors" href="/support">Help Center</Link>
                </li>
                <li>
                  <Link className="hover:text-white transition-colors" href="/faqs">FAQs</Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setIsBugModalOpen(true)}
                    className="hover:text-white transition-colors text-left cursor-pointer"
                  >
                    Report Issue
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 4: Contact */}
            <div className="space-y-4">
              <div className="h-8 flex items-center">
                <h4 className="text-white font-bold text-sm tracking-tight">Contact</h4>
              </div>
              <div className="space-y-2.5 text-xs text-slate-300/80">
                <p>
                  <a href="mailto:info@arcict.et" className="hover:text-white transition-colors">info@arcict.et</a>
                </p>
                <p>
                  <a href="tel:+251913031031" className="hover:text-white transition-colors">+251913031031</a>
                </p>
                <p>Addis Ababa, Ethiopia</p>
              </div>
            </div>

            {/* Column 5: Legal & Back to Top Button */}
            <div className="space-y-4">
              <div className="h-8 flex items-center">
                <h4 className="text-white font-bold text-sm tracking-tight">Legal</h4>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-300/80 pb-2">
                <li>
                  <Link className="hover:text-white transition-colors" href="#">Privacy Policy</Link>
                </li>
                <li>
                  <Link className="hover:text-white transition-colors" href="#">Terms &amp; Conditions</Link>
                </li>
              </ul>

              {/* Back to Top CTA Button */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={scrollToTop}
                  className="inline-flex items-center justify-center gap-2 border border-slate-400/40 hover:border-white text-white text-[11px] font-normal px-5 py-2.5 rounded-full transition-all hover:bg-white/5 active:scale-95 shadow-sm cursor-pointer whitespace-nowrap"
                >
                  <ChevronsUp className="size-4 stroke-[2.5]"/>
                  <span>BACK TO TOP</span>
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Light Bottom Copyright Banner */}
        <div className="bg-[#EFF1F4] py-4 text-center text-xs sm:text-sm text-[#0C1C45] font-medium border-t border-slate-200/60">
          Copyright © 2026, A RC, All Rights Reserved.
        </div>
      </footer>

      {/* Report a Bug Modal */}
      <ReportBugModal isOpen={isBugModalOpen} onClose={() => setIsBugModalOpen(false)} />
    </>
  );
}
