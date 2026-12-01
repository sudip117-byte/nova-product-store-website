import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FolderCheck,
  ShieldCheck,
  Zap,
  Award,
  BookOpen,
} from 'lucide-react';
import { ProductImage } from './ProductMedia';
import {
  DEFAULT_DRIVE_PROOF_SCREENSHOTS,
  DEFAULT_EBOOK_SAMPLE_PAGES,
} from '../data/defaultCatalog';

interface DriveProofCarouselProps {
  images?: string[];
  productTitle?: string;
  isEbook?: boolean;
  ebookPages?: string;
  ebookLanguage?: string;
}

const DRIVE_PROOF_CAPTIONS = [
  'Verified Google Drive Master Directory — Sorted 1080p/4K MP4 Video Folders',
  'Zero-Watermark Ready-to-Post Vertical Reels + Bonus Hooks & Hashtag Sheets',
  'Commercial Master Resell License Certificate & Step-by-Step Android Guide',
];

const EBOOK_SAMPLE_CAPTIONS = [
  'Inside The eBook — Step-by-Step Illustrated Chapters & Actionable Checklists',
  'High-Resolution A4 Mobile-Friendly PDF Layout (Readable on Any Android Phone)',
  'Copy-Paste Viral Hooks, Monetization Blueprints & Practical Case Studies',
];

export function DriveProofCarousel({
  images,
  productTitle = 'Digital Reels Vault',
  isEbook = false,
  ebookPages = '35+ Pages',
  ebookLanguage = 'Hinglish / English',
}: DriveProofCarouselProps) {
  const defaultList = isEbook
    ? DEFAULT_EBOOK_SAMPLE_PAGES
    : DEFAULT_DRIVE_PROOF_SCREENSHOTS;
  const slides = images && images.length > 0 ? images : defaultList;
  const [currentIndex, setCurrentIndex] = useState(0);

  const captions = isEbook ? EBOOK_SAMPLE_CAPTIONS : DRIVE_PROOF_CAPTIONS;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 bg-white space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
        <div>
          <div className="flex items-center flex-wrap gap-2 text-xs font-semibold text-[#059669] mb-1">
            {isEbook ? (
              <>
                <BookOpen className="w-4 h-4 text-[#059669]" />
                <span>PDF eBook Preview</span>
                <span aria-hidden="true">·</span>
                <span>{ebookPages || '35+ Pages'}</span>
                <span aria-hidden="true">·</span>
                <span>{ebookLanguage || 'Hinglish / English'}</span>
              </>
            ) : (
              <>
                <FolderCheck className="w-4 h-4 text-[#059669]" />
                <span>100% Verified Delivery Proof</span>
              </>
            )}
          </div>
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#0F172A]">
            {isEbook
              ? 'Inside The eBook — Sample Pages Preview'
              : 'Verified Google Drive Delivery Proof'}
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            {isEbook
              ? 'Swipe through sample cover and inside pages of the PDF eBook before buying.'
              : 'Swipe through actual Google Drive folder screenshots you receive immediately after checkout.'}
          </p>
        </div>

        {slides.length > 1 && (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous preview slide"
              className="min-h-[40px] min-w-[40px] rounded-xl border border-[#E2E8F0] flex items-center justify-center text-slate-700 hover:border-slate-300 transition-colors duration-150 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono-tabular text-slate-600 px-1">
              {currentIndex + 1} / {slides.length}
            </span>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next preview slide"
              className="min-h-[40px] min-w-[40px] rounded-xl border border-[#E2E8F0] flex items-center justify-center text-slate-700 hover:border-slate-300 transition-colors duration-150 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Main Carousel Image Viewport (Adaptive Zero-Crop Image + Caption Below) */}
      <div className="space-y-3">
        <div className="rounded-2xl overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC]">
          <ProductImage
            src={slides[currentIndex]}
            alt={`${productTitle} — ${
              isEbook ? 'Sample Page' : 'Google Drive Folder Proof'
            } ${currentIndex + 1}`}
            category={
              isEbook ? 'Inside The eBook Preview' : 'Verified Google Drive Folder'
            }
            className="w-full h-auto object-contain block rounded-2xl"
          />
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 px-1">
          <div className="flex items-center gap-1.5 text-xs text-[#059669] font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>
              {isEbook
                ? `Sample eBook Spread #${currentIndex + 1} (${ebookPages || '35+ Pages'})`
                : `Verified Cloud Folder #${currentIndex + 1}`}
            </span>
          </div>
          <p className="text-xs text-slate-600 font-medium">
            {captions[currentIndex % captions.length]}
          </p>
        </div>
      </div>

      {/* Thumbnail Strip */}
      {slides.length > 1 && (
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          {slides.map((imgUrl, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              className={`relative w-24 rounded-xl overflow-hidden border-2 shrink-0 transition-colors duration-150 bg-[#F8FAFC] cursor-pointer ${
                currentIndex === idx
                  ? 'border-[#059669]'
                  : 'border-[#E2E8F0] opacity-75 hover:opacity-100'
              }`}
            >
              <ProductImage
                src={imgUrl}
                alt={`Preview thumbnail ${idx + 1}`}
                className="w-full h-auto object-contain block rounded-lg"
              />
            </button>
          ))}
        </div>
      )}

      {/* 4 High-Trust Indian Checkout & Licensing Assurances */}
      <div className="pt-4 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A]">
          <Zap className="w-4 h-4 text-[#059669] shrink-0" />
          <div>
            <p className="font-bold">
              {isEbook ? 'Instant PDF Download' : 'Instant Drive Access'}
            </p>
            <p className="text-[11px] text-slate-600">
              {isEbook
                ? 'High-resolution PDF eBook unlocked immediately after checkout'
                : 'Direct Google Drive download link unlocked immediately'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A]">
          <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0" />
          <div>
            <p className="font-bold">Safe UPI Pay (GPay, PhonePe, Paytm, BHIM)</p>
            <p className="text-[11px] text-slate-600">
              Direct checkout redirect via CredibleEarning
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A]">
          <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
          <div>
            <p className="font-bold">
              {isEbook
                ? `${ebookPages || '35+ Pages'} · ${ebookLanguage || 'Hinglish'}`
                : 'Lifetime Pack'}
            </p>
            <p className="text-[11px] text-slate-600">
              One-time payment in ₹ · Read or access on any Android phone
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A]">
          <Award className="w-4 h-4 text-[#E11D48] shrink-0" />
          <div>
            <p className="font-bold">Resell & Keep 100% Profit</p>
            <p className="text-[11px] text-slate-600">
              Commercial / PLR Rights included on eligible digital packs
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
