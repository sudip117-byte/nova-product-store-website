import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Play,
  Image as ImageIcon,
  Share2,
  Edit3,
  Zap,
  Flame,
  Star,
  ShoppingCart,
  ShieldCheck,
  FolderCheck,
  Award,
  MessageCircle,
  BookOpen,
  Sparkles,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  formatINR,
  formatINRShort,
  isEbookCategory,
  parseBuyerReview,
  generateRealisticIndianReviews,
} from '../types';
import { ProductImage, DemoVideoPlayer } from '../components/ProductMedia';
import { DriveProofCarousel } from '../components/DriveProofCarousel';
import { ProductCard } from '../components/ProductCard';
import { SeoHead } from '../components/SeoHead';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const {
    products,
    publishedProducts,
    isAdmin,
    addToCart,
    homeSeo,
    trackProductView,
    trackCheckoutClick,
  } = useStore();

  const product = useMemo(() => {
    const sourceList = isAdmin ? products : publishedProducts;
    return sourceList.find((p) => p.slug === slug || p.id === slug);
  }, [products, publishedProducts, isAdmin, slug]);

  const [activeMediaTab, setActiveMediaTab] = useState<'gallery' | 'video'>('gallery');
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [copiedLink, setCopiedLink] = useState(false);

  // 10-Minute Urgency Countdown Timer (600 seconds) reset/triggered whenever a user taps any bundle or eBook
  const [secondsLeft, setSecondsLeft] = useState<number>(600);
  const [timerExtended, setTimerExtended] = useState<boolean>(false);

  // Selected Checkout Order Bump IDs
  const [selectedBumpIds, setSelectedBumpIds] = useState<string[]>([]);

  useEffect(() => {
    setSecondsLeft(600);
    setTimerExtended(false);
    setSelectedBumpIds([]);
    setSelectedImageIndex(0);
    setActiveMediaTab('gallery');
  }, [slug]);

  useEffect(() => {
    if (product?.id) {
      trackProductView(product);
    }
  }, [product?.id, trackProductView]);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerExtended(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [slug]);

  const formattedCountdown = useMemo(() => {
    const mins = Math.floor(secondsLeft / 60);
    const secs = secondsLeft % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, [secondsLeft]);

  // Order Bump Candidates (2-3 related bundles/eBooks configured as Order Bumps)
  const orderBumpBundles = useMemo(() => {
    if (!product) return [];
    const explicitBumps = publishedProducts.filter(
      (p) => p.id !== product.id && p.isOrderBump
    );
    if (explicitBumps.length >= 2) return explicitBumps.slice(0, 3);
    return publishedProducts.filter((p) => p.id !== product.id).slice(0, 3);
  }, [publishedProducts, product]);

  // "You May Also Like" 2-column grid items
  const recommendedBundles = useMemo(() => {
    if (!product) return [];
    const recs = publishedProducts.filter(
      (p) => p.id !== product.id && p.isRecommended
    );
    return (
      recs.length > 0 ? recs : publishedProducts.filter((p) => p.id !== product.id)
    ).slice(0, 4);
  }, [publishedProducts, product]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <SeoHead
          title="Product Not Found | NOVA PRODUCTS"
          description="The requested digital product or eBook could not be found in the NOVA PRODUCTS catalog."
          canonicalPath="/catalog"
        />
        <h1 className="font-display text-2xl font-bold text-slate-900 mb-2">
          Digital Product Not Found
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          This release may have been moved, renamed, or unpublished by the administrator.
        </p>
        <Link
          to="/catalog"
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Products
        </Link>
      </div>
    );
  }

  const isEbook = isEbookCategory(product.category);
  const hasOriginalCredit = Boolean(
    product.originalCredit && product.originalCredit.trim().length > 0
  );

  const parsedReviews = useMemo(() => {
    const rawList =
      product.buyerReviews && product.buyerReviews.length > 0
        ? product.buyerReviews
        : generateRealisticIndianReviews(isEbook);
    return rawList.map(parseBuyerReview);
  }, [product.buyerReviews, isEbook]);

  const toggleOrderBump = (bumpId: string) => {
    setSelectedBumpIds((prev) =>
      prev.includes(bumpId) ? prev.filter((id) => id !== bumpId) : [...prev, bumpId]
    );
  };

  const selectedBumpProducts = orderBumpBundles.filter((b) =>
    selectedBumpIds.includes(b.id)
  );

  const addonsTotalINR = selectedBumpProducts.reduce(
    (sum, b) => sum + (b.orderBumpPrice || b.price),
    0
  );
  const addonsOriginalINR = selectedBumpProducts.reduce(
    (sum, b) => sum + b.originalPrice,
    0
  );

  const finalTotalPrice = product.price + addonsTotalINR;
  const finalOriginalPrice = product.originalPrice + addonsOriginalINR;
  const finalTotalSavings = Math.max(0, finalOriginalPrice - finalTotalPrice);
  const finalDiscountPercent =
    finalOriginalPrice > finalTotalPrice
      ? Math.round(((finalOriginalPrice - finalTotalPrice) / finalOriginalPrice) * 100)
      : product.discountPercent;

  // Direct CredibleEarning checkout URL:
  // - If no Order Bump add-on is checked -> redirect directly to product.checkoutUrl (Credibleearning Single Product URL)
  // - If an Order Bump add-on is checked and product.comboCheckoutUrl is provided -> redirect directly to product.comboCheckoutUrl (Credibleearning Combo/Bundle URL)
  // - Otherwise redirect directly to product.checkoutUrl
  const directCredibleEarningUrl = useMemo(() => {
    if (
      selectedBumpProducts.length > 0 &&
      product.comboCheckoutUrl &&
      product.comboCheckoutUrl.trim().length > 0
    ) {
      return product.comboCheckoutUrl.trim();
    }
    return product.checkoutUrl;
  }, [product.checkoutUrl, product.comboCheckoutUrl, selectedBumpProducts.length]);

  const handleAddBundleAndBumpsToCart = () => {
    addToCart(product, { openDrawer: true });
    selectedBumpProducts.forEach((bump) => {
      addToCart(bump, {
        isBumpAddon: true,
        customUnitPrice: bump.orderBumpPrice || bump.price,
        openDrawer: true,
      });
    });
  };

  const gallery =
    product.galleryImages && product.galleryImages.length > 0
      ? product.galleryImages
      : [product.coverImage];
  const currentGalleryImage = gallery[selectedImageIndex] || product.coverImage;

  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://ais-pre-efl6ueyluods7cyvj2xan6-999734628244.asia-east1.run.app';
  const productUrl = `${origin}/product/${product.slug}`;

  // Schema.org Product + AggregateRating + Review + Offer (INR) Structured Data (JSON-LD)
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': isEbook ? 'Book' : 'Product',
    name: product.title,
    description: product.seoDescription || product.shortDescription,
    image: gallery.map((img) =>
      img.startsWith('http') || img.startsWith('data:') ? img : `${origin}${img}`
    ),
    sku: product.id,
    category: product.category,
    brand: {
      '@type': 'Brand',
      name: 'NOVA PRODUCTS',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: product.rating.toFixed(1),
      reviewCount: String(product.reviewCount || 142),
      bestRating: '5',
      worstRating: '1',
    },
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: 'INR',
      price: product.price.toFixed(2),
      availability: 'https://schema.org/InStock',
      seller: {
        '@type': 'Organization',
        name: 'NOVA PRODUCTS',
      },
    },
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(productUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Fallback
    }
  };

  const whatsappUrl = `https://wa.me/${
    homeSeo.whatsappNumber || '919876543210'
  }?text=${encodeURIComponent(
    `Hi NOVA PRODUCTS! I want to buy "${product.title}" (${formatINRShort(
      finalTotalPrice
    )}). Please help with instant access.`
  )}`;

  return (
    <>
      <SeoHead
        title={product.seoTitle || `${product.title} | NOVA PRODUCTS`}
        description={product.seoDescription || product.shortDescription}
        keywords={product.focusKeywords}
        canonicalPath={`/product/${product.slug}`}
        ogImage={product.ogImage || product.coverImage}
        ogType="product"
        jsonLd={productJsonLd}
      />

      {/* 10-Minute Flash Urgency Countdown Banner at Top of Product View */}
      <div className="bg-slate-950 text-white border-b border-rose-500/30 px-4 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-bold">
            <Flame className="w-4 h-4 text-rose-500 fill-rose-500 shrink-0" />
            {timerExtended ? (
              <span>
                Last Chance Extended — Extra {finalDiscountPercent}% Flash Discount Still Active!
              </span>
            ) : (
              <span>
                🔥 Special Flash Offer Ends in{' '}
                <span className="font-mono-tabular text-rose-400 underline underline-offset-4">
                  {formattedCountdown}
                </span>{' '}
                — Extra Discount Unlocked!
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-[11px] font-mono-tabular text-emerald-400 font-semibold">
            <span>SAVE {finalDiscountPercent}% TODAY</span>
            <span aria-hidden="true">·</span>
            <span>YOU SAVE {formatINRShort(finalTotalSavings)}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
        {/* Top Breadcrumb & Admin Quick-Edit */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Link
              to="/catalog"
              className="hover:text-rose-600 inline-flex items-center gap-1 font-semibold"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Products
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              to={`/catalog?category=${encodeURIComponent(product.category)}`}
              className="text-slate-800 font-semibold hover:text-rose-600"
            >
              {product.category}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-slate-600 truncate max-w-[180px] sm:max-w-xs">
              {product.title}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:border-slate-300 inline-flex items-center gap-1.5"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copiedLink ? 'Link Copied' : 'Share'}</span>
            </button>
            {isAdmin && (
              <Link
                to={`/admin?edit=${product.id}`}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 inline-flex items-center gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit in Admin</span>
              </Link>
            )}
          </div>
        </div>

        {/* Main 2-Column Contiguous PDP Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left 7 Columns: Cover / eBook Vertical Showcase, Demo Video Preview, Inside eBook / Drive Proof Carousel, Description, Original Creator Credit Box & Verified Indian Buyer Reviews */}
          <div className="lg:col-span-7 space-y-6">
            {/* Media Mode Switcher (Gallery vs Demo Video Preview) */}
            {product.demoVideoUrl && (
              <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => setActiveMediaTab('gallery')}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                    activeMediaTab === 'gallery'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>
                    {isEbook ? 'eBook Cover & Sample Pages' : 'Bundle Cover & Gallery'} ({gallery.length})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMediaTab('video')}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                    activeMediaTab === 'video'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Watch Live Video Preview</span>
                </button>
              </div>
            )}

            {/* Primary Viewport: Floating Vertical/A4 Book Cover OR Floating 4:3 Bundle Cover with Synchronized Dynamic Shadow */}
            {activeMediaTab === 'video' && product.demoVideoUrl ? (
              <DemoVideoPlayer
                videoUrl={product.demoVideoUrl}
                posterUrl={product.coverImage}
                title={product.title}
              />
            ) : isEbook && selectedImageIndex === 0 ? (
              <div className="relative aspect-4/3 w-full rounded-2xl overflow-hidden border border-slate-200 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 flex flex-col items-center justify-center p-5 sm:p-7">
                <div className="animate-nova-float relative h-[86%] aspect-3/4 rounded-xl overflow-hidden shadow-2xl border border-white/20 bg-slate-950 z-10">
                  <ProductImage
                    src={currentGalleryImage}
                    alt={product.title}
                    category={product.category}
                    className="w-full h-full object-cover"
                  />
                </div>
                {/* Soft Dynamic Shadow Underneath that Scales Subtly as the Cover Floats */}
                <div
                  aria-hidden="true"
                  className="animate-nova-float-shadow w-36 sm:w-44 h-3.5 rounded-full bg-black/75 blur-md -mt-1 pointer-events-none"
                />
                <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2 z-20">
                  <span className="bg-rose-600 text-white text-xs font-extrabold font-mono-tabular px-3 py-1 rounded-lg shadow-sm">
                    SAVE {product.discountPercent}%
                  </span>
                  <span className="bg-slate-950/90 text-white text-xs font-bold px-3 py-1 rounded-lg">
                    PDF E-BOOK
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 z-20">
                  <span className="bg-emerald-950/90 text-emerald-300 text-xs font-bold px-3 py-1 rounded-lg">
                    Instant PDF Download
                  </span>
                  <span className="bg-slate-900/90 text-amber-300 text-xs font-bold px-3 py-1 rounded-lg">
                    {product.ebookPages || '35+ Pages'} · {product.ebookLanguage || 'Hinglish / English'}
                  </span>
                </div>
              </div>
            ) : (
              <div className="relative aspect-4/3 w-full rounded-2xl overflow-hidden border border-slate-200 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 flex flex-col items-center justify-center p-3 sm:p-4">
                <div className="animate-nova-float relative w-full h-[92%] rounded-xl overflow-hidden shadow-2xl border border-white/15 bg-slate-950 z-10">
                  <ProductImage
                    src={currentGalleryImage}
                    alt={product.title}
                    category={product.category}
                    className="w-full h-full object-cover"
                  />
                </div>
                {/* Soft Dynamic Shadow Underneath that Scales Subtly as the Bundle Cover Floats */}
                <div
                  aria-hidden="true"
                  className="animate-nova-float-shadow w-3/4 h-3.5 rounded-full bg-black/75 blur-md -mt-1 pointer-events-none"
                />
                <div className="absolute top-5 left-5 flex items-center gap-2 z-20">
                  <span className="bg-rose-600 text-white text-xs font-extrabold font-mono-tabular px-3 py-1 rounded-lg shadow-sm">
                    SAVE {product.discountPercent}%
                  </span>
                  <span className="bg-slate-950/85 text-white text-xs font-bold px-3 py-1 rounded-lg">
                    {isEbook ? 'PDF E-BOOK' : product.qualityBadge}
                  </span>
                </div>
              </div>
            )}

            {/* Thumbnail Selector Strip */}
            {gallery.length > 1 && activeMediaTab === 'gallery' && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`relative w-20 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                      selectedImageIndex === idx
                        ? 'border-rose-600 ring-2 ring-rose-600/20'
                        : 'border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <ProductImage
                      src={imgUrl}
                      alt={`${product.title} preview ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Inline Demo Video Preview Trigger */}
            {product.demoVideoUrl && activeMediaTab === 'gallery' && (
              <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-rose-900">
                    Want to see the actual Reels quality before buying?
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Tap Play Demo Video to preview sample 1080p/4K clips right inside your browser.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveMediaTab('video')}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>Play Video Preview</span>
                </button>
              </div>
            )}

            {/* Verified Google Drive Delivery Proof OR Inside The eBook — Sample Pages Preview Carousel */}
            <DriveProofCarousel
              images={product.driveProofImages}
              productTitle={product.title}
              isEbook={isEbook}
              ebookPages={product.ebookPages}
              ebookLanguage={product.ebookLanguage}
            />

            {/* Detailed Product Overview */}
            <div className="border border-slate-200 rounded-2xl p-6 bg-white space-y-4">
              <h2 className="font-display text-xl font-bold text-slate-900">
                {isEbook
                  ? 'Complete eBook Overview & What You Will Learn'
                  : 'Complete Bundle Description & What You Get'}
              </h2>
              <div className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                {product.description}
              </div>

              {/* 1. ORIGINAL CREATOR CREDIT BOX (Automatically hidden if no credit name is entered) */}
              {hasOriginalCredit && (
                <div className="mt-5 pt-4 border-t border-slate-100">
                  <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/90 text-xs text-slate-600 flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>
                      ✨ Curated & Licensed Digital Asset | Original Credit:{' '}
                      <strong className="text-slate-800 font-semibold">
                        {product.originalCredit}
                      </strong>
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* 4. VERIFIED BUYER REVIEWS & OVERALL RATING SUMMARY SECTION */}
            <div className="border border-slate-200 rounded-2xl p-6 bg-white space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-1.5 text-amber-500 mb-1">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-4 h-4 fill-amber-400 text-amber-400"
                      />
                    ))}
                    <span className="text-xs sm:text-sm font-extrabold text-slate-900 ml-1">
                      {product.rating.toFixed(1)}/5 based on {product.reviewCount}+ Verified Buyers
                    </span>
                  </div>
                  <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900">
                    Verified Buyer Reviews
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl self-start sm:self-auto">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>100% Verified Indian Buyers</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {parsedReviews.map((rev, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/90 space-y-2 flex flex-col justify-between"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-bold text-slate-900">
                          {rev.name}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                          <span>Verified Purchase</span>
                        </span>
                      </div>

                      <div className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: 5 }).map((_, starIdx) => (
                          <Star
                            key={starIdx}
                            className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                          />
                        ))}
                        <span className="text-[11px] font-mono-tabular font-bold text-amber-700 ml-1">
                          {rev.rating.toFixed(1)}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
                        “{rev.comment}”
                      </p>
                    </div>

                    <p className="text-[11px] text-slate-400 pt-1">
                      {rev.locationOrTag}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right 5 Columns: Sticky High-Conversion Purchase Module + Order Bump Add-Ons */}
          <div className="lg:col-span-5 lg:sticky lg:top-20">
            <div className="border-2 border-slate-900 rounded-2xl p-5 sm:p-6 bg-white shadow-sm">
              {/* Quality / eBook Badges · Rating · Stock Scarcity Line */}
              <div className="flex items-center justify-between flex-wrap gap-2 text-xs mb-3">
                <div className="flex items-center flex-wrap gap-1.5">
                  <span className="font-bold text-rose-600">
                    {isEbook ? 'PDF E-BOOK' : product.qualityBadge}
                  </span>
                  {isEbook && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-bold text-slate-800">
                        {product.ebookPages || '35+ Pages'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-emerald-700">
                        {product.ebookLanguage || 'Hinglish'}
                      </span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-bold text-amber-600 font-mono-tabular">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {product.rating.toFixed(1)} ({product.reviewCount})
                  </span>
                </div>
                <span className="font-mono-tabular font-bold text-emerald-700">
                  Only {product.stockLeft}/{product.stockTotal} Left
                </span>
              </div>

              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight leading-snug mb-2">
                {product.title}
              </h1>

              {/* Overall Star Rating Summary Pill under Title */}
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-amber-50/90 border border-amber-200/80 px-3 py-1.5 rounded-xl mb-3">
                <span>★★★★★</span>
                <span>
                  {product.rating.toFixed(1)}/5 based on {product.reviewCount}+ Verified Buyers
                </span>
              </div>

              {/* Dedicated eBook Info Badges Strip when Category is eBooks & Guides */}
              {isEbook && (
                <div className="flex flex-wrap items-center gap-1.5 mb-4">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-slate-900 text-white px-2.5 py-1 rounded-lg">
                    <BookOpen className="w-3 h-3 text-rose-400" />
                    <span>PDF E-BOOK</span>
                  </span>
                  <span className="text-[11px] font-bold bg-slate-100 text-slate-800 px-2.5 py-1 rounded-lg">
                    {product.ebookPages || '35+ Pages'}
                  </span>
                  <span className="text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-lg">
                    {product.ebookLanguage || 'Hinglish / Hindi / English'}
                  </span>
                  <span className="text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-1 rounded-lg">
                    Instant PDF Download
                  </span>
                </div>
              )}

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-5">
                {product.shortDescription}
              </p>

              {/* Dynamic INR Pricing Block */}
              <div className="p-4 rounded-2xl bg-slate-900 text-white mb-5">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                    Special Flash Deal Price
                  </span>
                  <span className="bg-rose-600 text-white text-xs font-extrabold font-mono-tabular px-2.5 py-0.5 rounded-md">
                    SAVE {finalDiscountPercent}%
                  </span>
                </div>
                <div className="flex items-baseline gap-3 font-mono-tabular">
                  <span className="text-3xl font-extrabold text-white">
                    {formatINR(finalTotalPrice)}
                  </span>
                  {finalOriginalPrice > finalTotalPrice && (
                    <span className="text-sm text-slate-400 line-through">
                      MRP {formatINR(finalOriginalPrice)}
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold text-emerald-400 mt-1 font-mono-tabular">
                  You Save {formatINR(finalTotalSavings)} Today ·{' '}
                  {isEbook ? 'Instant PDF Download' : 'Instant Google Drive Link'}
                </p>
              </div>

              {/* CHECKOUT ORDER BUMPS (SMART BUNDLE ADD-ONS) — Clickable to include OR open directly */}
              {orderBumpBundles.length > 0 && (
                <div className="mb-5 p-4 rounded-2xl border-2 border-dashed border-rose-300 bg-rose-50/50 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-extrabold text-rose-950 uppercase tracking-tight">
                      ⚡ Exclusive Checkout Add-Ons (Tap box to include)
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {orderBumpBundles.map((bump) => {
                      const isChecked = selectedBumpIds.includes(bump.id);
                      const bumpPrice = bump.orderBumpPrice || bump.price;
                      const bumpIsEbook = isEbookCategory(bump.category);
                      return (
                        <div
                          key={bump.id}
                          className={`p-3 rounded-xl border transition-all ${
                            isChecked
                              ? 'border-rose-600 bg-white shadow-2xs'
                              : 'border-slate-200 bg-white/85 hover:border-rose-300'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <input
                              type="checkbox"
                              id={`bump-${bump.id}`}
                              checked={isChecked}
                              onChange={() => toggleOrderBump(bump.id)}
                              className="mt-1 w-4 h-4 accent-rose-600 rounded shrink-0 cursor-pointer"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <label
                                  htmlFor={`bump-${bump.id}`}
                                  className="text-xs font-extrabold text-rose-600 font-mono-tabular cursor-pointer"
                                >
                                  +{formatINRShort(bumpPrice)} Only
                                </label>
                                <span className="text-[11px] font-mono-tabular text-slate-400 line-through">
                                  MRP {formatINRShort(bump.originalPrice)}
                                </span>
                              </div>
                              <label
                                htmlFor={`bump-${bump.id}`}
                                className="block text-xs font-bold text-slate-900 line-clamp-1 mt-0.5 cursor-pointer"
                              >
                                {bump.title}
                              </label>
                              <div className="flex items-center justify-between gap-2 mt-1">
                                <span className="text-[11px] text-emerald-700 font-medium truncate">
                                  {bumpIsEbook
                                    ? `PDF eBook (${bump.ebookPages || '35+ Pages'})`
                                    : `${bump.qualityBadge} · Instant Add-On`}
                                </span>
                                <div className="flex items-center gap-2 shrink-0">
                                  <Link
                                    to={`/product/${bump.slug}`}
                                    className="text-[11px] font-bold text-slate-600 hover:text-rose-600 underline"
                                  >
                                    View Page
                                  </Link>
                                  <a
                                    href={bump.checkoutUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => trackCheckoutClick(bump)}
                                    className="text-[11px] font-bold text-rose-600 hover:underline inline-flex items-center gap-0.5"
                                  >
                                    <span>Buy Single</span>
                                    <ExternalLink className="w-2.5 h-2.5" />
                                  </a>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Primary Crimson Red Buy Now Button (Direct CredibleEarning Redirect + Periodic 4s Shimmer) + Add to Cart Button */}
              <div className="space-y-2.5 mb-5">
                <a
                  href={directCredibleEarningUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackCheckoutClick(product, finalTotalPrice)}
                  className="nova-shimmer-btn w-full min-h-[52px] px-6 py-3.5 rounded-xl bg-rose-600 text-white text-base font-extrabold hover:bg-rose-700 transition-colors flex items-center justify-center gap-2 shadow-md shadow-rose-600/20"
                >
                  <Zap className="w-5 h-5 fill-white" />
                  <span>
                    Buy Now — {formatINRShort(finalTotalPrice)}
                    {selectedBumpProducts.length > 0
                      ? ` (Combo +${selectedBumpProducts.length})`
                      : ''}
                  </span>
                </a>

                <button
                  type="button"
                  onClick={handleAddBundleAndBumpsToCart}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 text-xs font-bold hover:bg-slate-100 transition-colors flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="w-4 h-4 text-rose-600" />
                  <span>Add to Cart ({formatINRShort(finalTotalPrice)})</span>
                </button>
              </div>

              {/* High-Conversion Trust List */}
              <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold text-slate-700 pb-5 mb-5 border-b border-slate-200">
                <div className="flex items-center gap-1.5">
                  <FolderCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    {isEbook ? 'Instant PDF Download' : 'Instant Drive Access'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Safe UPI Pay (GPay/PhonePe)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    {isEbook
                      ? `${product.ebookPages || '35+ Pages'} (${
                          product.ebookLanguage || 'Hinglish'
                        })`
                      : 'Lifetime Google Drive Pack'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Resell & Keep 100% Profit</span>
                </div>
              </div>

              {/* Included Deliverables List */}
              <div>
                <h2 className="text-xs font-extrabold text-slate-900 uppercase tracking-wide mb-3">
                  {isEbook
                    ? 'Included inside your PDF eBook download:'
                    : 'Included inside your Google Drive link:'}
                </h2>
                <ul className="space-y-2">
                  {product.features.map((feat, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700"
                    >
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Subtle Original Creator Credit Box also visible in purchase card on mobile/desktop if present */}
              {hasOriginalCredit && (
                <div className="mt-5 pt-4 border-t border-slate-200">
                  <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span className="truncate">
                      ✨ Curated & Licensed Digital Asset | Original Credit:{' '}
                      <strong className="text-slate-800">
                        {product.originalCredit}
                      </strong>
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* "You May Also Like" 2-Column Grid (Mobile 2-col, Desktop 4-col) */}
        {recommendedBundles.length > 0 && (
          <section className="mt-14 pt-10 border-t border-slate-200">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs font-bold text-rose-600 mb-1">
                  Creator Combo Deals & Guides
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900">
                  You May Also Like
                </h2>
              </div>
              <Link
                to="/catalog"
                className="text-xs font-bold text-rose-600 hover:text-rose-700"
              >
                View All Products →
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
              {recommendedBundles.map((rel) => (
                <ProductCard key={rel.id} product={rel} compact />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Floating Green WhatsApp Support Button with Gentle Bob & Soft Green Pulse Ring above Sticky Bar */}
      <div className="fixed bottom-23 right-4 z-40 animate-nova-whatsapp-bob">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp for instant support"
          className="nova-whatsapp-pulse-ring min-h-[46px] px-4 py-2.5 rounded-full bg-emerald-600 text-white text-xs font-extrabold shadow-lg hover:bg-emerald-700 transition-transform active:scale-95 inline-flex items-center gap-2"
        >
          <MessageCircle className="w-4 h-4 fill-white" />
          <span>WhatsApp Help</span>
        </a>
      </div>

      {/* Floating Glassmorphism Pill Sticky Bottom Buy Bar with Periodic 4-Second Shimmer Sweep */}
      <div className="fixed bottom-3 left-3 right-3 z-40 pointer-events-none">
        <div className="pointer-events-auto max-w-4xl mx-auto bg-white/90 backdrop-blur-md border border-slate-200/90 rounded-full px-4 sm:px-6 py-2.5 shadow-2xl flex items-center justify-between gap-3">
          <div className="pl-1 min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 truncate">
              <span>
                ● Only {product.stockLeft} Left of {product.stockTotal}
              </span>
              {selectedBumpProducts.length > 0 && (
                <span className="text-rose-600">
                  · +{selectedBumpProducts.length} Add-On
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-2 font-mono-tabular">
              <span className="text-lg sm:text-xl font-extrabold text-slate-900">
                {formatINRShort(finalTotalPrice)}
              </span>
              {finalOriginalPrice > finalTotalPrice && (
                <span className="text-xs text-slate-400 line-through">
                  {formatINRShort(finalOriginalPrice)}
                </span>
              )}
              <span className="text-[11px] font-bold text-rose-600">
                (-{finalDiscountPercent}% OFF)
              </span>
            </div>
          </div>

          <a
            href={directCredibleEarningUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackCheckoutClick(product, finalTotalPrice)}
            className="nova-shimmer-btn min-h-[46px] px-5 sm:px-7 py-2.5 rounded-full bg-rose-600 text-white text-sm font-extrabold hover:bg-rose-700 transition-transform active:scale-95 inline-flex items-center justify-center gap-1.5 whitespace-nowrap shadow-md shadow-rose-600/25 shrink-0"
          >
            <Zap className="w-4 h-4 fill-white" />
            <span>⚡ Buy Now — {formatINRShort(finalTotalPrice)}</span>
          </a>
        </div>
      </div>
    </>
  );
}
