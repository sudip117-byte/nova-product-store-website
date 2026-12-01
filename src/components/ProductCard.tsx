import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Zap, Star, Play } from 'lucide-react';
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
    <article className="group flex flex-col bg-white border border-[#E2E8F0] hover:border-slate-300 rounded-2xl overflow-hidden transition-colors duration-150">
      {/* Adaptive Zero-Crop Product Cover (16:9, 1:1, 4:5, 9:16 resize naturally without cutting off top/bottom text or edges) */}
      <Link
        to={`/product/${product.slug}`}
        className="block w-full p-3 pb-0 bg-white"
      >
        <div className="w-full rounded-2xl overflow-hidden bg-[#F8FAFC] border border-[#E2E8F0]/80">
          <ProductImage
            src={product.coverImage}
            alt={product.title}
            category={product.category}
            className="w-full h-auto object-contain block rounded-2xl"
          />
        </div>
      </Link>

      {/* Card Body */}
      <div className={`flex flex-col flex-1 ${compact ? 'p-3.5 sm:p-4' : 'p-4 sm:p-5'}`}>
        {/* Metadata Row: Category, Format/Badge & Stock / Demo Indicator */}
        <div className="flex items-center justify-between flex-wrap gap-1.5 text-xs text-slate-500 mb-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="font-semibold text-slate-600 truncate">
              {product.category}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#059669] whitespace-nowrap">
              {isEbook
                ? product.ebookPages || 'PDF eBook'
                : product.qualityBadge || '1080p / 4K'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {hasDemoPreview && !isEbook && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700">
                <Play className="w-3 h-3 fill-slate-700 text-slate-700" />
                <span>2 Reels</span>
              </span>
            )}
            {hasDiscount && (
              <span className="text-[11px] font-extrabold font-mono-tabular text-[#E11D48]">
                -{product.discountPercent}% OFF
              </span>
            )}
          </div>
        </div>

        {/* Product Title */}
        <Link
          to={`/product/${product.slug}`}
          className={`${
            compact ? 'text-sm' : 'text-base'
          } font-bold text-[#0F172A] group-hover:text-[#E11D48] transition-colors duration-150 line-clamp-2 mb-1.5 leading-snug tracking-tight`}
        >
          {product.title}
        </Link>

        {/* Rating & Delivery Summary Line */}
        <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-2.5">
          <span className="inline-flex items-center gap-1 font-bold text-[#0F172A] font-mono-tabular">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{product.rating.toFixed(1)}</span>
          </span>
          <span className="text-slate-400 font-mono-tabular">
            ({product.reviewCount})
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-[#059669] font-semibold truncate">
            {isEbook ? 'Instant PDF' : 'Instant Drive Access'}
          </span>
        </div>

        {!compact && (
          <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed mb-4 flex-1">
            {product.shortDescription}
          </p>
        )}

        {/* Pricing in ₹ + Direct CredibleEarning Checkout */}
        <div className="pt-3.5 mt-auto border-t border-[#E2E8F0] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-baseline flex-wrap gap-1.5 font-mono-tabular">
              <span
                className={`${
                  compact ? 'text-base' : 'text-lg sm:text-xl'
                } font-extrabold text-[#0F172A]`}
              >
                {formatINR(product.price)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-slate-400 line-through">
                  {formatINR(product.originalPrice)}
                </span>
              )}
            </div>
            <p className="text-[11px] font-semibold text-[#059669] font-mono-tabular mt-0.5 truncate">
              Save {formatINRShort(Math.max(0, product.originalPrice - product.price))} · {product.stockLeft} left
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => addToCart(product, { openDrawer: true })}
              aria-label={`Add ${product.title} to cart`}
              className="min-h-[42px] min-w-[42px] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-slate-700 hover:border-slate-300 hover:text-[#0F172A] transition-colors duration-150 flex items-center justify-center cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
            </button>
            <a
              href={product.checkoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackCheckoutClick(product)}
              className="min-h-[42px] px-3.5 sm:px-4 py-2 rounded-xl bg-[#E11D48] text-white text-xs font-extrabold hover:bg-rose-700 transition-colors duration-150 inline-flex items-center justify-center gap-1 whitespace-nowrap"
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
