'use client';

import React, { useState } from 'react';
import { PublicFaqItem } from '@/types/public-faq';
import { ChevronDown } from 'lucide-react';

interface Props {
  faqs: PublicFaqItem[];
}

export default function FaqAccordion({ faqs }: Props) {
  // Allow multiple items to be toggled independently or track an array of open IDs
  const [openIds, setOpenIds] = useState<string[]>(['faq-1']);

  const toggleFaq = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-3.5">
      {faqs.map((faq) => {
        const isOpen = openIds.includes(faq.id);

        return (
          <div
            key={faq.id}
            className="bg-white border border-[#E5E7EB] rounded-[23px] overflow-hidden transition-shadow hover:shadow-2xs"
          >
            <button
              type="button"
              onClick={() => toggleFaq(faq.id)}
              className="w-full flex items-center justify-between p-5 sm:px-7 sm:py-5 text-left transition-colors cursor-pointer"
            >
              <span className="text-sm sm:text-base font-bold text-[#1E1E1E]">
                {faq.question}
              </span>
              <ChevronDown
                className={`size-5 ml-4 shrink-0 text-[#1E1E1E] transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isOpen && (
              <div className="px-5 pb-5 sm:px-7 sm:pb-6 pt-0 text-xs sm:text-sm text-[#1E1E1E]/80 leading-relaxed border-t border-slate-50">
                {faq.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
