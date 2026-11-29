import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ArrowRight } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

interface FaqItem {
  question: string;
  answer: string;
  category: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    category: 'Checkout & Delivery',
    question: 'How do I receive my digital products after clicking Buy Now?',
    answer:
      'Every Buy Now button on NOVA PRODUCTS links directly to that product’s dedicated CredibleEarning checkout page. As soon as your payment is confirmed on CredibleEarning, you receive immediate access to download your files along with an email confirmation receipt.',
  },
  {
    category: 'Checkout & Delivery',
    question: 'Can I purchase and download products using only an Android phone?',
    answer:
      'Yes. NOVA PRODUCTS is engineered specifically for Android mobile browsers as well as desktop computers. You can preview product galleries, watch demo videos, complete CredibleEarning checkout, and download PDF manuals, Notion templates, and asset packs directly on your phone.',
  },
  {
    category: 'Licensing & Usage',
    question: 'Are commercial rights included with my purchase?',
    answer:
      'Yes. Every digital product sold on NOVA PRODUCTS includes a standard commercial license. You may use our UI kits, templates, 3D icons, and workflows in unlimited personal and client projects. Redistribution or reselling of the raw source files as standalone competing products is prohibited.',
  },
  {
    category: 'Product Previews',
    question: 'Can I see a live demo before purchasing a product?',
    answer:
      'Yes. Every product page features a high-resolution multi-image gallery and an interactive Demo Video Preview tab so you can inspect the exact layout, components, and deliverables before you buy.',
  },
  {
    category: 'Updates & Support',
    question: 'Do I get future updates when a template or UI kit is upgraded?',
    answer:
      'Yes. All purchases include lifetime access to minor and major version updates for that release at no extra cost. If you ever need assistance, use our Contact page and our team will respond promptly.',
  },
];

export function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <SeoHead
        title="Frequently Asked Questions — Licensing, Checkout & Delivery | NOVA PRODUCTS"
        description="Find answers about CredibleEarning checkout, instant digital downloads on Android, commercial licensing, and product updates at NOVA PRODUCTS."
        canonicalPath="/faq"
        jsonLd={faqJsonLd}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="border-b border-slate-200 pb-8 mb-10">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 mb-2">
            <span>Help Center</span>
            <span aria-hidden="true">·</span>
            <span>Licensing & Delivery</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-3">
            Frequently Asked Questions
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            Everything you need to know about purchasing digital assets, CredibleEarning checkout, and using NOVA PRODUCTS on mobile and desktop.
          </p>
        </div>

        <div className="space-y-4">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="border border-slate-200 rounded-2xl bg-white overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full min-h-[56px] p-5 sm:p-6 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div>
                    <p className="text-xs font-medium text-sky-700 mb-1">
                      {item.category}
                    </p>
                    <h2 className="text-base font-semibold text-slate-900">
                      {item.question}
                    </h2>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-500 shrink-0 transition-transform duration-150 ${
                      isOpen ? 'rotate-180 text-sky-600' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-1 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-12 p-6 sm:p-8 rounded-2xl border border-slate-200 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900 mb-1">
              Still have a question about a specific digital release?
            </h2>
            <p className="text-sm text-slate-600">
              Send a message to our support team and we will help you right away.
            </p>
          </div>
          <Link
            to="/contact"
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            <span>Contact Support</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </>
  );
}
