import React, { useState, useEffect } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const PRODUCT_TYPES = [
  'Reels Bundle',
  'eBook',
  'Creator Assets',
] as const;

interface ProductSuggestionBoxProps {
  initialRequestedTitle?: string;
  compact?: boolean;
}

export function ProductSuggestionBox({
  initialRequestedTitle = '',
  compact = false,
}: ProductSuggestionBoxProps) {
  const { submitProductRequest } = useStore();

  const [productType, setProductType] = useState<string>('Reels Bundle');
  const [requestedTitle, setRequestedTitle] = useState<string>(initialRequestedTitle);
  const [contactInfo, setContactInfo] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (initialRequestedTitle.trim()) {
      setRequestedTitle(initialRequestedTitle.trim());
    }
  }, [initialRequestedTitle]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (requestedTitle.trim().length < 2) {
      setErrorMessage('Please enter the bundle or eBook you want.');
      return;
    }
    if (contactInfo.trim().length < 3) {
      setErrorMessage('Please enter your WhatsApp number or email address.');
      return;
    }

    setSubmitting(true);
    try {
      await submitProductRequest({
        productType,
        requestedTitle: requestedTitle.trim(),
        contactInfo: contactInfo.trim(),
      });
      setSubmittedSuccess(true);
      setRequestedTitle('');
      setContactInfo('');
    } catch {
      setSubmittedSuccess(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={`rounded-2xl border-2 border-slate-900 bg-gradient-to-br from-rose-50/70 via-white to-emerald-50/40 ${
        compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'
      } shadow-xs`}
    >
      <div className="max-w-3xl mx-auto">
        {/* Clean Header (No 24-Hour Badge) */}
        <div className="mb-5">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            💡 Looking for a Specific Reels Bundle or eBook?
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
            Tell us what you need! We'll try to add it to NOVA PRODUCTS and notify you with a special launch discount.
          </p>
        </div>

        {submittedSuccess ? (
          <div className="p-5 sm:p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-display text-base sm:text-lg font-extrabold text-emerald-950">
                  Request Received! We’ll notify you on WhatsApp/Email as soon as it’s added to NOVA PRODUCTS.
                </h3>
                <p className="text-xs sm:text-sm text-emerald-800 mt-1">
                  Thank you for your suggestion! We’ll send you a special launch discount link when it goes live.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSubmittedSuccess(false)}
              className="min-h-[38px] px-4 py-2 rounded-xl bg-white border border-emerald-300 text-xs font-bold text-emerald-900 hover:bg-emerald-100/60 transition-colors"
            >
              Submit Another Suggestion
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                {errorMessage}
              </div>
            )}

            {/* 1. Select Product Type */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1.5">
                1. Select Product Type *
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {PRODUCT_TYPES.map((typeOption) => {
                  const active = productType === typeOption;
                  return (
                    <button
                      key={typeOption}
                      type="button"
                      onClick={() => setProductType(typeOption)}
                      className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {typeOption}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. What Bundle or eBook do you want? + 3. WhatsApp Number or Email */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
              <div className="md:col-span-7">
                <label
                  htmlFor="req-title-input"
                  className="block text-xs font-bold text-slate-800 mb-1.5"
                >
                  2. What Bundle or eBook do you want? *
                </label>
                <input
                  id="req-title-input"
                  type="text"
                  required
                  maxLength={200}
                  value={requestedTitle}
                  onChange={(e) => setRequestedTitle(e.target.value)}
                  placeholder='e.g., "1000+ AI Motivation Reels" or "Instagram Growth eBook"'
                  className="w-full min-h-[46px] px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="md:col-span-5">
                <label
                  htmlFor="req-contact-input"
                  className="block text-xs font-bold text-slate-800 mb-1.5"
                >
                  3. WhatsApp Number or Email (to notify you when live) *
                </label>
                <input
                  id="req-contact-input"
                  type="text"
                  required
                  maxLength={150}
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                  placeholder="e.g., 9876543210 or your@email.com"
                  className="w-full min-h-[46px] px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-[11px] text-slate-500">
                🔒 Your WhatsApp/Email is kept 100% private and used only to send your launch link.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="nova-shimmer-btn min-h-[48px] px-6 py-3 rounded-xl bg-rose-600 text-white text-sm font-extrabold hover:bg-rose-700 disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-2 shadow-md shadow-rose-600/20 shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>
                  {submitting ? 'Submitting Request...' : '🚀 Request This Product'}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
