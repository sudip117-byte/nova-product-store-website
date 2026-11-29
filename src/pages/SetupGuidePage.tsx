import React from 'react';
import { Link } from 'react-router-dom';
import {
  Smartphone,
  ShieldCheck,
  Upload,
  Link2,
  Globe,
  Search,
  ArrowRight,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

export function SetupGuidePage() {
  const appOrigin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://ais-pre-efl6ueyluods7cyvj2xan6-999734628244.asia-east1.run.app';

  return (
    <>
      <SeoHead
        title="Step-by-Step Android Owner Setup & Deployment Guide | NOVA PRODUCTS"
        description="Complete beginner-friendly guide for managing, publishing, and indexing your NOVA PRODUCTS digital marketplace using only an Android phone."
        canonicalPath="/setup-guide"
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="border-b border-slate-200 pb-8 mb-10">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 mb-2">
            <span>Beginner Handbook</span>
            <span aria-hidden="true">·</span>
            <span>No Coding Required</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-3">
            Android Setup & Free Deployment Guide
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Designed specifically for a non-technical store owner using only an Android smartphone. Follow these 6 simple steps to log in, add your digital products, connect your CredibleEarning checkout links, and publish your marketplace live.
          </p>
        </div>

        <div className="space-y-6">
          {/* Step 1 */}
          <div className="border border-slate-200 rounded-2xl p-6 bg-white">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">
                Step 1: Log Into Your Admin Dashboard on Android
              </h2>
            </div>
            <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700 leading-relaxed">
              <li>
                Navigate to <code>/#admin</code> (for example, <code>{appOrigin}/#admin</code>) OR scroll to the bottom footer and tap the <strong>“© NOVA PRODUCTS”</strong> copyright text 5 times quickly (or tap the subtle <strong>Owner Access</strong> lock icon).
              </li>
              <li>
                Tap <strong>Sign in with Google</strong> using your verified owner Gmail account (<code>sudipnewbuzz2511@gmail.com</code>).
              </li>
            </ol>
          </div>

          {/* Step 2 */}
          <div className="border border-slate-200 rounded-2xl p-6 bg-white">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600 shrink-0">
                <Upload className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">
                Step 2: Add Products, Photos & Demo Videos from Your Phone Gallery
              </h2>
            </div>
            <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700 leading-relaxed">
              <li>
                In the Admin Dashboard, tap the blue <strong>+ Add New Product</strong> button.
              </li>
              <li>
                Type your <strong>Product Name</strong>, <strong>Price</strong>, and <strong>Original Price</strong>. The discount percentage calculates automatically.
              </li>
              <li>
                Under <strong>Cover Image</strong>, tap <strong>Upload from Android Gallery</strong> and pick your product cover image from your phone. The app automatically optimizes and compresses your image so it loads fast on mobile networks and saves permanently in your database.
              </li>
              <li>
                Under <strong>Demo Video Preview</strong>, either paste a video link (YouTube, Vimeo, or MP4 link) OR tap <strong>Upload Video File</strong> from your phone. A live video player appears right inside the form so you can test playback before saving.
              </li>
            </ol>
          </div>

          {/* Step 3 */}
          <div className="border border-slate-200 rounded-2xl p-6 bg-white">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600 shrink-0">
                <Link2 className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">
                Step 3: Connect Your CredibleEarning Checkout URLs
              </h2>
            </div>
            <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700 leading-relaxed">
              <li>
                Open your CredibleEarning dashboard in another tab on your Android browser and copy the payment/checkout link for your digital product.
              </li>
              <li>
                Paste that link into the <strong>CredibleEarning Checkout URL</strong> box in your NOVA PRODUCTS product editor (it must start with <code>https://</code>).
              </li>
              <li>
                Tap <strong>Test Checkout Link</strong> inside the editor to verify it opens your exact checkout page, then tap <strong>Save & Publish Product</strong>.
              </li>
            </ol>
          </div>

          {/* Step 4 */}
          <div className="border border-slate-200 rounded-2xl p-6 bg-white">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600 shrink-0">
                <Globe className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">
                Step 4: Free Deployment & Sharing Your Live Store URL
              </h2>
            </div>
            <div className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
              <p>
                Your application is already backed by a real Google Cloud / Firebase Firestore database and hosted for free in this integrated Cloud Run environment—no paid APIs, paid templates, or monthly hosting subscriptions required.
              </p>
              <p>
                To publish updates or share your store with customers on WhatsApp, Instagram, Telegram, or YouTube:
              </p>
              <ul className="list-disc list-inside space-y-1.5">
                <li>
                  Tap the <strong>Share / Deploy</strong> button in the top bar of your AI Studio workspace to get your public live URL.
                </li>
                <li>
                  Open your public URL (`{appOrigin}`) in Chrome on Android and tap <strong>Add to Home Screen</strong> so you can open NOVA PRODUCTS like a native app icon on your phone.
                </li>
              </ul>
            </div>
          </div>

          {/* Step 5 */}
          <div className="border border-slate-200 rounded-2xl p-6 bg-white">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600 shrink-0">
                <Search className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">
                Step 5: Google Search Console & SEO Setup (Honest Best Practices)
              </h2>
            </div>
            <div className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
              <p>
                Every product you create automatically generates a clean URL slug (e.g., <code>/product/your-product-slug</code>), custom SEO Meta Title and Description, OpenGraph social share cards, and Schema.org <code>Product</code> structured data.
              </p>
              <ol className="list-decimal list-inside space-y-1.5">
                <li>
                  Visit <strong>search.google.com/search-console</strong> on your Android browser and add your live website URL under <strong>URL Prefix</strong>.
                </li>
                <li>
                  In your NOVA PRODUCTS <strong>Admin Dashboard → SEO & Sitemap</strong> tab, copy or download your live XML Sitemap (also served at <code>{appOrigin}/sitemap.xml</code>) and submit <code>/sitemap.xml</code> in Google Search Console.
                </li>
                <li>
                  <strong>Important SEO Note:</strong> Proper technical SEO, structured data, and sitemaps help Google crawl and understand your product pages accurately, but no tool or platform can promise guaranteed Google rankings. Rankings depend on product quality, helpful descriptions, and real customer demand over time.
                </li>
              </ol>
            </div>
          </div>

          {/* Step 6 CTA */}
          <div className="p-6 rounded-2xl border border-sky-200 bg-sky-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Smartphone className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Ready to manage your store?
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Open the Admin Dashboard now to test adding products, uploading images, previewing videos, and checking your CredibleEarning checkout links.
                </p>
              </div>
            </div>
            <Link
              to="/admin"
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>Open Admin Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
