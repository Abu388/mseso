import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import HomeNavbar from '@/components/home/HomeNavbar';
import HomeFooter from '@/components/home/HomeFooter';
import RequestDemoForm from '@/components/demo/RequestDemoForm';
import { 
  MessageSquare, 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight 
} from 'lucide-react';

export default function RequestDemoPage() {
  return (
    <div className="min-h-screen bg-[#FAFCFE] flex flex-col justify-between">
      <HomeNavbar />

      {/* Hero Header Section */}
      <section 
        style={{
          background: 'linear-gradient(135deg, #0C1C45 0%, rgba(12, 28, 69, 0.9) 50%, rgba(12, 28, 69, 0.7) 100%)'
        }}
        className="py-20 px-6 sm:px-12 text-white relative overflow-hidden"
      >
        <div className="absolute -right-24 top-1/2 -translate-y-1/2 size-96 bg-[#27EAEA]/20 blur-3xl rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/20 text-[11px] font-semibold text-[#27EAEA]">
            <MessageSquare className="size-3.5"/>
            <span>LET&apos;S TALK</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-white leading-tight max-w-2xl">
            Let&apos;s make your mission safer, together.
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
            Whether you&apos;re evaluating Mseso for a single country or a global operation, our team will help you map it to your real scenarios — no pressure, no jargon.
          </p>
        </div>
      </section>

      {/* Main 2-Column Section */}
      <section className="max-w-7xl mx-auto px-6 sm:px-12 py-16 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Form */}
          <div className="lg:col-span-7">
            <RequestDemoForm />
          </div>

          {/* Right Column: Information Cards */}
          <div className="lg:col-span-5 space-y-5">
            {/* Card 1: Direct Contact */}
            <div className="bg-[#F0F4F9]/40 border border-[#E0E5EB] rounded-2xl p-6 space-y-5">
              <div>
                <h3 className="text-base font-semibold text-[#091123]">Reach us directly</h3>
                <p className="text-xs text-[#596475] mt-1">
                  Prefer to reach out the old-fashioned way? Here&apos;s how to find us.
                </p>
              </div>

              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3">
                  <div className="size-8 rounded-lg bg-[#0C1C45]/5 flex items-center justify-center text-[#0C1C45] shrink-0">
                    <Mail className="size-4"/>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-[#596475] uppercase tracking-wider">EMAIL</p>
                    <a className="font-medium text-[#091123] hover:underline mt-0.5 block" href="mailto:info@arcict.et">
                      info@arcict.et
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="size-8 rounded-lg bg-[#0C1C45]/5 flex items-center justify-center text-[#0C1C45] shrink-0">
                    <Phone className="size-4"/>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-[#596475] uppercase tracking-wider">PHONE</p>
                    <p className="font-medium text-[#091123] mt-0.5">
                      +251913031031, +251913246394
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="size-8 rounded-lg bg-[#0C1C45]/5 flex items-center justify-center text-[#0C1C45] shrink-0">
                    <MapPin className="size-4"/>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-[#596475] uppercase tracking-wider">LOCATION</p>
                    <p className="font-medium text-[#091123] mt-0.5">
                      Addis Ababa, Ethiopia
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="size-8 rounded-lg bg-[#0C1C45]/5 flex items-center justify-center text-[#0C1C45] shrink-0">
                    <Clock className="size-4"/>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-[#596475] uppercase tracking-wider">RESPONSE TIME</p>
                    <p className="font-medium text-[#091123] mt-0.5">
                      Within 1 business day
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2: What to expect */}
            <div className="border border-[#E0E5EB] bg-white rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-[#005F2E]"/>
                <h4 className="text-xs font-semibold text-[#091123]">What to expect</h4>
              </div>

              <div className="space-y-3 text-xs text-[#091123]/80">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="size-4 text-[#005F2E] shrink-0 mt-0.5"/>
                  <span>A 30-minute tailored demo on your real scenarios</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="size-4 text-[#005F2E] shrink-0 mt-0.5"/>
                  <span>Deployment plan mapped to your team size</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="size-4 text-[#005F2E] shrink-0 mt-0.5"/>
                  <span>Pricing aligned to humanitarian and NGO budgets</span>
                </div>
              </div>
            </div>

            {/* Card 3: Mobile App Promo */}
            <div className="bg-[#F4F7FA] rounded-2xl p-6 space-y-3">
              <h4 className="text-xs font-semibold text-[#0C1C45]">Field staff? Use the app.</h4>
              <p className="text-xs text-[#0C1C45]/70 leading-relaxed">
                Download Mseso on Google Play to receive alerts and stay connected on the go.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <div className="relative h-[44px] w-[160px] rounded-full overflow-hidden cursor-pointer hover:opacity-90 transition-opacity bg-black shadow-xs">
                  <Image alt="Get it on Google Play" fill className="object-contain p-1" src="/images/home/google-play-badge.svg" />
                </div>
                <div className="relative h-[44px] w-[160px] rounded-full overflow-hidden cursor-pointer hover:opacity-90 transition-opacity bg-black shadow-xs">
                  <Image alt="Download on App Store" fill className="object-contain p-1" src="/images/home/app-store-badge.svg" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* "Not ready to talk yet?" CTA Card */}
      <section className="max-w-7xl mx-auto px-6 sm:px-12 pb-20 w-full">
        <div className="bg-[#F0F4F9]/50 rounded-3xl p-10 sm:p-14 text-center space-y-4 border border-[#E0E5EB]">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#091123]">
            Not ready to talk yet?
          </h2>
          <p className="text-xs sm:text-sm text-[#596475] max-w-xl mx-auto leading-relaxed">
            Explore the platform first — see how Mseso unifies alerts, routes, and tracking into one command center.
          </p>
          <div className="pt-2">
            <Link className="inline-flex items-center gap-2 bg-[#0C1C45] hover:bg-[#162a5c] text-white text-xs font-normal px-7 py-3 rounded-full transition-all shadow-sm active:scale-98" href="/#platform">
              <span>Explore platform</span>
              <ArrowRight className="size-3.5"/>
            </Link>
          </div>
        </div>
      </section>

      <HomeFooter />
    </div>
  );
}
