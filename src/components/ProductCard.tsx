import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Zap, Star, Play, BookOpen } from 'lucide-react';
import {
  DigitalProduct,
  formatINR,
  formatINRShort,
  isEbookCategory,
} from '../types';
import { useStore } from '../context/StoreContext';
import { ProductImage } from './ProductMedia';

interface ProductCardProps {
  product: DigitalProduct;
  compact?: boolean;
}

export function ProductCard({ product, compact = false }: ProductCardProps) {
  const { addToCart, trackCheckoutClick } = useStore();
  const hasDiscount =
    product.originalPrice > product.price && product.discountPercent > 0;
  const isEbook = isEbookCategory(product.category);
  const hasDemoPreview = Boolean(
    (product.demoReels && product.demoReels.length > 0) ||
      (product.demoVideoUrl && product.demoVideoUrl.trim().length > 0)
  );

  return (
    <article className="nova-card-spring group flex flex-col bg-white border border-slate-200/95 hover:border-rose-300 rounded-2xl overflow-hidden shadow-xs">
      {/* Product Cover Frame — Clean Vertical/A4 Book Cover Showcase for eBooks or 4:3 for Reels Bundles */}
      <Link
        to={`/product/${product.slug}`}
        className={`relative block w-full overflow-hidden ${
          isEbook
            ? 'aspect-4/3 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 flex items-center justify-center p-3'
            : 'aspect-4/3 bg-slate-900'
        }`}
      >
        {isEbook ? (
          <div className="relative h-full aspect-3/4 rounded-lg overflow-hidden shadow-2xl border border-white/15 bg-slate-950 transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:scale-[1.03]">
            <ProductImage
              src={product.coverImage}
              alt={product.title}
              category={product.category}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <ProductImage
            src={product.coverImage}
            alt={product.title}
            category={product.category}
            className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
          />
        )}

        {/* Top Bar Overlay: Discount & eBook / Quality Badge (Zero backdrop-blur lag on mobile) */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
          {hasDiscount ? (
            <span className="bg-rose-600 text-white text-[11px] font-extrabold font-mono-tabular px-2.5 py-1 rounded-lg shadow-xs">
              -{product.discountPercent}% OFF
            </span>
          ) : (
            <span />
          )}
          <span className="bg-slate-950/95 text-white text-[10px] font-bold tracking-wide px-2.5 py-1 rounded-lg border border-white/10">
            {isEbook ? 'PDF E-BOOK' : product.qualityBadge || '1080p / 4K'}
          </span>
        </div>

        {/* Bottom Overlay: eBook Page Count + Language OR Instant Drive Access + 2-Reel Preview Badge */}
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
          <span className="bg-emerald-950/95 text-emerald-300 text-[10px] font-semibold px-2 py-0.5 rounded-md border border-emerald-500/20">
            {isEbook ? 'Instant PDF Download' : 'Instant Drive Access'}
          </span>
          {isEbook ? (
            <span className="bg-slate-900/95 text-amber-300 px-2 py-0.5 rounded-md flex items-center gap-1 text-[10px] font-semibold border border-white/10">
              <BookOpen className="w-2.5 h-2.5" />
              <span>{product.ebookPages || '35+ Pages'}</span>
            </span>
          ) : (
            hasDemoPreview && (
              <span className="bg-slate-950/95 text-amber-300 px-2 py-0.5 rounded-md flex items-center gap-1 text-[10px] font-bold border border-amber-400/25">
                <Play className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                <span>2 Reels Preview</span>
              </span>
            )
          )}
        </div>
      </Link>

      {/* Card Body */}
      <div className={`flex flex-col flex-1 ${compact ? 'p-3.5 sm:p-4' : 'p-4 sm:p-5'}`}>
        {/* Metadata Row: Category & eBook Language / Stock */}
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
          <span className="font-bold text-rose-600/90 truncate">
            {product.category}
          </span>
          {isEbook && product.ebookLanguage ? (
            <span className="text-[11px] font-semibold text-emerald-700 truncate">
              {product.ebookLanguage}
            </span>
          ) : (
            <span className="text-[11px] font-mono-tabular font-semibold text-emerald-700 shrink-0">
              ● {product.stockLeft} left
            </span>
          )}
        </div>

        {/* Product Title */}
        <Link
          to={`/product/${product.slug}`}
          className={`${
            compact ? 'text-sm' : 'text-[15px] sm:text-base'
          } font-extrabold text-slate-900 group-hover:text-rose-600 transition-colors line-clamp-2 mb-2 leading-snug tracking-tight`}
        >
          {product.title}
        </Link>

        {!compact && (
          <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed mb-4 flex-1">
            {product.shortDescription}
          </p>
        )}

        {/* Pricing in ₹ + Gold Star Rating Badge Right Next to Price + Direct CredibleEarning Checkout */}
        <div className="pt-3.5 mt-auto border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center flex-wrap gap-1.5 font-mono-tabular">
              <span
                className={`${
                  compact ? 'text-base' : 'text-lg sm:text-xl'
                } font-extrabold text-slate-950`}
              >
                {formatINR(product.price)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-slate-400 line-through">
                  {formatINR(product.originalPrice)}
                </span>
              )}
              {/* Gold Star Rating Badge Right Next to Price */}
              <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200/90 px-1.5 py-0.5 rounded-md">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                <span>
                  {product.rating.toFixed(1)} ({product.reviewCount})
                </span>
              </span>
            </div>
            <p className="text-[11px] font-semibold text-emerald-700 font-mono-tabular mt-0.5 truncate">
              {isEbook
                ? `${product.ebookPages || '35+ Pages'} · Save ${formatINRShort(
                    Math.max(0, product.originalPrice - product.price)
                  )}`
                : `Save ${formatINRShort(
                    Math.max(0, product.originalPrice - product.price)
                  )} · Instant Access`}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => addToCart(product, { openDrawer: true })}
              aria-label={`Add ${product.title} to cart`}
              className="min-h-[42px] min-w-[42px] rounded-xl border border-slate-200 bg-slate-50/70 text-slate-700 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
            </button>
            <a
              href={product.checkoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackCheckoutClick(product)}
              className="min-h-[42px] px-3.5 sm:px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-extrabold hover:bg-rose-700 active:scale-95 transition-all inline-flex items-center justify-center gap-1 whitespace-nowrap shadow-xs shadow-rose-600/15"
            >
              <Zap className="w-3.5 h-3.5 fill-white" />
              <span>Buy Now</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
