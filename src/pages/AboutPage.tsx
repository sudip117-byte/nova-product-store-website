import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Smartphone, ShieldCheck, Globe } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { HERO_BANNER_IMAGE } from '../data/defaultCatalog';
import { ProductImage } from '../components/ProductMedia';

export function AboutPage() {
  return (
    <>
      <SeoHead
        title="About NOVA PRODUCTS — Curated Digital Products Marketplace"
        description="Learn how NOVA PRODUCTS crafts architectural UI kits, modular productivity systems, and 3D assets with instant CredibleEarning checkout."
        canonicalPath="/about"
        ogImage={HERO_BANNER_IMAGE}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pb-14 border-b border-slate-200">
          <div className="lg:col-span-6">
            <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 mb-3">
              <span>About NOVA PRODUCTS</span>
              <span aria-hidden="true">·</span>
              <span>Digital Asset Foundry</span>
            </div>
            <h1
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight leading-[1.14] mb-5"
              style={{ textWrap: 'balance' }}
            >
              Built to make premium digital tools accessible from anywhere.
            </h1>
            <p className="text-base text-slate-600 leading-relaxed mb-6">
              NOVA PRODUCTS was founded on a clear principle: creators, solo entrepreneurs, and developers shouldn’t have to start from a blank screen. Every asset in our catalog is engineered to production standards, thoroughly documented, and ready to launch.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/catalog"
                className="min-h-[46px] px-6 py-3 rounded-xl bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700 transition-colors inline-flex items-center gap-2"
              >
                <span>Browse the Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/setup-guide"
                className="min-h-[46px] px-5 py-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:border-slate-300 transition-colors inline-flex items-center"
              >
                Read Android Owner Guide
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-16/9 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              <ProductImage
                src={HERO_BANNER_IMAGE}
                alt="NOVA PRODUCTS Studio Workspace"
                category="Studio Philosophy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Core Pillars */}
        <div className="py-14 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="border border-slate-200 rounded-2xl p-6 bg-white">
            <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600 mb-4">
              <Smartphone className="w-5 h-5" />
            </div>
            <h2 className="text-base font-semibold text-slate-900 mb-2">
              01. Mobile-First Management
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Our entire storefront and Admin Studio are optimized for Android phones. Store owners can add new products, upload cover photos from their phone gallery, and update prices without writing a single line of code.
            </p>
          </div>

          <div className="border border-slate-200 rounded-2xl p-6 bg-white">
            <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600 mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="text-base font-semibold text-slate-900 mb-2">
              02. Verified CredibleEarning Links
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Each product connects to its own individual CredibleEarning checkout URL, ensuring smooth payment processing and immediate delivery for customers worldwide.
            </p>
          </div>

          <div className="border border-slate-200 rounded-2xl p-6 bg-white">
            <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600 mb-4">
              <Globe className="w-5 h-5" />
            </div>
            <h2 className="text-base font-semibold text-slate-900 mb-2">
              03. Search-Engine Ready Architecture
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              With clean URL slugs, Schema.org Product JSON-LD structured data, canonical tags, and a dynamic XML sitemap, every product page is structured cleanly for search engine indexing.
            </p>
          </div>
        </div>

        {/* Quality Checklist */}
        <div className="border border-slate-200 rounded-2xl p-6 sm:p-8 bg-slate-50/60">
          <h2 className="font-display text-xl font-bold text-slate-900 mb-4">
            Every NOVA PRODUCTS Release Guarantees:
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm text-slate-700">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" />
              <span>Tested, production-grade files with zero placeholder fluff</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" />
              <span>Interactive demo video preview before checkout</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" />
              <span>Commercial license for client and personal projects</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" />
              <span>Step-by-step documentation included with every download</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
