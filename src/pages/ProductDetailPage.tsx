import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Share2,
  Edit3,
  Zap,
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
  parseDemoReelClips,
} from '../types';
import {
  ProductImage,
  RealProductPreviewsSection,
} from '../components/ProductMedia';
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

  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [copiedLink, setCopiedLink] = useState(false);

  // Selected Checkout Order Bump IDs
  const [selectedBumpIds, setSelectedBumpIds] = useState<string[]>([]);

  useEffect(() => {
    setSelectedBumpIds([]);
    setSelectedImageIndex(0);
  }, [slug]);

  useEffect(() => {
    if (product?.id) {
      trackProductView(product);
    }
  }, [product?.id, trackProductView]);

  // Order Bump Candidates (2-3 related bundles/eBooks configured as Order Bumps)
  const orderBumpBundles = useMemo(() => {
    if (!product) return [];
    const explicitBumps = publishedProducts.filter(
      (p) => p.id !== product.id && p.isOrderBump
    );
    if (explicitBumps.length >= 2) return explicitBumps.slice(0, 3);
    return publishedProducts.filter((p) => p.id !== product.id).slice(0, 3);
  }, [publishedProducts, product]);

  // "You May Also Like" grid items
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
        <h1 className="font-display text-2xl font-bold text-[#0F172A] mb-2">
          Digital Product Not Found
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          This release may have been moved, renamed, or unpublished by the administrator.
        </p>
        <Link
          to="/catalog"
          className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#E11D48] text-white text-xs font-bold hover:bg-rose-700 transition-colors duration-150"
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

  const demoReelClips = useMemo(
    () => parseDemoReelClips(product.demoReels, product.demoVideoUrl),
    [product.demoReels, product.demoVideoUrl]
  );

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

  // Direct CredibleEarning checkout URL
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

  const stockTotalSafe = Math.max(1, product.stockTotal || 100);
  const stockLeftSafe = Math.max(0, Math.min(stockTotalSafe, product.stockLeft ?? 34));
  const stockClaimedPercent = Math.min(
    94,
    Math.max(12, Math.round(((stockTotalSafe - stockLeftSafe) / stockTotalSafe) * 100))
  );

  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://ais-pre-efl6ueyluods7cyvj2xan6-999734628244.asia-east1.run.app';
  const productUrl = `${origin}/product/${product.slug}`;

  // Schema.org Product + AggregateRating + Offer (INR) Structured Data (JSON-LD)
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

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
        {/* Top Breadcrumb & Admin Quick-Edit */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Link
              to="/catalog"
              className="hover:text-[#0F172A] inline-flex items-center gap-1 font-semibold transition-colors duration-150"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Products
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              to={`/catalog?category=${encodeURIComponent(product.category)}`}
              className="text-slate-700 font-semibold hover:text-[#0F172A] transition-colors duration-150"
            >
              {product.category}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-slate-500 truncate max-w-[180px] sm:max-w-xs">
              {product.title}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-[#E2E8F0] bg-white text-xs font-semibold text-slate-700 hover:border-slate-300 transition-colors duration-150 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copiedLink ? 'Link Copied' : 'Share'}</span>
            </button>
            {isAdmin && (
              <Link
                to={`/admin?edit=${product.id}`}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#0F172A] text-white text-xs font-bold hover:bg-slate-800 transition-colors duration-150 inline-flex items-center gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit in Admin</span>
              </Link>
            )}
          </div>
        </div>

        {/* STRICT VERTICAL HIERARCHY: 1 -> 2 -> 3 -> 4 -> 5 -> 6 */}
        <div className="space-y-6">
          {/* 1) COVER IMAGE & TITLE + RATING SUMMARY BADGE */}
          <section className="border border-[#E2E8F0] rounded-2xl p-4 sm:p-6 bg-white space-y-5">
            {/* Adaptive Zero-Crop Cover Image Container (16:9, 1:1, 4:5, 9:16 resize naturally without cutting off top/bottom text or edges) */}
            <div className="w-full rounded-2xl overflow-hidden bg-[#F8FAFC] border border-[#E2E8F0]">
              <ProductImage
                src={currentGalleryImage}
                alt={product.title}
                category={product.category}
                priority
                className="w-full h-auto object-contain block rounded-2xl"
              />
            </div>

            {/* Thumbnail Selector Strip if multiple gallery images exist */}
            {gallery.length > 1 && (
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`relative w-20 rounded-xl overflow-hidden border-2 shrink-0 transition-colors duration-150 bg-[#F8FAFC] cursor-pointer ${
                      selectedImageIndex === idx
                        ? 'border-[#E11D48]'
                        : 'border-[#E2E8F0] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <ProductImage
                      src={imgUrl}
                      alt={`${product.title} preview ${idx + 1}`}
                      className="w-full h-auto object-contain block rounded-lg"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Category, Quality/eBook Metadata, Title & Rating Summary Badge */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center flex-wrap gap-2 text-xs text-slate-600">
                <span className="font-bold text-[#E11D48]">
                  {product.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-bold text-[#0F172A]">
                  {isEbook ? 'PDF E-BOOK' : product.qualityBadge}
                </span>
                {isEbook && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-slate-700">
                      {product.ebookPages || '35+ Pages'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#059669]">
                      {product.ebookLanguage || 'Hinglish / English'}
                    </span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#059669]">
                  {product.fileFormat}
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight leading-snug">
                {product.title}
              </h1>

              {/* Rating Summary Badge */}
              <div className="inline-flex items-center flex-wrap gap-2 text-xs font-bold text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-2 rounded-xl">
                <span className="inline-flex items-center gap-1 text-amber-500">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="font-mono-tabular text-[#0F172A]">
                    {product.rating.toFixed(1)}/5
                  </span>
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="text-slate-700">
                  {product.reviewCount}+ Verified Indian Buyers
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="text-[#059669] inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
                  <span>Instant Delivery</span>
                </span>
              </div>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {product.shortDescription}
              </p>
            </div>
          </section>

          {/* 2) PRICE, MRP DISCOUNT PILL & STOCK BAR + 3) PRIMARY "BUY NOW" CREDIBLEEARNING CTA BUTTON + ORDER BUMP ADD-ON + TRUST BADGES */}
          <section className="border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 bg-white space-y-6">
            {/* Step 2: Price, MRP Discount Pill & Stock Bar */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-baseline flex-wrap gap-3 font-mono-tabular">
                  <span className="text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
                    {formatINR(finalTotalPrice)}
                  </span>
                  {finalOriginalPrice > finalTotalPrice && (
                    <span className="text-sm sm:text-base text-slate-400 line-through">
                      MRP {formatINR(finalOriginalPrice)}
                    </span>
                  )}
                  <span className="px-2.5 py-1 rounded-lg bg-[#E11D48] text-white text-xs font-extrabold">
                    -{finalDiscountPercent}% OFF
                  </span>
                </div>

                <span className="text-xs font-bold text-[#059669] font-mono-tabular">
                  You Save {formatINR(finalTotalSavings)} Today
                </span>
              </div>

              {/* Clean Stock Bar */}
              <div className="space-y-1.5 pt-2 border-t border-[#E2E8F0]">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">
                    Instant Access Availability
                  </span>
                  <span className="font-mono-tabular font-bold text-[#059669]">
                    Only {stockLeftSafe} of {stockTotalSafe} Left at {formatINRShort(product.price)}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#059669]"
                    style={{ width: `${stockClaimedPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Step 3: Order Bump Add-On + Primary "Buy Now" Credibleearning CTA Button + Trust Badges */}
            {orderBumpBundles.length > 0 && (
              <div className="p-4 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-extrabold text-[#0F172A] uppercase tracking-tight">
                    Optional Combo Add-Ons (Select to Bundle & Save)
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
                        className={`p-3 rounded-xl border transition-colors duration-150 ${
                          isChecked
                            ? 'border-[#E11D48] bg-white'
                            : 'border-[#E2E8F0] bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            id={`bump-${bump.id}`}
                            checked={isChecked}
                            onChange={() => toggleOrderBump(bump.id)}
                            className="mt-1 w-4 h-4 accent-[#E11D48] rounded shrink-0 cursor-pointer"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <label
                                htmlFor={`bump-${bump.id}`}
                                className="text-xs font-extrabold text-[#E11D48] font-mono-tabular cursor-pointer"
                              >
                                +{formatINRShort(bumpPrice)} Only
                              </label>
                              <span className="text-[11px] font-mono-tabular text-slate-400 line-through">
                                MRP {formatINRShort(bump.originalPrice)}
                              </span>
                            </div>
                            <label
                              htmlFor={`bump-${bump.id}`}
                              className="block text-xs sm:text-sm font-bold text-[#0F172A] line-clamp-1 mt-0.5 cursor-pointer"
                            >
                              {bump.title}
                            </label>
                            <div className="flex items-center justify-between gap-2 mt-1">
                              <span className="text-[11px] text-[#059669] font-medium truncate">
                                {bumpIsEbook
                                  ? `PDF eBook (${bump.ebookPages || '35+ Pages'})`
                                  : `${bump.qualityBadge} · Instant Add-On`}
                              </span>
                              <div className="flex items-center gap-2.5 shrink-0">
                                <Link
                                  to={`/product/${bump.slug}`}
                                  className="text-[11px] font-bold text-slate-600 hover:text-[#0F172A] underline"
                                >
                                  View Page
                                </Link>
                                <a
                                  href={bump.checkoutUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => trackCheckoutClick(bump)}
                                  className="text-[11px] font-bold text-[#E11D48] hover:underline inline-flex items-center gap-0.5"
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

            {/* Primary "Buy Now" Credibleearning CTA Button + Add to Cart */}
            <div className="space-y-3">
              <a
                href={directCredibleEarningUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackCheckoutClick(product, finalTotalPrice)}
                className="w-full min-h-[54px] px-6 py-3.5 rounded-xl bg-[#E11D48] text-white text-base font-extrabold hover:bg-rose-700 transition-colors duration-150 flex items-center justify-center gap-2"
              >
                <Zap className="w-5 h-5 fill-white" />
                <span>
                  Buy Now — {formatINRShort(finalTotalPrice)}
                  {selectedBumpProducts.length > 0
                    ? ` (Combo +${selectedBumpProducts.length})`
                    : ''}
                </span>
              </a>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleAddBundleAndBumpsToCart}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] text-xs font-bold hover:border-slate-300 transition-colors duration-150 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4 text-[#E11D48]" />
                  <span>Add to Cart ({formatINRShort(finalTotalPrice)})</span>
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#059669] text-xs font-bold hover:border-slate-300 transition-colors duration-150 flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Support</span>
                </a>
              </div>
            </div>

            {/* Trust Badges (Instant Drive Access, Safe UPI, 100% Resell Rights) */}
            <div className="pt-4 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <FolderCheck className="w-4 h-4 text-[#059669] shrink-0" />
                <div>
                  <p className="font-bold text-[#0F172A]">
                    {isEbook ? 'Instant PDF Download' : 'Instant Drive Access'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Delivered immediately after payment
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0" />
                <div>
                  <p className="font-bold text-[#0F172A]">Safe UPI Checkout</p>
                  <p className="text-[11px] text-slate-500">
                    GPay, PhonePe, Paytm via CredibleEarning
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <Award className="w-4 h-4 text-[#E11D48] shrink-0" />
                <div>
                  <p className="font-bold text-[#0F172A]">100% Resell Rights</p>
                  <p className="text-[11px] text-slate-500">
                    Commercial & PLR license included
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 4) 2-REEL VERTICAL DEMO VIDEO GRID (9:16) */}
          {demoReelClips.length > 0 && (
            <RealProductPreviewsSection
              clips={demoReelClips}
              posterUrl={product.coverImage}
            />
          )}

          {/* 5) FULL PRODUCT DESCRIPTION & WHAT'S INCLUDED DETAILS */}
          <section className="border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 bg-white space-y-6">
            {/* What's Included Deliverables Checklist */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#059669]">
                {isEbook ? (
                  <BookOpen className="w-4 h-4" />
                ) : (
                  <FolderCheck className="w-4 h-4" />
                )}
                <span>
                  {isEbook
                    ? 'What’s Included Inside Your PDF eBook'
                    : 'What’s Included Inside Your Google Drive Vault'}
                </span>
              </div>
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F172A]">
                Included Deliverables & Features
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {product.features.map((feat, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs sm:text-sm text-slate-700"
                  >
                    <Check className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Full Product Description */}
            <div className="pt-5 border-t border-[#E2E8F0] space-y-3">
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F172A]">
                {isEbook
                  ? 'Complete eBook Overview & What You Will Learn'
                  : 'Complete Product Description'}
              </h2>
              <div className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                {product.description}
              </div>

              {/* Original Creator Credit Box (Automatically hidden if blank) */}
              {hasOriginalCredit && (
                <div className="pt-4">
                  <div className="px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-slate-600 flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>
                      Curated & Licensed Digital Asset · Original Credit:{' '}
                      <strong className="text-[#0F172A] font-semibold">
                        {product.originalCredit}
                      </strong>
                    </span>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Verified Google Drive Delivery Proof OR Inside The eBook Sample Pages Preview */}
          <DriveProofCarousel
            images={product.driveProofImages}
            productTitle={product.title}
            isEbook={isEbook}
            ebookPages={product.ebookPages}
            ebookLanguage={product.ebookLanguage}
          />

          {/* 6) VERIFIED INDIAN BUYER REVIEWS SECTION PLACED CLEANLY AT THE BOTTOM BELOW PRODUCT DETAILS */}
          <section className="border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 bg-white space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
              <div>
                <div className="flex items-center gap-1.5 text-amber-500 mb-1">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-4 h-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                  <span className="text-xs sm:text-sm font-extrabold text-[#0F172A] ml-1 font-mono-tabular">
                    {product.rating.toFixed(1)}/5 based on {product.reviewCount}+ Verified Buyers
                  </span>
                </div>
                <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F172A]">
                  Verified Indian Buyer Reviews
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#059669] bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl self-start sm:self-auto">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
                <span>100% Verified Indian Buyers</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {parsedReviews.map((rev, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-bold text-[#0F172A]">
                        {rev.name}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#059669]">
                        <CheckCircle2 className="w-3 h-3 text-[#059669] shrink-0" />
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
                      <span className="text-[11px] font-mono-tabular font-bold text-slate-700 ml-1">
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
          </section>
        </div>

        {/* "You May Also Like" Grid Below Verified Reviews */}
        {recommendedBundles.length > 0 && (
          <section className="mt-12 pt-10 border-t border-[#E2E8F0]">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs font-bold text-[#E11D48] mb-1">
                  Creator Combo Deals & Guides
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                  You May Also Like
                </h2>
              </div>
              <Link
                to="/catalog"
                className="text-xs font-bold text-[#E11D48] hover:underline"
              >
                View All Products →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {recommendedBundles.map((rel) => (
                <ProductCard key={rel.id} product={rel} compact />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Crisp Sticky Bottom Buy Bar (Clean White Surface, 1px #E2E8F0 Border, Zero Lag) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#E2E8F0] px-4 py-2.5">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#059669] truncate">
              <span>
                Only {stockLeftSafe} Left · Instant Delivery
              </span>
              {selectedBumpProducts.length > 0 && (
                <span className="text-[#E11D48]">
                  · +{selectedBumpProducts.length} Add-On
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-2 font-mono-tabular">
              <span className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                {formatINRShort(finalTotalPrice)}
              </span>
              {finalOriginalPrice > finalTotalPrice && (
                <span className="text-xs text-slate-400 line-through">
                  {formatINRShort(finalOriginalPrice)}
                </span>
              )}
              <span className="text-[11px] font-bold text-[#E11D48]">
                (-{finalDiscountPercent}% OFF)
              </span>
            </div>
          </div>

          <a
            href={directCredibleEarningUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackCheckoutClick(product, finalTotalPrice)}
            className="min-h-[46px] px-5 sm:px-7 py-2.5 rounded-xl bg-[#E11D48] text-white text-sm font-extrabold hover:bg-rose-700 transition-colors duration-150 inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Zap className="w-4 h-4 fill-white" />
            <span>Buy Now — {formatINRShort(finalTotalPrice)}</span>
          </a>
        </div>
      </div>
    </>
  );
}
