export interface DemoReelClip {
  url: string;
  title: string;
  subtitle: string;
}

export interface CloudinaryConfig {
  cloudName: string;
  uploadPreset: string;
}

export const DEFAULT_CLOUDINARY_CONFIG: CloudinaryConfig = {
  cloudName: 'zblxdxl8',
  uploadPreset: 'nova_unsigned',
};

export interface DigitalProduct {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  category: string;
  coverImage: string;
  galleryImages: string[];
  driveProofImages: string[];
  demoVideoUrl: string;
  demoReels?: string[];
  checkoutUrl: string;
  comboCheckoutUrl: string;
  originalCredit: string;
  ebookPages: string;
  ebookLanguage: string;
  buyerReviews: string[];
  seoTitle: string;
  seoDescription: string;
  focusKeywords: string;
  ogImage: string;
  features: string[];
  fileFormat: string;
  qualityBadge: string;
  stockLeft: number;
  stockTotal: number;
  rating: number;
  reviewCount: number;
  isOrderBump: boolean;
  orderBumpPrice: number;
  isRecommended: boolean;
  featured: boolean;
  published: boolean;
  authorId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ParsedBuyerReview {
  name: string;
  rating: number;
  comment: string;
  locationOrTag: string;
}

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  order: number;
  published: boolean;
  authorId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CustomerInquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt?: unknown;
}

export interface ProductRequest {
  id: string;
  productType: string;
  requestedTitle: string;
  contactInfo: string;
  status: 'pending' | 'added' | 'ignored';
  createdAt?: unknown;
}

export interface AnalyticsEvent {
  id: string;
  eventType: 'store_view' | 'product_view' | 'checkout_click';
  productId: string;
  productTitle: string;
  estimatedValue: number;
  createdAt?: unknown;
}

export interface ProductStats {
  productId: string;
  confirmedSales: number;
  updatedAt?: unknown;
}

export interface CartItem {
  product: DigitalProduct;
  quantity: number;
  isBumpAddon?: boolean;
  customUnitPrice?: number;
}

export interface HomeStoreSeoConfig {
  metaTitle: string;
  metaDescription: string;
  focusKeywords: string;
  canonicalSlug: string;
  ogImage: string;
  whatsappNumber: string;
}

/**
 * Verbatim validation constants synchronized with firebase-blueprint.json & firestore.rules
 */
export const BLUEPRINT_CONSTRAINTS = {
  product: {
    titleMin: 2,
    titleMax: 140,
    slugMin: 2,
    slugMax: 140,
    slugPattern: /^[a-z0-9-]+$/,
    shortDescriptionMin: 5,
    shortDescriptionMax: 300,
    descriptionMin: 10,
    descriptionMax: 5000,
    priceMin: 0,
    priceMax: 1000000,
    discountMin: 0,
    discountMax: 99,
    categoryMin: 2,
    categoryMax: 60,
    coverImageMax: 750000,
    galleryImagesMaxCount: 6,
    driveProofImagesMaxCount: 6,
    demoVideoUrlMax: 750000,
    demoReelsMaxCount: 4,
    demoReelItemMax: 1500,
    checkoutUrlMin: 8,
    checkoutUrlMax: 1000,
    checkoutUrlPattern: /^https?:\/\/.+/,
    comboCheckoutUrlMax: 1000,
    originalCreditMax: 140,
    ebookPagesMax: 40,
    ebookLanguageMax: 60,
    buyerReviewsMaxCount: 6,
    buyerReviewItemMax: 400,
    seoTitleMin: 2,
    seoTitleMax: 120,
    seoDescriptionMin: 5,
    seoDescriptionMax: 320,
    focusKeywordsMax: 300,
    ogImageMax: 750000,
    featuresMaxCount: 10,
    featureItemMax: 200,
    fileFormatMin: 1,
    fileFormatMax: 120,
    qualityBadgeMax: 40,
  },
  category: {
    nameMin: 2,
    nameMax: 60,
    slugMin: 2,
    slugMax: 60,
    slugPattern: /^[a-z0-9-]+$/,
    descriptionMin: 2,
    descriptionMax: 240,
  },
  inquiry: {
    nameMin: 2,
    nameMax: 100,
    emailMin: 5,
    emailMax: 150,
    emailPattern: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
    subjectMin: 2,
    subjectMax: 160,
    messageMin: 5,
    messageMax: 2000,
  },
  productRequest: {
    productTypeMin: 2,
    productTypeMax: 60,
    requestedTitleMin: 2,
    requestedTitleMax: 200,
    contactInfoMin: 3,
    contactInfoMax: 150,
  },
  analyticsEvent: {
    productIdMin: 1,
    productIdMax: 128,
    productTitleMin: 1,
    productTitleMax: 160,
    estimatedValueMin: 0,
    estimatedValueMax: 1000000,
  },
  productStats: {
    confirmedSalesMin: 0,
    confirmedSalesMax: 1000000,
  },
} as const;

export function slugifyText(value: string): string {
  const cleaned = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140);
  return cleaned.length >= 2 ? cleaned : 'digital-bundle';
}

