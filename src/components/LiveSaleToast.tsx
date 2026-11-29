import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { isEbookCategory } from '../types';

interface LiveSaleEntry {
  icon: string;
  buyerName: string;
  city: string;
  actionVerb: string;
  productTitle: string;
  productSlug: string;
  timeAgo: string;
}

const FALLBACK_LIVE_SALES: LiveSaleEntry[] = [
  {
    icon: '🔥',
    buyerName: 'Rahul',
    city: 'Mumbai',
    actionVerb: 'just grabbed',
    productTitle: '2000+ 3D Cartoon Moral Story AI Reels Bundle',
    productSlug: '2000-3d-cartoon-moral-story-ai-reels-bundle',
    timeAgo: '2m ago',
  },
  {
    icon: '📚',
    buyerName: 'Ananya',
    city: 'Pune',
    actionVerb: 'unlocked',
    productTitle: 'Digital Product Reselling & PLR Store Blueprint eBook',
    productSlug: 'digital-product-reselling-plr-store-blueprint-ebook',
    timeAgo: 'Just now',
  },
  {
    icon: '⚡',
    buyerName: 'Vikram',
    city: 'Jaipur',
    actionVerb: 'just grabbed',
    productTitle: '500+ Snake & Ulti Duniya Surreal AI Reels Bundle',
    productSlug: '500-snake-ulti-duniya-ai-reels-bundle',
    timeAgo: '1m ago',
  },
  {
    icon: '📚',
    buyerName: 'Sneha',
    city: 'Bengaluru',
    actionVerb: 'unlocked',
    productTitle: 'Instagram Reels & YouTube Shorts Mastery eBook',
    productSlug: 'instagram-reels-youtube-shorts-mastery-ebook',
    timeAgo: '3m ago',
  },
  {
    icon: '🔥',
    buyerName: 'Aman',
    city: 'Delhi',
    actionVerb: 'just grabbed',
    productTitle: '15,000+ All-In-One Digital Reseller Empire Vault',
    productSlug: '15000-all-in-one-digital-reseller-empire-vault',
    timeAgo: 'Just now',
  },
  {
    icon: '🔥',
    buyerName: 'Rohit',
    city: 'Indore',
    actionVerb: 'just grabbed',
    productTitle: '3000+ Viral Comedy & Motivational Reels Mega Vault',
    productSlug: '3000-viral-comedy-motivational-reels-vault',
    timeAgo: '4m ago',
  },
];

const BUYER_PROFILES = [
  { name: 'Rahul', city: 'Mumbai', time: '2m ago' },
  { name: 'Ananya', city: 'Pune', time: 'Just now' },
  { name: 'Vikram', city: 'Jaipur', time: '1m ago' },
  { name: 'Sneha', city: 'Bengaluru', time: '3m ago' },
  { name: 'Aman', city: 'Delhi', time: 'Just now' },
  { name: 'Priya', city: 'Surat', time: '2m ago' },
  { name: 'Karan', city: 'Lucknow', time: '1m ago' },
  { name: 'Neha', city: 'Hyderabad', time: '4m ago' },
];

export function LiveSaleToast() {
  const location = useLocation();
  const { publishedProducts } = useStore();

  const [isVisible, setIsVisible] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mutedForSession, setMutedForSession] = useState(false);

  // Hide on /admin so it never distracts the store owner while editing forms
  const isAdminPage = location.pathname.startsWith('/admin');
  const isProductDetailPage = location.pathname.startsWith('/product/');

  const entries: LiveSaleEntry[] = React.useMemo(() => {
    if (!publishedProducts || publishedProducts.length === 0) {
      return FALLBACK_LIVE_SALES;
    }
    return BUYER_PROFILES.map((buyer, idx) => {
      const prod = publishedProducts[idx % publishedProducts.length];
      const isEbook = isEbookCategory(prod.category);
      return {
        icon: isEbook ? '📚' : '🔥',
        buyerName: buyer.name,
        city: buyer.city,
        actionVerb: isEbook ? 'unlocked' : 'just grabbed',
        productTitle: prod.title,
        productSlug: prod.slug,
        timeAgo: buyer.time,
      };
    });
  }, [publishedProducts]);

  const triggerNextToast = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % entries.length);
    setIsVisible(true);
  }, [entries.length]);

  useEffect(() => {
    if (isAdminPage || mutedForSession) return;

    // Initial gentle appearance after 4.5 seconds
    const initialTimer = setTimeout(() => {
      setIsVisible(true);
    }, 4500);

    // Recurring cycle every 13.5 seconds (within 12-15s window)
    const cycleInterval = setInterval(() => {
      triggerNextToast();
    }, 13500);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(cycleInterval);
    };
  }, [isAdminPage, mutedForSession, triggerNextToast]);

  // Auto-dismiss cleanly 5.2 seconds after sliding in
  useEffect(() => {
    if (!isVisible) return;
    const hideTimer = setTimeout(() => {
      setIsVisible(false);
    }, 5200);
    return () => clearTimeout(hideTimer);
  }, [isVisible, currentIndex]);

  if (isAdminPage || mutedForSession || entries.length === 0) {
    return null;
  }

  const current = entries[currentIndex % entries.length];

  return (
    <div
      aria-live="polite"
      className={`fixed left-3 sm:left-5 z-40 max-w-[calc(100vw-24px)] sm:max-w-sm pointer-events-none transition-all duration-500 ease-out ${
        isProductDetailPage ? 'bottom-23 sm:bottom-24' : 'bottom-18 md:bottom-5'
      } ${
        isVisible
          ? 'translate-y-0 opacity-100'
          : 'translate-y-4 opacity-0'
      }`}
    >
      <div className="pointer-events-auto flex items-center gap-2.5 pl-3.5 pr-2.5 py-2.5 rounded-full bg-slate-950/92 text-white backdrop-blur-md border border-slate-800/90 shadow-xl">
        <span className="text-base leading-none shrink-0" aria-hidden="true">
          {current.icon}
        </span>

        <Link
          to={`/product/${current.productSlug}`}
          onClick={() => setIsVisible(false)}
          className="flex-1 min-w-0 text-[11px] sm:text-xs leading-snug text-slate-100 hover:text-white"
        >
          <p className="truncate">
            <strong className="font-bold text-white">
              {current.buyerName} from {current.city}
            </strong>{' '}
            <span className="text-slate-300">{current.actionVerb}</span>
          </p>
          <p className="truncate font-semibold text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
            <span className="truncate">{current.productTitle}</span>
            <span className="text-slate-400 font-normal shrink-0">
              • {current.timeAgo}
            </span>
          </p>
        </Link>

        <button
          type="button"
          onClick={() => {
            setIsVisible(false);
            setMutedForSession(true);
          }}
          aria-label="Close live activity notification"
          className="w-6 h-6 rounded-full bg-slate-800/90 text-slate-300 hover:text-white hover:bg-slate-700 flex items-center justify-center shrink-0 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
