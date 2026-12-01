import React, { useState, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  BookOpen,
  Grid,
  ShoppingBag,
  Search,
  Menu,
  X,
  Trash2,
  Zap,
  ShieldCheck,
  CheckCircle2,
  ArrowUpRight,
  Lock,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, formatINRShort } from '../types';
import { ProductImage } from './ProductMedia';

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    isAdmin,
    cartItems,
    cartCount,
    cartTotal,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    clearCart,
    publishedProducts,
    trackCheckoutClick,
  } = useStore();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');

  // Hidden 5-tap copyright counter for Owner Admin Access
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  const handleCopyrightOwnerTap = () => {
    tapCountRef.current += 1;
    if (tapTimerRef.current) {
      window.clearTimeout(tapTimerRef.current);
    }
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      navigate('/admin');
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 2500);
  };

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  // Hide the global bottom nav bar on /product/:slug pages because ProductDetailPage has the dedicated Sticky Bottom Buy Bar
  const isProductDetailPage = location.pathname.startsWith('/product/');

  const primaryCheckoutUrl = useMemoCheckoutUrl(cartItems);

  const searchMatches = quickSearch.trim()
    ? publishedProducts
        .filter(
          (p) =>
            p.title.toLowerCase().includes(quickSearch.toLowerCase()) ||
            p.category.toLowerCase().includes(quickSearch.toLowerCase())
        )
        .slice(0, 4)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearchOpen(false);
    navigate(`/catalog?q=${encodeURIComponent(quickSearch.trim())}`);
  };

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] ${
        isProductDetailPage ? 'pb-24' : 'pb-16 md:pb-0'
      }`}
    >
      {/* Top Header: Clean White Surface with Subtle 1px #E2E8F0 Border */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 h-16">
          {/* Brand Logo */}
          <Link to="/" className="flex flex-col shrink-0 group">
            <span className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#0F172A] group-hover:text-[#E11D48] transition-colors duration-150 leading-none">
              NOVA PRODUCTS
            </span>
            <span className="text-[10px] sm:text-[11px] font-medium text-slate-500 tracking-tight mt-0.5">
              Premium Digital Products & Reels Vault
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
            <Link
              to="/"
              className={`hover:text-[#0F172A] transition-colors duration-150 whitespace-nowrap ${
                location.pathname === '/' ? 'text-[#0F172A] font-bold' : ''
              }`}
            >
              Home
            </Link>
            <Link
              to="/catalog?category=Reels+Bundles"
              className={`hover:text-[#0F172A] transition-colors duration-150 whitespace-nowrap ${
                location.search.includes('Reels') ? 'text-[#0F172A] font-bold' : ''
              }`}
            >
              Reels Bundles
            </Link>
            <Link
              to="/catalog?category=eBooks+%26+Guides"
              className={`hover:text-[#0F172A] transition-colors duration-150 whitespace-nowrap ${
                location.search.includes('eBooks') ? 'text-[#0F172A] font-bold' : ''
              }`}
            >
              eBooks & Guides
            </Link>
            <Link
              to="/catalog"
              className={`hover:text-[#0F172A] transition-colors duration-150 whitespace-nowrap ${
                isActive('/catalog') && !location.search
                  ? 'text-[#0F172A] font-bold'
                  : ''
              }`}
            >
              All Products
            </Link>
            <Link
              to="/faq"
              className={`hover:text-[#0F172A] transition-colors duration-150 whitespace-nowrap ${
                isActive('/faq') ? 'text-[#0F172A] font-bold' : ''
              }`}
            >
              FAQ
            </Link>
            <Link
              to="/about"
              className={`hover:text-[#0F172A] transition-colors duration-150 whitespace-nowrap ${
                isActive('/about') ? 'text-[#0F172A] font-bold' : ''
              }`}
            >
              About
            </Link>
            <Link
              to="/contact"
              className={`hover:text-[#0F172A] transition-colors duration-150 whitespace-nowrap ${
                isActive('/contact') ? 'text-[#0F172A] font-bold' : ''
              }`}
            >
              Contact
            </Link>
          </nav>

          {/* Right Action Cluster: Search Icon, Cart Drawer Trigger & Hamburger Menu */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen((prev) => !prev)}
              aria-label="Search store"
              className="min-h-[42px] min-w-[42px] rounded-xl border border-[#E2E8F0] bg-white flex items-center justify-center text-slate-700 hover:border-slate-300 hover:text-[#0F172A] transition-colors duration-150 cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open shopping cart"
              className="relative min-h-[42px] px-3.5 py-2 rounded-xl border border-[#E2E8F0] bg-white hover:border-slate-300 text-[#0F172A] inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-[#E11D48]" />
              <span className="text-xs font-bold font-mono-tabular">
                {cartCount}
              </span>
            </button>

            {isAdmin && (
              <Link
                to="/admin"
                className="hidden sm:inline-flex min-h-[42px] items-center justify-center px-3.5 py-2 text-xs font-bold text-white bg-[#0F172A] rounded-xl hover:bg-slate-800 transition-colors duration-150 whitespace-nowrap"
              >
                Admin Dashboard
              </Link>
            )}

            <button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              aria-label="Open navigation menu"
              className="min-h-[42px] min-w-[42px] rounded-xl border border-[#E2E8F0] bg-white flex items-center justify-center text-slate-800 hover:border-slate-300 transition-colors duration-150 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Expandable Instant Search Bar */}
        {isSearchOpen && (
          <div className="border-t border-[#E2E8F0] bg-white px-4 py-3">
            <div className="max-w-3xl mx-auto">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    autoFocus
                    value={quickSearch}
                    onChange={(e) => setQuickSearch(e.target.value)}
                    placeholder="Search Moral Story Reels, Hinglish eBooks, Snake AI..."
                    className="w-full min-h-[44px] pl-10 pr-4 py-2 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl focus:outline-none focus:bg-white focus:border-[#0F172A]"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#E11D48] text-white text-xs font-bold hover:bg-rose-700 transition-colors duration-150 cursor-pointer"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  aria-label="Close search"
                  className="min-h-[44px] px-2.5 text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>

              {searchMatches.length > 0 && (
                <div className="mt-2 divide-y divide-slate-100 border border-[#E2E8F0] rounded-xl overflow-hidden bg-white">
                  {searchMatches.map((prod) => (
                    <Link
                      key={prod.id}
                      to={`/product/${prod.slug}`}
                      onClick={() => {
                        setIsSearchOpen(false);
                        setQuickSearch('');
                      }}
                      className="flex items-center justify-between gap-3 p-2.5 hover:bg-[#F8FAFC] transition-colors duration-150"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 rounded-lg overflow-hidden bg-slate-50 border border-[#E2E8F0] shrink-0">
                          <ProductImage
                            src={prod.coverImage}
                            alt={prod.title}
                            className="w-full h-auto object-contain block rounded-lg"
                          />
                        </div>
                        <span className="text-xs font-semibold text-[#0F172A] truncate">
                          {prod.title}
                        </span>
                      </div>
                      <span className="text-xs font-bold font-mono-tabular text-[#E11D48] shrink-0">
                        {formatINRShort(prod.price)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Slide-Out Hamburger Menu Drawer */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40">
          <div className="w-full max-w-xs bg-white h-full border-l border-[#E2E8F0] flex flex-col justify-between p-6 overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
                <div>
                  <p className="font-display text-lg font-extrabold text-[#0F172A]">
                    NOVA PRODUCTS
                  </p>
                  <p className="text-xs text-slate-500">
                    Premium Digital Products & Reels Vault
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMenuOpen(false)}
                  aria-label="Close menu"
                  className="min-h-[40px] min-w-[40px] rounded-xl border border-[#E2E8F0] flex items-center justify-center text-slate-600 hover:border-slate-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="flex flex-col space-y-1">
                <Link
                  to="/"
                  onClick={() => setIsMenuOpen(false)}
                  className="min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-800 hover:bg-slate-100 flex items-center justify-between transition-colors duration-150"
                >
                  <span>Home Storefront</span>
                </Link>
                <Link
                  to="/catalog?category=Reels+Bundles"
                  onClick={() => setIsMenuOpen(false)}
                  className="min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-800 hover:bg-slate-100 flex items-center justify-between transition-colors duration-150"
                >
                  <span>Reels Bundles</span>
                </Link>
                <Link
                  to="/catalog?category=eBooks+%26+Guides"
                  onClick={() => setIsMenuOpen(false)}
                  className="min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#E11D48] bg-rose-50/70 hover:bg-rose-50 flex items-center justify-between transition-colors duration-150"
                >
                  <span>eBooks & PDF Guides</span>
                  <BookOpen className="w-4 h-4" />
                </Link>
                <Link
                  to="/catalog?category=Creator+Assets+%26+Templates"
                  onClick={() => setIsMenuOpen(false)}
                  className="min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-800 hover:bg-slate-100 flex items-center justify-between transition-colors duration-150"
                >
                  <span>Creator Assets & Templates</span>
                </Link>
                <Link
                  to="/catalog?preview=video"
                  onClick={() => setIsMenuOpen(false)}
                  className="min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-800 hover:bg-slate-100 flex items-center justify-between transition-colors duration-150"
                >
                  <span>Demo Video Previews</span>
                </Link>
                <Link
                  to="/faq"
                  onClick={() => setIsMenuOpen(false)}
                  className="min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-800 hover:bg-slate-100 flex items-center justify-between transition-colors duration-150"
                >
                  <span>FAQ & Resell License Info</span>
                </Link>
                <Link
                  to="/about"
                  onClick={() => setIsMenuOpen(false)}
                  className="min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-800 hover:bg-slate-100 flex items-center justify-between transition-colors duration-150"
                >
                  <span>About NOVA PRODUCTS</span>
                </Link>
                <Link
                  to="/contact"
                  onClick={() => setIsMenuOpen(false)}
                  className="min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-800 hover:bg-slate-100 flex items-center justify-between transition-colors duration-150"
                >
                  <span>Contact & WhatsApp Support</span>
                </Link>
              </nav>
            </div>

            <div className="pt-6 border-t border-[#E2E8F0] space-y-3">
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0F172A] text-white text-xs font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors duration-150"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Open Admin Dashboard</span>
                </Link>
              )}
              <p className="text-[11px] text-center text-slate-500">
                Instant Google Drive & PDF Delivery · Safe UPI Pay
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Slide-Out Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40">
          <div className="w-full max-w-md bg-white h-full border-l border-[#E2E8F0] flex flex-col justify-between overflow-hidden">
            {/* Drawer Header */}
            <div className="p-5 border-b border-[#E2E8F0] flex items-center justify-between bg-[#0F172A] text-white">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-rose-400" />
                <div>
                  <h2 className="font-display text-base font-bold">
                    Your Digital Bundle Cart ({cartCount})
                  </h2>
                  <p className="text-[11px] text-emerald-400">
                    Direct CredibleEarning Checkout · Instant Access
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Close cart drawer"
                className="min-h-[38px] min-w-[38px] rounded-xl bg-slate-800 text-slate-200 flex items-center justify-center hover:bg-slate-700 transition-colors duration-150 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Cart Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cartItems.length === 0 ? (
                <div className="text-center py-14 space-y-3">
                  <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-base font-bold text-[#0F172A]">
                    Your cart is currently empty
                  </p>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto">
                    Explore our viral AI Reels bundles, PDF eBooks, and creator toolkits starting at just ₹49.
                  </p>
                  <Link
                    to="/catalog"
                    onClick={() => setIsCartOpen(false)}
                    className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#E11D48] text-white text-xs font-bold hover:bg-rose-700 transition-colors duration-150"
                  >
                    Browse All Products
                  </Link>
                </div>
              ) : (
                <>
                  {cartItems.map((item) => {
                    const activePrice =
                      typeof item.customUnitPrice === 'number'
                        ? item.customUnitPrice
                        : item.product.price;
                    return (
                      <div
                        key={item.product.id}
                        className="flex items-start justify-between gap-3 p-3.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]"
                      >
                        <div className="w-16 rounded-xl overflow-hidden bg-white shrink-0 border border-[#E2E8F0]">
                          <ProductImage
                            src={item.product.coverImage}
                            alt={item.product.title}
                            className="w-full h-auto object-contain block rounded-xl"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 text-[11px] text-[#059669] font-semibold mb-0.5">
                            <span>
                              {item.isBumpAddon
                                ? 'Exclusive Order Bump Add-On'
                                : item.product.qualityBadge}
                            </span>
                          </div>
                          <Link
                            to={`/product/${item.product.slug}`}
                            onClick={() => setIsCartOpen(false)}
                            className="text-xs sm:text-sm font-bold text-[#0F172A] hover:text-[#E11D48] line-clamp-2 transition-colors duration-150"
                          >
                            {item.product.title}
                          </Link>
                          <div className="flex items-center justify-between gap-2 mt-1">
                            <div className="flex items-baseline gap-2 font-mono-tabular">
                              <span className="text-sm font-extrabold text-[#E11D48]">
                                {formatINR(activePrice)}
                              </span>
                              {item.product.originalPrice > activePrice && (
                                <span className="text-xs text-slate-400 line-through">
                                  {formatINR(item.product.originalPrice)}
                                </span>
                              )}
                            </div>
                            <a
                              href={item.product.checkoutUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => trackCheckoutClick(item.product, activePrice)}
                              className="text-[11px] font-bold text-[#E11D48] hover:underline inline-flex items-center gap-0.5"
                            >
                              <span>Direct Link</span>
                              <ArrowUpRight className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.product.id)}
                          aria-label={`Remove ${item.product.title}`}
                          className="min-h-[36px] min-w-[36px] rounded-lg text-slate-400 hover:text-[#E11D48] flex items-center justify-center transition-colors duration-150 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </>
              )}
            </div>

            {/* Cart Footer */}
            {cartItems.length > 0 && (
              <div className="p-5 border-t border-[#E2E8F0] bg-[#F8FAFC] space-y-3">
                <div className="flex items-center justify-between text-xs text-[#059669] font-semibold">
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Direct CredibleEarning Checkout
                  </span>
                  <span>Safe UPI Pay</span>
                </div>

                <div className="flex items-baseline justify-between pt-1">
                  <span className="text-sm font-bold text-slate-700">
                    Total Payable Amount:
                  </span>
                  <span className="text-xl font-extrabold font-mono-tabular text-[#0F172A]">
                    {formatINR(cartTotal)}
                  </span>
                </div>

                <a
                  href={primaryCheckoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (cartItems[0]?.product) {
                      trackCheckoutClick(cartItems[0].product, cartTotal);
                    }
                  }}
                  className="w-full min-h-[50px] px-5 py-3 rounded-xl bg-[#E11D48] text-white text-sm font-extrabold hover:bg-rose-700 transition-colors duration-150 flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4 fill-white" />
                  <span>Proceed to CredibleEarning — {formatINRShort(cartTotal)}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={clearCart}
                  className="w-full text-center text-xs text-slate-500 hover:text-slate-800 py-1 cursor-pointer"
                >
                  Clear Cart
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Clean Storefront Footer */}
      <footer className="border-t border-[#E2E8F0] bg-[#0F172A] text-slate-300 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
            <div className="md:col-span-2 space-y-3">
              <Link
                to="/"
                className="font-display text-xl font-extrabold tracking-tight text-white inline-block"
              >
                NOVA PRODUCTS
              </Link>
              <p className="text-xs text-emerald-400 font-semibold">
                Premium Digital Products, eBooks & Reels Vault · Instant Access
              </p>
              <p className="text-sm text-slate-400 max-w-md leading-relaxed">
                India’s trusted digital marketplace for original creator PDF eBooks, 1080p/4K no-watermark AI Reels bundles, 3D Cartoon Moral Story packs, and licensed Resell/PLR digital assets.
              </p>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-white tracking-wide">
                Categories & Guides
              </h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <Link
                    to="/catalog?category=Reels+Bundles"
                    className="hover:text-white transition-colors duration-150"
                  >
                    Reels Bundles (1080p / 4K)
                  </Link>
                </li>
                <li>
                  <Link
                    to="/catalog?category=eBooks+%26+Guides"
                    className="hover:text-white transition-colors duration-150"
                  >
                    eBooks & PDF Guides
                  </Link>
                </li>
                <li>
                  <Link
                    to="/catalog?category=Creator+Assets+%26+Templates"
                    className="hover:text-white transition-colors duration-150"
                  >
                    Creator Assets & Templates
                  </Link>
                </li>
                <li>
                  <Link to="/faq" className="hover:text-white transition-colors duration-150">
                    FAQ & PLR Resell License Info
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-white tracking-wide">
                Support & Information
              </h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <Link to="/about" className="hover:text-white transition-colors duration-150">
                    About NOVA PRODUCTS
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors duration-150">
                    Contact & WhatsApp Support
                  </Link>
                </li>
                <li>
                  <a
                    href="/sitemap.xml"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors duration-150"
                  >
                    XML Sitemap (/sitemap.xml)
                  </a>
                </li>
                <li>
                  <a
                    href="/robots.txt"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors duration-150"
                  >
                    Crawler Rules (/robots.txt)
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-2.5">
              <span
                onClick={handleCopyrightOwnerTap}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    handleCopyrightOwnerTap();
                  }
                }}
                className="select-none cursor-pointer hover:text-slate-300 transition-colors duration-150"
                title="© NOVA PRODUCTS"
              >
                © {new Date().getFullYear()} NOVA PRODUCTS. All rights reserved.
              </span>
              <Link
                to="/admin"
                aria-label="Owner Access"
                title="Owner Access (#admin)"
                className="inline-flex items-center gap-1 text-[11px] text-slate-600 hover:text-slate-400 transition-colors duration-150"
              >
                <Lock className="w-3 h-3" />
                <span className="sr-only sm:not-sr-only">Owner Access</span>
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-slate-300">
              <span>Direct CredibleEarning Checkout</span>
              <span aria-hidden="true">·</span>
              <span>Instant Drive & PDF Delivery</span>
              <span aria-hidden="true">·</span>
              <span>Licensed PLR & Original Guides</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar: Home, eBooks, Bundles, Cart */}
      {!isProductDetailPage && (
        <nav
          aria-label="Mobile Bottom Navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#E2E8F0] grid grid-cols-4 items-center h-15 px-1"
        >
          <Link
            to="/"
            className={`min-h-[44px] flex flex-col items-center justify-center transition-colors duration-150 ${
              location.pathname === '/'
                ? 'text-[#E11D48] font-bold'
                : 'text-slate-600'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[11px] tracking-tight mt-0.5 whitespace-nowrap">
              Home
            </span>
          </Link>

          <Link
            to="/catalog?category=eBooks+%26+Guides"
            className={`min-h-[44px] flex flex-col items-center justify-center transition-colors duration-150 ${
              location.search.includes('eBooks')
                ? 'text-[#E11D48] font-bold'
                : 'text-slate-600'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span className="text-[11px] tracking-tight mt-0.5 whitespace-nowrap">
              eBooks
            </span>
          </Link>

          <Link
            to="/catalog"
            className={`min-h-[44px] flex flex-col items-center justify-center transition-colors duration-150 ${
              location.pathname === '/catalog' &&
              !location.search.includes('eBooks')
                ? 'text-[#E11D48] font-bold'
                : 'text-slate-600'
            }`}
          >
            <Grid className="w-5 h-5" />
            <span className="text-[11px] tracking-tight mt-0.5 whitespace-nowrap">
              Bundles
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="min-h-[44px] flex flex-col items-center justify-center text-[#0F172A] font-bold cursor-pointer"
          >
            <div className="relative">
              <ShoppingBag className="w-5 h-5 text-[#E11D48]" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 bg-[#E11D48] text-white text-[9px] font-mono-tabular font-bold px-1 rounded-full">
                  {cartCount}
                </span>
              )}
            </div>
            <span className="text-[11px] font-mono-tabular tracking-tight mt-0.5 whitespace-nowrap text-[#E11D48]">
              Cart ({formatINRShort(cartTotal)})
            </span>
          </button>
        </nav>
      )}
    </div>
  );
}

function useMemoCheckoutUrl(
  cartItems: {
    product: { checkoutUrl: string; comboCheckoutUrl?: string; slug: string };
    isBumpAddon?: boolean;
  }[]
) {
  if (cartItems.length === 0) return 'https://credibleearning.com/checkout';
  const primary = cartItems[0].product;
  if (cartItems.length === 1) return primary.checkoutUrl;
  if (primary.comboCheckoutUrl && primary.comboCheckoutUrl.trim().length > 0) {
    return primary.comboCheckoutUrl.trim();
  }
  return primary.checkoutUrl;
}