export function formatINR(amount: number): string {
  return `₹${Number(amount || 0).toFixed(2)}`;
}

export function formatINRShort(amount: number): string {
  const num = Number(amount || 0);
  return Number.isInteger(num) ? `₹${num}` : `₹${num.toFixed(2)}`;
}

export function isEbookCategory(category: string): boolean {
  const lower = (category || '').toLowerCase();
  return (
    lower.includes('ebook') ||
    lower.includes('e-book') ||
    lower.includes('guide') ||
    lower.includes('pdf') ||
    lower.includes('book')
  );
}

export function generateRandomHighRating(): number {
  const choices = [4.7, 4.8, 4.9, 5.0];
  return choices[Math.floor(Math.random() * choices.length)];
}

export function generateRealisticIndianReviews(isEbook = false): string[] {
  if (isEbook) {
    return [
      'Rohan Verma|5|₹49 me best eBook hai, sab step-by-step Hinglish me samjhaya hai! Instant PDF download ho gaya.|Pune · Verified Purchase',
      'Sneha Kulkarni|5|Very practical Instagram & Shorts growth guide. Hooks aur monetization steps ekdum clear hain.|Mumbai · Verified Purchase',
      'Aman Sharma|5|Payment karte hi तुरंत PDF eBook link mil gaya. Beginner creators ke liye must-read guide!|Delhi · Verified Purchase',
      'Priya Patil|4.9|No boring theory — real Indian faceless page examples diye hain. Totally worth every rupee.|Bengaluru · Verified Purchase',
    ];
  }
  return [
    'Rohan Verma|5|Instant Drive link mila, 4K quality mast hai! Ek bhi reel me watermark nahi hai.|Jaipur · Verified Purchase',
    'Sneha Kulkarni|5|PhonePe se payment karte hi Google Drive folder unlock ho gaya. 3rd reel pe 85K views aaye!|Pune · Verified Purchase',
    'Aman Sharma|5|Best bundle at this price. Saare folders sorted hain aur resell license bhi saath mila.|Indore · Verified Purchase',
    'Priya Patil|4.9|Android phone se direct download karke post kar rahi hu. High retention videos hain!|Surat · Verified Purchase',
  ];
}

export function parseBuyerReview(raw: string): ParsedBuyerReview {
  const parts = String(raw || '')
    .split('|')
    .map((s) => s.trim());
  if (parts.length >= 3) {
    const parsedRating = Number(parts[1]);
    return {
      name: parts[0] || 'Verified Creator',
      rating:
        !Number.isNaN(parsedRating) && parsedRating >= 1 && parsedRating <= 5
          ? parsedRating
          : 5,
      comment: parts[2] || 'Instant Google Drive delivery, awesome quality!',
      locationOrTag: parts[3] || 'Verified Purchase',
    };
  }
  return {
    name: 'Rohan Verma',
    rating: 5,
    comment: raw || 'Instant Drive link mila, 4K quality mast hai!',
    locationOrTag: 'Verified Purchase',
  };
}

export function createDefaultDemoReelSlots(
  initialClips?: DemoReelClip[]
): DemoReelClip[] {
  return [0, 1].map((idx) => {
    const existing = initialClips?.[idx];
    return {
      url: existing?.url ? existing.url.trim() : '',
      title: existing?.title?.trim() || `Demo video ${idx + 1}`,
      subtitle:
        existing?.subtitle?.trim() || 'A short preview from this product.',
    };
  });
}

export function serializeDemoReelClips(clips: DemoReelClip[]): string[] {
  return (clips || [])
    .slice(0, 2)
    .map((clip, idx) => {
      const url = (clip.url || '').trim().replace(/\|/g, '%7C');
      if (!url) return '';
      const title = (clip.title || `Demo video ${idx + 1}`)
        .trim()
        .replace(/\|/g, ' ')
        .slice(0, 120);
      const subtitle = (
        clip.subtitle || 'A short preview from this product.'
      )
        .trim()
        .replace(/\|/g, ' ')
        .slice(0, 220);
      return `${url}|${title}|${subtitle}`.slice(
        0,
        BLUEPRINT_CONSTRAINTS.product.demoReelItemMax
      );
    })
    .filter((line) => line.length > 0);
}

export function parseDemoReelClips(
  rawReels?: string[],
  fallbackSingleUrl?: string
): DemoReelClip[] {
  const parsed: DemoReelClip[] = [];
  if (Array.isArray(rawReels) && rawReels.length > 0) {
    rawReels.slice(0, 2).forEach((entry, idx) => {
      const parts = String(entry || '').split('|');
      const url = (parts[0] || '').trim();
      if (url) {
        parsed.push({
          url,
          title: (parts[1] || '').trim() || `Demo video ${idx + 1}`,
          subtitle:
            (parts[2] || '').trim() || 'A short preview from this product.',
        });
      }
    });
  }

  if (parsed.length === 0 && fallbackSingleUrl && fallbackSingleUrl.trim()) {
    parsed.push({
      url: fallbackSingleUrl.trim(),
      title: 'Demo video 1',
      subtitle: 'A short preview from this product.',
    });
  }

  return parsed.slice(0, 2);
}

