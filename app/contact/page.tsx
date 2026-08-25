import React from 'react';
import Link from 'next/link';
import HomeNavbar from '@/components/home/HomeNavbar';
import HomeFooter from '@/components/home/HomeFooter';
import ContactUsForm from '@/components/contact/ContactUsForm';
import { Phone, Mail, Clock, MapPin } from 'lucide-react';
import { FaXTwitter, FaGithub, FaLinkedinIn, FaFacebookF } from 'react-icons/fa6';

const GOOGLE_MAPS_URL = 'https://maps.app.goo.gl/CWKnYZ6fxynHqD2a9';

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#FAFCFE] flex flex-col justify-between">
      <HomeNavbar />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-6 sm:px-12 py-16 w-full space-y-12">
        {/* Header Description */}
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wider text-[#0C1C45] uppercase">
            CONTACT US
          </p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-[#091123]">
            Nice to Meet You.
          </h1>
          <p className="text-sm sm:text-base text-[#596475] max-w-2xl mt-1.5 leading-relaxed">
            Mseso unifies the tools scattered across radios, spreadsheets, and group chats into a single operational picture, so decisions get made faster.
          </p>
        </div>

        {/* 2-Column Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Details & Map (6 Cols) */}
          <div className="lg:col-span-6 space-y-8">
            {/* Company Details Card */}
            <div className="bg-[#FEFEFE] border-4 border-[#F6F6F6] rounded-3xl p-8 shadow-xs space-y-6">
              <h2 className="text-2xl font-semibold text-[#212121]">Company Details</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
                {/* Phone */}
                <div className="flex items-start gap-3">
                  <Phone className="size-4 text-[#585858] mt-0.5 shrink-0"/>
                  <div className="space-y-0.5">
                    <p className="font-semibold text-[#585858]">Phone</p>
                    <p className="text-[#6B6B6B] font-semibold">+251 91 303 1031</p>
                    <p className="text-[#6C6C6C] font-semibold">+251 91 324 6394</p>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-3">
                  <Mail className="size-4 text-[#616161] mt-0.5 shrink-0"/>
                  <div className="space-y-0.5">
                    <p className="font-medium text-[#616161]">E-mail Address</p>
                    <a className="text-[#7A7A7A] hover:underline block" href="mailto:info@arcict.et">
                      info@arcict.et
                    </a>
                  </div>
                </div>

                {/* Office Hours */}
                <div className="flex items-start gap-3">
                  <Clock className="size-4 text-[#616161] mt-0.5 shrink-0"/>
                  <div className="space-y-0.5">
                    <p className="font-medium text-[#616161]">Office Hours</p>
                    <p className="text-[#7A7A7A]">Mon - Fri, 8:00AM-5:00PM</p>
                  </div>
                </div>

                {/* Connect with */}
                <div className="flex items-start gap-3">
                  <div className="space-y-1.5">
                    <p className="font-medium text-[#686868]">Connect with</p>
                    <div className="flex items-center gap-3.5 text-[#666666]">
                      <Link className="hover:text-slate-900 transition-colors" href="#">
                        <FaXTwitter className="size-4"/>
                      </Link>
                      <Link className="hover:text-slate-900 transition-colors" href="#">
                        <FaGithub className="size-4"/>
                      </Link>
                      <Link className="hover:text-slate-900 transition-colors" href="#">
                        <FaLinkedinIn className="size-4"/>
                      </Link>
                      <Link className="hover:text-slate-900 transition-colors" href="#">
                        <FaFacebookF className="size-4"/>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* Full Address Block */}
              <div className="pt-4 border-t border-slate-100 flex items-start gap-3 text-xs">
                <MapPin className="size-4 text-[#5D5D5D] mt-0.5 shrink-0"/>
                <div className="space-y-0.5">
                  <p className="font-medium text-[#5D5D5D]">Location</p>
                  <p className="text-[#787878] leading-relaxed">
                    Bole Japan | Nile Source Building, Africa Avenue, In front of Ramada Hotel, 5th floor, Addis Ababa, Ethiopia
                  </p>
                  <a
                    className="inline-flex items-center gap-1 text-[#0C1C45] font-semibold hover:underline"
                    href={GOOGLE_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open in Google Maps
                  </a>
                </div>
              </div>
            </div>

            {/* Embedded Live Map */}
            <div className="relative w-full h-72 rounded-3xl overflow-hidden border border-slate-200 shadow-xs">
              <iframe
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src="https://www.google.com/maps?q=8.9912249,38.7826775&hl=en&z=17&output=embed"
                title="A RC ICT Technologies PLC location map, Addis Ababa"
                className="absolute inset-0 size-full border-0"
              />
              <a
                aria-label="Open location in Google Maps"
                className="absolute right-3 bottom-3 z-10 inline-flex items-center gap-1.5 bg-white/95 backdrop-blur-sm text-[11px] font-bold text-[#0C1C45] px-3 py-2 rounded-full shadow-md hover:bg-white transition-colors"
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MapPin className="size-3.5"/>
                <span>Open in Google Maps</span>
              </a>
            </div>
          </div>

          {/* Right Column: Get In Touch Form (6 Cols) */}
          <div className="lg:col-span-6">
            <ContactUsForm />
          </div>
        </div>
      </main>

      <HomeFooter />
    </div>
  );
}
