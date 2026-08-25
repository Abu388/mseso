import React from 'react';
import HomeNavbar from '@/components/home/HomeNavbar';
import HomeFooter from '@/components/home/HomeFooter';
import FaqAccordion from '@/components/faq/FaqAccordion';
import { PublicFaqItem } from '@/types/public-faq';

const publicFaqs: PublicFaqItem[] = [
  {
    id: 'faq-1',
    question: 'What is MSESO?',
    answer:
      'MSESO is a platform designed to make access, safety, and support services easier and more accessible.'
  },
  {
    id: 'faq-2',
    question: 'Who can use MSESO?',
    answer:
      'MSESO is designed for individuals and organizations looking for accessible support, safety, and service solutions.'
  },
  {
    id: 'faq-3',
    question: 'How can I get support?',
    answer:
      'You can contact our support team through the Contact Us section or submit a support request.'
  },
  {
    id: 'faq-4',
    question: 'How do I report a problem or bug?',
    answer:
      'Use the Report a Bug option to describe the issue and provide any relevant details.'
  },
  {
    id: 'faq-5',
    question: 'Where can I find answers to common questions?',
    answer:
      'Visit our Knowledge Base and FAQ sections for helpful information and guides.'
  },
  {
    id: 'faq-6',
    question: 'How can I contact MSESO?',
    answer:
      'You can reach us through our email, phone, or other contact channels provided on the Contact Us page.'
  },
  {
    id: 'faq-7',
    question: 'Is my information safe?',
    answer:
      'We take user privacy and security seriously and work to keep your information protected.'
  }
];

export default function PublicFaqPage() {
  return (
    <div className="min-h-screen bg-[#FAFCFE] flex flex-col justify-between">
      <HomeNavbar />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-6 sm:px-12 py-16 w-full space-y-12">
        {/* Page Header */}
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wider text-[#0C1C45] uppercase">
            FAQS
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#091123]">
            Frequently Asked Questions (FAQ)
          </h1>
          <p className="text-sm sm:text-base text-[#596475] max-w-2xl mt-1.5 leading-relaxed">
            Find quick answers to common questions about MSESO, its services, features, and support.
          </p>
        </div>

        {/* Accordion Block */}
        <section className="max-w-4xl mx-auto w-full space-y-6">
          <h2 className="text-xl font-bold text-[#1E1E1E]">
            Frequently Asked Questions (FAQ)
          </h2>
          <FaqAccordion faqs={publicFaqs} />
        </section>
      </main>

      <HomeFooter />
    </div>
  );
}
