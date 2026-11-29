import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Zap,
  ShieldCheck,
  FolderCheck,
  Award,
  CheckCircle2,
  Flame,
  Star,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, formatINRShort, isEbookCategory } from '../types';
import { HERO_BANNER_IMAGE } from '../data/defaultCatalog';
import { ProductCard } from '../components/ProductCard';
import { ProductImage } from '../components/ProductMedia';
import { DriveProofCarousel } from '../components/DriveProofCarousel';
import { ProductSuggestionBox } from '../components/ProductSuggestionBox';
import { SeoHead } from '../components/SeoHead';

const PRIMARY_HOME_TABS = [
  { label: 'All Products', value: 'all' },
  { label: 'Reels Bundles', value: 'Reels Bundles' },
  { label: 'eBooks & Guides', value: 'eBooks & Guides' },
  { label: 'Creator Assets & Templates', value: 'Creator Assets & Templates' },
];

export function HomePage() {
  const { publishedProducts, categories, homeSeo } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filterTabs = useMemo(() => {
    const base = [...PRIMARY_HOME_TABS];
    categories.forEach((cat) => {
      if (
        !base.some(
          (b) => b.value.toLowerCase() === cat.name.toLowerCase()
        )
      ) {
        base.push({ label: cat.name, value: cat.name });
      }
    });
    return base;
  }, [categories]);

  const filteredProducts = useMemo(() => {
    return publishedProducts.filter((product) => {
      let matchesCategory = selectedCategory === 'all';
      if (!matchesCategory) {
        if (selectedCategory === 'eBooks & Guides') {
          matchesCategory =
            product.category.toLowerCase() === 'ebooks & guides' ||
            isEbookCategory(product.category);
        } else if (selectedCategory === 'Reels Bundles') {
          matchesCategory =
            product.category.toLowerCase().includes('reels') ||
            product.category.toLowerCase().includes('stories');
        } else if (selectedCategory === 'Creator Assets & Templates') {
          matchesCategory =
            product.category.toLowerCase().includes('creator') ||
            product.category.toLowerCase().includes('template') ||
            product.category.toLowerCase().includes('ui kit') ||
            product.category.toLowerCase().includes('reseller');
        } else {
          matchesCategory =
            product.category.toLowerCase() === selectedCategory.toLowerCase();
        }
      }

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        product.title.toLowerCase().includes(q) ||
        product.shortDescription.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.fileFormat.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [publishedProducts, selectedCategory, searchQuery]);

  const featuredPrimary =
    publishedProducts.find((p) => p.featured) || publishedProducts[0];

  const homeJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: homeSeo.metaTitle,
    description: homeSeo.metaDescription,
    numberOfItems: publishedProducts.length,
    itemListElement: publishedProducts.slice(0, 6).map((prod, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      url: `${typeof window !== 'undefined' ? window.location.origin : ''}/product/${prod.slug}`,
      name: prod.title,
    })),
  };

  return (
    <>
      <SeoHead
        title={homeSeo.metaTitle}
        description={homeSeo.metaDescription}
        keywords={homeSeo.focusKeywords}
        canonicalPath={homeSeo.canonicalSlug || '/'}
        ogImage={homeSeo.ogImage || HERO_BANNER_IMAGE}
        jsonLd={homeJsonLd}
      />

      {/* Top Slim Promotional Strip */}
      <div className="bg-slate-950 text-white px-4 py-2 text-center text-xs font-bold border-b border-slate-800">
        <span className="text-rose-400">🔥 FLASH SALE LIVE:</span> Up to 76% OFF All AI Reels, PDF eBooks & Creator Bundles · Instant Delivery · Direct CredibleEarning Checkout
      </div>

      {/* Section 1: High-Converting Indian Storefront Hero */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-rose-50/40 via-white to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="flex items-center flex-wrap gap-2 text-xs font-bold text-emerald-700 mb-3">
                <span>India’s #1 Viral Reels, eBooks & Digital Vault</span>
                <span aria-hidden="true">·</span>
                <span>★ 4.9/5 Verified Creator Rating</span>
              </div>

              <h1
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.12] mb-4"
                style={{ textWrap: 'balance' }}
              >
                Launch viral channels & master digital products for 100% profit.
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6 max-w-xl">
                Get ready-to-upload 3D Cartoon Moral Story Reels, Hinglish Creator PDF eBooks, Snake Ulti Duniya AI Reels, and Reseller Vaults starting at just{' '}
                <strong className="text-slate-900 font-mono-tabular">₹49</strong> with instant Google Drive & PDF download access.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-7">
                {featuredPrimary ? (
                  <Link
                    to={`/product/${featuredPrimary.slug}`}
                    className="min-h-[50px] px-6 py-3 rounded-xl bg-rose-600 text-white text-sm font-extrabold hover:bg-rose-700 transition-colors inline-flex items-center justify-center gap-2 shadow-md shadow-rose-600/20"
                  >
                    <Zap className="w-4 h-4 fill-white" />
                    <span>
                      Grab Flagship Bundle — {formatINRShort(featuredPrimary.price)} (Save{' '}
                      {featuredPrimary.discountPercent}%)
                    </span>
                  </Link>
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('eBooks & Guides');
                    const el = document.getElementById('featured-catalog');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="min-h-[50px] px-5 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-bold hover:border-slate-900 transition-colors inline-flex items-center justify-center gap-2"
                >
                  <BookOpen className="w-4 h-4 text-rose-600" />
                  <span>Explore PDF eBooks (From ₹49)</span>
                </button>
              </div>

              {/* 4 High-Trust Assurances Strip */}
              <div className="pt-5 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                  <FolderCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Instant Drive & PDF</span>
                </div>
                <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Safe UPI Pay</span>
                </div>
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Lifetime Pack</span>
                </div>
                <div className="flex items-center gap-1.5 font-bold text-rose-700">
                  <Award className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Licensed PLR & Guides</span>
                </div>
              </div>
            </div>

            {/* Right Visual Showcase Column */}
            <div className="lg:col-span-6 flex flex-col">
              <div className="relative flex-1 rounded-2xl overflow-hidden border-2 border-slate-900 bg-slate-950 aspect-16/9 lg:aspect-auto">
                <ProductImage
                  src={featuredPrimary?.coverImage || HERO_BANNER_IMAGE}
                  alt={featuredPrimary?.title || 'NOVA PRODUCTS Flagship Reels Bundle'}
                  category="Best-Selling Bundle"
                  className="w-full h-full object-cover"
                />
                {featuredPrimary && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/75 to-transparent p-5 sm:p-6 text-white">
                    <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                      <span className="font-bold text-emerald-400">
                        {featuredPrimary.qualityBadge} · ★ {featuredPrimary.rating.toFixed(1)} ({featuredPrimary.reviewCount})
                      </span>
                      <span className="bg-rose-600 text-white font-mono-tabular font-extrabold px-2.5 py-0.5 rounded-md">
                        -{featuredPrimary.discountPercent}% OFF
                      </span>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base sm:text-lg font-extrabold text-white line-clamp-1">
                          {featuredPrimary.title}
                        </h2>
                        <div className="flex items-baseline gap-2 font-mono-tabular mt-0.5">
                          <span className="text-lg font-extrabold text-emerald-400">
                            {formatINR(featuredPrimary.price)}
                          </span>
                          <span className="text-xs text-slate-400 line-through">
                            MRP {formatINR(featuredPrimary.originalPrice)}
                          </span>
                          <span className="text-xs text-rose-300">
                            · Only {featuredPrimary.stockLeft} left
                          </span>
                        </div>
                      </div>
                      <Link
                        to={`/product/${featuredPrimary.slug}`}
                        className="min-h-[42px] px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-extrabold hover:bg-rose-500 transition-colors inline-flex items-center justify-center gap-1 whitespace-nowrap self-start sm:self-auto"
                      >
                        <Flame className="w-3.5 h-3.5 fill-white" />
                        <span>Unlock Deal</span>
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Search, Primary Category Filter Tabs (Reels Bundles, eBooks & Guides, Creator Assets) & Product Grid */}
      <section id="featured-catalog" className="py-10 md:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-7">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-rose-600 mb-1.5">
                <span>01. Instant Google Drive & PDF eBook Vault</span>
                <span aria-hidden="true">·</span>
                <span>Tap Any Product to Unlock 10-Min Extra Flash Discount</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Reels Bundles, PDF eBooks & Creator Assets
              </h2>
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Moral Reels, Hinglish eBook, Snake AI..."
                aria-label="Search digital bundles and eBooks"
                className="w-full min-h-[44px] pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-rose-500 transition-colors"
              />
            </div>
          </div>

          {/* Primary Category Filter Tabs: All Products, Reels Bundles, eBooks & Guides, Creator Assets & Templates */}
          <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-7">
            {filterTabs.map((tab) => {
              const isSelected =
                selectedCategory.toLowerCase() === tab.value.toLowerCase();
              const isEbookTab = tab.value === 'eBooks & Guides';
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setSelectedCategory(tab.value)}
                  className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
                  }`}
                >
                  {isEbookTab && <BookOpen className="w-3.5 h-3.5" />}
                  <span>
                    {tab.label}
                    {tab.value === 'all' ? ` (${publishedProducts.length})` : ''}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Responsive Product Grid (2-col on tablet, 3-col on desktop) */}
          {filteredProducts.length === 0 ? (
            <div className="space-y-6">
              <div className="border border-slate-200 rounded-2xl p-8 text-center bg-slate-50/50">
                <p className="text-base font-bold text-slate-900 mb-1">
                  No matching digital products or eBooks found{searchQuery ? ` for "${searchQuery}"` : ''}
                </p>
                <p className="text-sm text-slate-600 mb-4">
                  Reset your search below or tell us what bundle/eBook you want and we’ll try to add it to NOVA PRODUCTS!
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all');
                    setSearchQuery('');
                  }}
                  className="min-h-[42px] px-5 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-xs font-bold hover:border-slate-900 transition-colors"
                >
                  Reset Catalog Filters
                </button>
              </div>
              <ProductSuggestionBox initialRequestedTitle={searchQuery} compact />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section 3: Verified Google Drive Delivery Proof & Buyer Reviews */}
      <section className="py-12 md:py-16 border-t border-slate-200 bg-slate-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7">
              <DriveProofCarousel />
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="border border-slate-200 rounded-2xl p-6 bg-white space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>★★★★★ 4.9/5 Average Rating from Verified Indian Buyers</span>
                </div>
                <h3 className="font-display text-xl font-extrabold text-slate-900">
                  Verified Indian Creator Feedback
                </h3>

                <div className="space-y-3.5 text-xs sm:text-sm text-slate-700">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">Rohan Verma</span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Verified Purchase
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="font-medium text-slate-800">
                      “Instant Drive link mila, 4K quality mast hai! Got the 2000+ 3D Cartoon Moral Story Reels link right after UPI checkout.”
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">Sneha Kulkarni</span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Verified Purchase
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="font-medium text-slate-800">
                      “₹49 me best eBook hai, sab step-by-step Hinglish me samjhaya hai! Perfect for beginners using an Android phone.”
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">Aman Sharma</span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Verified Purchase
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="font-medium text-slate-800">
                      “The 500+ Snake Ulti Duniya pack & Reseller Vault helped me launch my own Instagram page. Genuine Google Drive folders!”
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Request a Bundle / eBook Suggestion Box (Above Resell Transparency Disclaimer) */}
      <section id="request-product" className="py-10 md:py-12 border-t border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <ProductSuggestionBox />
        </div>
      </section>

      {/* Section 5: Homepage Bottom Transparency & Resell Disclaimer (Just Above Footer) */}
      <section className="py-10 border-t border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center gap-5">
            <div className="w-11 h-11 rounded-xl bg-emerald-100/80 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center flex-wrap gap-2">
                <h2 className="font-display text-base sm:text-lg font-extrabold text-slate-900">
                  How NOVA PRODUCTS Works & Resell Transparency
                </h2>
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100/80 px-2.5 py-0.5 rounded-md">
                  Licensed PLR & Original Creator Guides
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                NOVA PRODUCTS offers both original creator guides and verified digital assets, eBooks, reel bundles, and creator packs acquired with valid Resell / PLR Rights from original creators and stores, making them accessible at affordable prices for Indian creators. Full credit always goes to the original creators.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
