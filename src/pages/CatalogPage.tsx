import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, PlayCircle, BookOpen } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { isEbookCategory, parseDemoReelClips } from '../types';
import { ProductCard } from '../components/ProductCard';
import { RealProductPreviewsSection } from '../components/ProductMedia';
import { ProductSuggestionBox } from '../components/ProductSuggestionBox';
import { SeoHead } from '../components/SeoHead';

const PRIMARY_CATALOG_TABS = [
  { label: 'All Categories', value: 'all' },
  { label: 'Reels Bundles', value: 'Reels Bundles' },
  { label: 'eBooks & Guides', value: 'eBooks & Guides' },
  { label: 'Creator Assets & Templates', value: 'Creator Assets & Templates' },
];

export function CatalogPage() {
  const { publishedProducts, categories } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCat = searchParams.get('category') || 'all';
  const initialQuery = searchParams.get('q') || '';
  const isVideoPreviewMode = searchParams.get('preview') === 'video';

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCat);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [sortBy, setSortBy] = useState<
    'featured' | 'price-asc' | 'price-desc' | 'discount'
  >('featured');

  useEffect(() => {
    const qParam = searchParams.get('q');
    if (qParam !== null) {
      setSearchQuery(qParam);
    }
    const catParam = searchParams.get('category');
    if (catParam !== null) {
      setSelectedCategory(catParam);
    } else if (!searchParams.get('preview')) {
      setSelectedCategory('all');
    }
  }, [searchParams]);

  const filterTabs = useMemo(() => {
    const base = [...PRIMARY_CATALOG_TABS];
    categories.forEach((cat) => {
      if (!base.some((b) => b.value.toLowerCase() === cat.name.toLowerCase())) {
        base.push({ label: cat.name, value: cat.name });
      }
    });
    return base;
  }, [categories]);

  const handleCategoryChange = (catName: string) => {
    setSelectedCategory(catName);
    if (catName === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ category: catName });
    }
  };

  const filteredAndSorted = useMemo(() => {
    const list = publishedProducts.filter((product) => {
      let matchesCat = selectedCategory === 'all';
      if (!matchesCat) {
        if (selectedCategory.toLowerCase().includes('ebook')) {
          matchesCat =
            product.category.toLowerCase() === 'ebooks & guides' ||
            isEbookCategory(product.category);
        } else if (selectedCategory.toLowerCase() === 'reels bundles') {
          matchesCat =
            product.category.toLowerCase().includes('reels') ||
            product.category.toLowerCase().includes('stories');
        } else if (
          selectedCategory.toLowerCase() === 'creator assets & templates'
        ) {
          matchesCat =
            product.category.toLowerCase().includes('creator') ||
            product.category.toLowerCase().includes('template') ||
            product.category.toLowerCase().includes('ui kit') ||
            product.category.toLowerCase().includes('reseller');
        } else {
          matchesCat =
            product.category.toLowerCase() === selectedCategory.toLowerCase() ||
            product.slug.toLowerCase() === selectedCategory.toLowerCase();
        }
      }

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        product.title.toLowerCase().includes(q) ||
        product.shortDescription.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.fileFormat.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'discount') return b.discountPercent - a.discountPercent;
      return Number(b.featured) - Number(a.featured);
    });
  }, [publishedProducts, selectedCategory, searchQuery, sortBy]);

  const videoBundles = publishedProducts.filter(
    (p) => parseDemoReelClips(p.demoReels, p.demoVideoUrl).length > 0
  );

  return (
    <>
      <SeoHead
        title="All Digital Bundles, PDF eBooks & AI Reels Vault (Starting ₹49) | NOVA PRODUCTS"
        description="Browse all 1080p/4K No-Watermark AI Reels bundles, Hinglish Creator PDF eBooks, 3D Cartoon Moral Story packs, and Master Reseller Vaults at NOVA PRODUCTS."
        canonicalPath="/catalog"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* Page Header */}
        <div className="border-b border-[#E2E8F0] pb-6 mb-7">
          <div className="flex items-center gap-2 text-xs font-bold text-[#E11D48] mb-1.5">
            <span>NOVA PRODUCTS Vault</span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-600 font-semibold">
              {publishedProducts.length} Active Products & eBooks in ₹
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight mb-2">
            {isVideoPreviewMode
              ? 'Live Bundle Video Previews & Catalogue'
              : selectedCategory !== 'all'
              ? `${selectedCategory} Collection`
              : 'All Reels Bundles, PDF eBooks & Creator Assets'}
          </h1>
          <p className="text-xs sm:text-base text-slate-600 max-w-2xl">
            Browse verified 1080p/4K AI Reels bundles, step-by-step Hinglish PDF eBooks, and creator assets with instant delivery after CredibleEarning checkout.
          </p>
        </div>

        {/* Optional Live Video Preview Showcase when user taps "Preview" */}
        {isVideoPreviewMode && videoBundles.length > 0 && (
          <div className="mb-10 space-y-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <PlayCircle className="w-5 h-5 text-[#E11D48]" />
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F172A]">
                  Watch Sample 1080p/4K Reels Previews
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="text-xs font-bold text-[#E11D48] hover:underline cursor-pointer"
              >
                Show Standard Grid
              </button>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {videoBundles.slice(0, 2).map((vb) => (
                <div key={vb.id} className="space-y-2.5">
                  <RealProductPreviewsSection
                    clips={parseDemoReelClips(vb.demoReels, vb.demoVideoUrl)}
                    posterUrl={vb.coverImage}
                  />
                  <p className="text-xs font-extrabold text-[#0F172A] truncate px-1">
                    {vb.title} — ₹{vb.price} (-{vb.discountPercent}% OFF)
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Search & Sort Controls */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 3D Moral Reels, Hinglish eBooks, Snake AI..."
              aria-label="Search catalogue"
              className="w-full min-h-[44px] pl-10 pr-4 py-2.5 text-sm bg-white border border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#0F172A] transition-colors duration-150"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="w-4 h-4 text-slate-500 shrink-0" />
            <label
              htmlFor="catalog-sort"
              className="text-xs font-semibold text-slate-600 whitespace-nowrap"
            >
              Sort by:
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'discount'
                )
              }
              className="min-h-[44px] px-3.5 py-2 text-xs font-bold bg-white border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
            >
              <option value="featured">Best-Selling Products</option>
              <option value="price-asc">Price: Low to High (₹)</option>
              <option value="price-desc">Price: High to Low (₹)</option>
              <option value="discount">Biggest Discount (%)</option>
            </select>
          </div>
        </div>

        {/* Crisp Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-7">
          {filterTabs.map((tab) => {
            const isSelected =
              selectedCategory.toLowerCase() === tab.value.toLowerCase();
            const isEbookTab = tab.value === 'eBooks & Guides';
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => handleCategoryChange(tab.value)}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold border transition-colors duration-150 whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? 'bg-[#E11D48] border-[#E11D48] text-white'
                    : 'bg-white border-[#E2E8F0] text-slate-700 hover:border-slate-300 hover:text-[#0F172A]'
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

        {/* Product Grid */}
        {filteredAndSorted.length === 0 ? (
          <div className="space-y-6">
            <div className="border border-[#E2E8F0] rounded-2xl p-8 text-center bg-white">
              <h2 className="text-base font-bold text-[#0F172A] mb-1">
                No products or eBooks matched your filter{searchQuery ? ` for "${searchQuery}"` : ''}
              </h2>
              <p className="text-sm text-slate-600 mb-4">
                Reset your search keywords below or submit a quick suggestion and we’ll try to add it to NOVA PRODUCTS!
              </p>
              <button
                type="button"
                onClick={() => {
                  handleCategoryChange('all');
                  setSearchQuery('');
                }}
                className="min-h-[42px] px-5 py-2 rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] text-xs font-bold hover:border-slate-300 transition-colors duration-150 cursor-pointer"
              >
                Show All Products
              </button>
            </div>
            <ProductSuggestionBox initialRequestedTitle={searchQuery} compact />
          </div>
        ) : (
          <div className="space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAndSorted.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <ProductSuggestionBox compact />
          </div>
        )}
      </div>
    </>
  );
}
