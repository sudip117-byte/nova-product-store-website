import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  getDoc,
  getDocs,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  isAllowedAdminEmail,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  DigitalProduct,
  ProductCategory,
  CustomerInquiry,
  ProductRequest,
  AnalyticsEvent,
  ProductStats,
  CartItem,
  HomeStoreSeoConfig,
  CloudinaryConfig,
  DEFAULT_CLOUDINARY_CONFIG,
  BLUEPRINT_CONSTRAINTS,
  slugifyText,
  isEbookCategory,
  generateRealisticIndianReviews,
} from '../types';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PRODUCTS,
  DEFAULT_HOME_SEO,
  DEFAULT_DRIVE_PROOF_SCREENSHOTS,
  DEFAULT_EBOOK_SAMPLE_PAGES,
} from '../data/defaultCatalog';

export interface ProductInput {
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
}

export interface CategoryInput {
  name: string;
  slug: string;
  description: string;
  order: number;
  published: boolean;
}

export interface InquiryInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ProductRequestInput {
  productType: string;
  requestedTitle: string;
  contactInfo: string;
}

interface StoreContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  products: DigitalProduct[];
  publishedProducts: DigitalProduct[];
  categories: ProductCategory[];
  inquiries: CustomerInquiry[];
  productRequests: ProductRequest[];
  analyticsEvents: AnalyticsEvent[];
  productStatsMap: Record<string, number>;
  homeSeo: HomeStoreSeoConfig;
  saveHomeSeo: (next: HomeStoreSeoConfig) => void;
  cloudinaryConfig: CloudinaryConfig;
  saveCloudinaryConfig: (next: CloudinaryConfig) => Promise<void>;
  cartItems: CartItem[];
  cartCount: number;
  cartTotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (
    product: DigitalProduct,
    options?: { isBumpAddon?: boolean; customUnitPrice?: number; openDrawer?: boolean }
  ) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  loadingData: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  saveProduct: (input: ProductInput, existingId?: string) => Promise<string>;
  toggleProductStatus: (
    productId: string,
    field: 'published' | 'featured' | 'isOrderBump' | 'isRecommended',
    value: boolean
  ) => Promise<void>;
  removeProduct: (productId: string) => Promise<void>;
  saveCategory: (input: CategoryInput, existingId?: string) => Promise<void>;
  removeCategory: (categoryId: string) => Promise<void>;
  submitInquiry: (input: InquiryInput) => Promise<void>;
  submitProductRequest: (input: ProductRequestInput) => Promise<void>;
  markProductRequestStatus: (
    requestId: string,
    status: 'pending' | 'added' | 'ignored'
  ) => Promise<void>;
  removeProductRequest: (requestId: string) => Promise<void>;
  trackStoreView: () => Promise<void>;
  trackProductView: (product: DigitalProduct) => Promise<void>;
  trackCheckoutClick: (
    product: DigitalProduct,
    customEstimatedValue?: number
  ) => Promise<void>;
  saveConfirmedProductSales: (
    productId: string,
    confirmedSales: number
  ) => Promise<void>;
  uploadMediaFile: (
    file: File,
    folder: 'covers' | 'videos' | 'gallery' | 'drive_proofs'
  ) => Promise<string>;
  seedInitialCatalogToFirestore: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const LOCAL_PRODUCTS_CACHE_KEY = 'nova_products_inr_catalog_v3';
const LOCAL_CATEGORIES_CACHE_KEY = 'nova_categories_inr_v3';
const LOCAL_INQUIRIES_CACHE_KEY = 'nova_inquiries_persisted_v1';
const LOCAL_REQUESTS_CACHE_KEY = 'nova_product_requests_v2';
const LOCAL_ANALYTICS_CACHE_KEY = 'nova_analytics_events_v1';
const LOCAL_PRODUCT_STATS_CACHE_KEY = 'nova_product_stats_v1';
const LOCAL_CART_CACHE_KEY = 'nova_cart_inr_v3';
const LOCAL_HOME_SEO_KEY = 'nova_home_seo_inr_v3';
const LOCAL_CLOUDINARY_CONFIG_KEY = 'nova_cloudinary_config_v1';

const DEFAULT_SAMPLE_REQUESTS: ProductRequest[] = [
  {
    id: 'req-sample-1',
    productType: 'Reels Bundle',
    requestedTitle: '1000+ AI Motivation & Gym Hustle Reels (No Watermark)',
    contactInfo: '919876543210',
    status: 'pending',
    createdAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
  },
  {
    id: 'req-sample-2',
    productType: 'eBook',
    requestedTitle: 'Faceless YouTube Automation & AdSense Approval eBook (Hinglish)',
    contactInfo: 'rohan.creator@gmail.com',
    status: 'pending',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
];

function loadCachedList<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function saveCachedList<T>(key: string, list: T[]) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // Ignore storage quota warnings on large data URLs
  }
}

function loadHomeSeo(): HomeStoreSeoConfig {
  try {
    const raw = localStorage.getItem(LOCAL_HOME_SEO_KEY);
    if (!raw) return DEFAULT_HOME_SEO;
    return { ...DEFAULT_HOME_SEO, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_HOME_SEO;
  }
}

function loadCloudinaryConfig(): CloudinaryConfig {
  try {
    const raw = localStorage.getItem(LOCAL_CLOUDINARY_CONFIG_KEY);
    if (!raw) return DEFAULT_CLOUDINARY_CONFIG;
    const parsed = JSON.parse(raw);
    return {
      cloudName:
        typeof parsed?.cloudName === 'string'
          ? parsed.cloudName.trim()
          : DEFAULT_CLOUDINARY_CONFIG.cloudName,
      uploadPreset:
        typeof parsed?.uploadPreset === 'string' && parsed.uploadPreset.trim()
          ? parsed.uploadPreset.trim()
          : DEFAULT_CLOUDINARY_CONFIG.uploadPreset,
    };
  } catch {
    return DEFAULT_CLOUDINARY_CONFIG;
  }
}

/**
 * Compresses an uploaded image file (PNG/JPG/WEBP) on Android/desktop using HTML5 Canvas
 * to a max width of 850px and JPEG quality of 0.72 so the resulting base64 string stays under 160 KB
 * (well within Firestore's 1MB document limit).
 */
async function compressImageFileToDataUrl(
  file: File,
  maxWidth = 850,
  quality = 0.72
): Promise<string> {
  const isImageMime = file.type.startsWith('image/');
  const isImageExt = /\.(jpe?g|png|webp|gif|bmp)$/i.test(file.name || '');
  if (!isImageMime && !isImageExt) {
    throw new Error(
      'Invalid file format. Please upload a PNG, JPG, or WEBP image file.'
    );
  }

  return new Promise((resolve, reject) => {
    let settled = false;
    const timeoutId = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(
          new Error(
            'Image compression timed out. Please try a smaller image or paste a direct Image URL.'
          )
        );
      }
    }, 10000);

    const finishResolve = (val: string) => {
      if (!settled) {
        settled = true;
        clearTimeout(timeoutId);
        resolve(val);
      }
    };

    const finishReject = (err: Error) => {
      if (!settled) {
        settled = true;
        clearTimeout(timeoutId);
        reject(err);
      }
    };

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const renderAt = (targetMaxW: number, targetQ: number): string => {
            const scale = Math.min(1, targetMaxW / Math.max(img.width, 1));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(img.width * scale));
            canvas.height = Math.max(1, Math.round(img.height * scale));
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              throw new Error(
                'Could not initialize HTML5 Canvas for image compression.'
              );
            }
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            return canvas.toDataURL('image/jpeg', targetQ);
          };

          const MAX_BASE64_CHARS = 160 * 1024; // <160 KB budget
          let compressed = renderAt(maxWidth, quality);
          if (compressed.length > MAX_BASE64_CHARS) {
            compressed = renderAt(700, 0.6);
          }
          if (compressed.length > MAX_BASE64_CHARS) {
            compressed = renderAt(580, 0.5);
          }
          finishResolve(compressed);
        } catch (err) {
          finishReject(
            err instanceof Error ? err : new Error('Failed to compress image file.')
          );
        }
      };
      img.onerror = () =>
        finishReject(
          new Error(
            'Could not decode this image file. Please select a valid PNG, JPG, or WEBP photo.'
          )
        );
      img.src = String(reader.result);
    };
    reader.onerror = () =>
      finishReject(new Error('Failed to read the selected image file.'));
    reader.readAsDataURL(file);
  });
}

async function uploadFileToCloudinaryUnsigned(
  file: File,
  cloudName: string,
  uploadPreset: string
): Promise<string> {
  const cleanCloud = cloudName.trim();
  const cleanPreset = uploadPreset.trim() || DEFAULT_CLOUDINARY_CONFIG.uploadPreset;
  if (!cleanCloud) {
    throw new Error('Cloudinary Cloud Name is empty.');
  }

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(
    cleanCloud
  )}/auto/upload`;
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', cleanPreset);

  const controller = new AbortController();
  const timeoutMs = file.type.startsWith('video/') ? 60000 : 25000;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload?.secure_url) {
      const apiMsg =
        payload?.error?.message ||
        `HTTP ${response.status} from Cloudinary (${cleanCloud}/${cleanPreset})`;
      throw new Error(apiMsg);
    }
    return String(payload.secure_url);
  } finally {
    clearTimeout(timeoutId);
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [products, setProducts] = useState<DigitalProduct[]>(() =>
    loadCachedList(LOCAL_PRODUCTS_CACHE_KEY, DEFAULT_PRODUCTS)
  );
  const [categories, setCategories] = useState<ProductCategory[]>(() =>
    loadCachedList(LOCAL_CATEGORIES_CACHE_KEY, DEFAULT_CATEGORIES)
  );
  const [inquiries, setInquiries] = useState<CustomerInquiry[]>(() =>
    loadCachedList(LOCAL_INQUIRIES_CACHE_KEY, [])
  );
  const [productRequests, setProductRequests] = useState<ProductRequest[]>(() =>
    loadCachedList(LOCAL_REQUESTS_CACHE_KEY, DEFAULT_SAMPLE_REQUESTS)
  );
  const [analyticsEvents, setAnalyticsEvents] = useState<AnalyticsEvent[]>(() =>
    loadCachedList(LOCAL_ANALYTICS_CACHE_KEY, [])
  );
  const [productStatsMap, setProductStatsMap] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_PRODUCT_STATS_CACHE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const [homeSeo, setHomeSeo] = useState<HomeStoreSeoConfig>(() => loadHomeSeo());
  const [cloudinaryConfig, setCloudinaryConfig] = useState<CloudinaryConfig>(() =>
    loadCloudinaryConfig()
  );

  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    loadCachedList(LOCAL_CART_CACHE_KEY, [])
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const currentUserEmail =
    user?.email || user?.providerData?.[0]?.email || null;

  const isFirebaseAdmin = Boolean(
    user && isAllowedAdminEmail(currentUserEmail)
  );

  const isAdmin = isFirebaseAdmin;

  // 1. Track Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const saveHomeSeo = (next: HomeStoreSeoConfig) => {
    setHomeSeo(next);
    try {
      localStorage.setItem(LOCAL_HOME_SEO_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota
    }
  };

  const saveCloudinaryConfig = async (next: CloudinaryConfig) => {
    const sanitized: CloudinaryConfig = {
      cloudName: (next.cloudName || '').trim().slice(0, 100),
      uploadPreset:
        (next.uploadPreset || '').trim().slice(0, 100) ||
        DEFAULT_CLOUDINARY_CONFIG.uploadPreset,
    };
    setCloudinaryConfig(sanitized);
    try {
      localStorage.setItem(LOCAL_CLOUDINARY_CONFIG_KEY, JSON.stringify(sanitized));
    } catch {
      // Ignore quota
    }

    if (auth.currentUser && isFirebaseAdmin) {
      try {
        await setDoc(doc(db, 'settings', 'cloudinary'), {
          cloudName: sanitized.cloudName,
          uploadPreset: sanitized.uploadPreset,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'settings/cloudinary');
      }
    }
  };

  // Cart Actions
  const addToCart = (
    product: DigitalProduct,
    options?: { isBumpAddon?: boolean; customUnitPrice?: number; openDrawer?: boolean }
  ) => {
    setCartItems((prev) => {
      const existingIdx = prev.findIndex((item) => item.product.id === product.id);
      let next: CartItem[];
      if (existingIdx > -1) {
        next = prev.map((item, idx) =>
          idx === existingIdx
            ? {
                ...item,
                isBumpAddon: options?.isBumpAddon ?? item.isBumpAddon,
                customUnitPrice: options?.customUnitPrice ?? item.customUnitPrice,
              }
            : item
        );
      } else {
        next = [
          ...prev,
          {
            product,
            quantity: 1,
            isBumpAddon: options?.isBumpAddon,
            customUnitPrice: options?.customUnitPrice,
          },
        ];
      }
      saveCachedList(LOCAL_CART_CACHE_KEY, next);
      return next;
    });
    if (options?.openDrawer !== false) {
      setIsCartOpen(true);
    }
  };

  const removeFromCart = (productId: string) => {
    setCartItems((prev) => {
      const next = prev.filter((item) => item.product.id !== productId);
      saveCachedList(LOCAL_CART_CACHE_KEY, next);
      return next;
    });
  };

  const clearCart = () => {
    setCartItems([]);
    try {
      localStorage.removeItem(LOCAL_CART_CACHE_KEY);
    } catch {
      // Ignore
    }
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = useMemo(() => {
    return cartItems.reduce((sum, item) => {
      const unit =
        typeof item.customUnitPrice === 'number'
          ? item.customUnitPrice
          : item.product.price;
      return sum + unit * item.quantity;
    }, 0);
  }, [cartItems]);

  // 2. Seed initial catalog to Firestore when verified admin logs in and collection is empty
  const seedInitialCatalogToFirestore = useCallback(async () => {
    if (!auth.currentUser || !isFirebaseAdmin) return;
    try {
      const existingSnap = await getDocs(collection(db, 'products'));
      if (existingSnap.empty) {
        for (const item of DEFAULT_PRODUCTS) {
          const docRef = doc(db, 'products', item.id);
          await setDoc(docRef, {
            title: item.title,
            slug: item.slug,
            shortDescription: item.shortDescription,
            description: item.description,
            price: item.price,
            originalPrice: item.originalPrice,
            discountPercent: item.discountPercent,
            category: item.category,
            coverImage: item.coverImage,
            galleryImages: item.galleryImages.slice(0, 6),
            driveProofImages: item.driveProofImages.slice(0, 6),
            demoVideoUrl: item.demoVideoUrl,
            demoReels: (item.demoReels || []).slice(0, 4),
            checkoutUrl: item.checkoutUrl,
            comboCheckoutUrl: item.comboCheckoutUrl || '',
            originalCredit: item.originalCredit || '',
            ebookPages: item.ebookPages || '',
            ebookLanguage: item.ebookLanguage || '',
            buyerReviews: (item.buyerReviews || []).slice(0, 6),
            seoTitle: item.seoTitle,
            seoDescription: item.seoDescription,
            focusKeywords: item.focusKeywords,
            ogImage: item.ogImage || item.coverImage,
            features: item.features.slice(0, 10),
            fileFormat: item.fileFormat,
            qualityBadge: item.qualityBadge,
            stockLeft: item.stockLeft,
            stockTotal: item.stockTotal,
            rating: item.rating,
            reviewCount: item.reviewCount,
            isOrderBump: item.isOrderBump,
            orderBumpPrice: item.orderBumpPrice,
            isRecommended: item.isRecommended,
            featured: item.featured,
            published: item.published,
            authorId: auth.currentUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }

      const catSnap = await getDocs(collection(db, 'categories'));
      if (catSnap.empty) {
        for (const cat of DEFAULT_CATEGORIES) {
          const catRef = doc(db, 'categories', cat.id);
          await setDoc(catRef, {
            name: cat.name,
            slug: cat.slug,
            description: cat.description,
            order: cat.order,
            published: true,
            authorId: auth.currentUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  }, [isFirebaseAdmin]);

  // 3. Subscribe to Firestore /products and /categories
  useEffect(() => {
    if (!authReady) return;

    const productsQuery = isFirebaseAdmin
      ? collection(db, 'products')
      : query(collection(db, 'products'), where('published', '==', true));

    const unsubProducts = onSnapshot(
      productsQuery,
      (snapshot) => {
        if (!snapshot.empty) {
          const fetched: DigitalProduct[] = snapshot.docs.map((docSnap) => {
            const data = docSnap.data();
            const rawPrice = Number(data.price ?? 99);
            const rawOriginal = Number(data.originalPrice ?? 299);
            const catName = String(data.category || 'Reels Bundles');
            const isEbook = isEbookCategory(catName);
            const fallbackDefault = DEFAULT_PRODUCTS.find((p) => p.id === docSnap.id);
            return {
              id: docSnap.id,
              title: String(data.title || ''),
              slug: String(data.slug || docSnap.id),
              shortDescription: String(data.shortDescription || ''),
              description: String(data.description || ''),
              price: rawPrice,
              originalPrice: rawOriginal > rawPrice ? rawOriginal : rawPrice * 3,
              discountPercent: Number(data.discountPercent ?? 67),
              category: catName,
              coverImage: String(data.coverImage || ''),
              galleryImages: Array.isArray(data.galleryImages)
                ? data.galleryImages.map(String)
                : [],
              driveProofImages:
                Array.isArray(data.driveProofImages) && data.driveProofImages.length > 0
                  ? data.driveProofImages.map(String)
                  : isEbook
                  ? DEFAULT_EBOOK_SAMPLE_PAGES
                  : DEFAULT_DRIVE_PROOF_SCREENSHOTS,
              demoVideoUrl: String(data.demoVideoUrl || ''),
              demoReels:
                Array.isArray(data.demoReels) && data.demoReels.length > 0
                  ? data.demoReels.map(String).slice(0, 4)
                  : fallbackDefault?.demoReels || [],
              checkoutUrl: String(
                data.checkoutUrl || 'https://credibleearning.com/checkout'
              ),
              comboCheckoutUrl: String(data.comboCheckoutUrl || ''),
              originalCredit: String(data.originalCredit ?? ''),
              ebookPages: String(data.ebookPages || (isEbook ? '35+ Pages' : '')),
              ebookLanguage: String(
                data.ebookLanguage || (isEbook ? 'Hinglish / English' : '')
              ),
              buyerReviews:
                Array.isArray(data.buyerReviews) && data.buyerReviews.length > 0
                  ? data.buyerReviews.map(String)
                  : generateRealisticIndianReviews(isEbook),
              seoTitle: String(data.seoTitle || data.title || ''),
              seoDescription: String(
                data.seoDescription || data.shortDescription || ''
              ),
              focusKeywords: String(
                data.focusKeywords || 'AI reels bundle India, digital products store'
              ),
              ogImage: String(data.ogImage || data.coverImage || ''),
              features: Array.isArray(data.features)
                ? data.features.map(String)
                : [],
              fileFormat: String(
                data.fileFormat ||
                  (isEbook ? 'Instant PDF Download' : 'Google Drive MP4 Folders')
              ),
              qualityBadge: String(
                data.qualityBadge || (isEbook ? 'PDF E-BOOK' : '1080p / 4K')
              ),
              stockLeft: Number(data.stockLeft ?? 34),
              stockTotal: Number(data.stockTotal ?? 100),
              rating: Number(data.rating ?? 4.9),
              reviewCount: Number(data.reviewCount ?? 142),
              isOrderBump: Boolean(data.isOrderBump ?? false),
              orderBumpPrice: Number(data.orderBumpPrice ?? Math.round(rawPrice * 0.7)),
              isRecommended: Boolean(data.isRecommended ?? true),
              featured: Boolean(data.featured),
              published: Boolean(data.published),
              authorId: String(data.authorId || ''),
              createdAt: data.createdAt,
              updatedAt: data.updatedAt,
            };
          });
          setProducts(fetched);
          saveCachedList(LOCAL_PRODUCTS_CACHE_KEY, fetched);
        } else if (isFirebaseAdmin) {
          seedInitialCatalogToFirestore();
        }
        setLoadingData(false);
      },
      (error) => {
        setLoadingData(false);
        handleFirestoreError(error, OperationType.LIST, 'products');
      }
    );

    const categoriesQuery = isFirebaseAdmin
      ? collection(db, 'categories')
      : query(collection(db, 'categories'), where('published', '==', true));

    const unsubCategories = onSnapshot(
      categoriesQuery,
      (snapshot) => {
        if (!snapshot.empty) {
          const fetchedCats: ProductCategory[] = snapshot.docs
            .map((docSnap) => {
              const d = docSnap.data();
              return {
                id: docSnap.id,
                name: String(d.name || ''),
                slug: String(d.slug || docSnap.id),
                description: String(d.description || ''),
                order: Number(d.order ?? 1),
                published: Boolean(d.published ?? true),
                authorId: String(d.authorId || ''),
              };
            })
            .sort((a, b) => a.order - b.order);
          setCategories(fetchedCats);
          saveCachedList(LOCAL_CATEGORIES_CACHE_KEY, fetchedCats);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'categories');
      }
    );

    let unsubInquiries: (() => void) | undefined;
    let unsubProductRequests: (() => void) | undefined;
    let unsubAnalyticsEvents: (() => void) | undefined;
    let unsubProductStats: (() => void) | undefined;

    if (isFirebaseAdmin) {
      unsubInquiries = onSnapshot(
        collection(db, 'inquiries'),
        (snapshot) => {
          const fetchedInq: CustomerInquiry[] = snapshot.docs.map((docSnap) => {
            const d = docSnap.data();
            return {
              id: docSnap.id,
              name: String(d.name || ''),
              email: String(d.email || ''),
              subject: String(d.subject || ''),
              message: String(d.message || ''),
              createdAt: d.createdAt,
            };
          });
          setInquiries(fetchedInq);
          saveCachedList(LOCAL_INQUIRIES_CACHE_KEY, fetchedInq);
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, 'inquiries');
        }
      );

      unsubProductRequests = onSnapshot(
        collection(db, 'product_requests'),
        (snapshot) => {
          if (!snapshot.empty) {
            const fetchedReqs: ProductRequest[] = snapshot.docs.map((docSnap) => {
              const d = docSnap.data();
              const rawStatus = String(d.status || 'pending');
              return {
                id: docSnap.id,
                productType: String(d.productType || 'Reels Bundle'),
                requestedTitle: String(d.requestedTitle || ''),
                contactInfo: String(d.contactInfo || ''),
                status:
                  rawStatus === 'added'
                    ? 'added'
                    : rawStatus === 'ignored'
                    ? 'ignored'
                    : 'pending',
                createdAt: d.createdAt,
              };
            });
            setProductRequests(fetchedReqs);
            saveCachedList(LOCAL_REQUESTS_CACHE_KEY, fetchedReqs);
          }
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, 'product_requests');
        }
      );

      unsubAnalyticsEvents = onSnapshot(
        collection(db, 'analytics_events'),
        (snapshot) => {
          if (!snapshot.empty) {
            const fetchedEvents: AnalyticsEvent[] = snapshot.docs.map((docSnap) => {
              const d = docSnap.data();
              const rawType = String(d.eventType || 'store_view');
              return {
                id: docSnap.id,
                eventType:
                  rawType === 'checkout_click'
                    ? 'checkout_click'
                    : rawType === 'product_view'
                    ? 'product_view'
                    : 'store_view',
                productId: String(d.productId || 'storefront'),
                productTitle: String(d.productTitle || 'NOVA PRODUCTS Storefront'),
                estimatedValue: Number(d.estimatedValue || 0),
                createdAt: d.createdAt,
              };
            });
            setAnalyticsEvents(fetchedEvents);
            saveCachedList(LOCAL_ANALYTICS_CACHE_KEY, fetchedEvents);
          }
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, 'analytics_events');
        }
      );

      unsubProductStats = onSnapshot(
        collection(db, 'product_stats'),
        (snapshot) => {
          if (!snapshot.empty) {
            const nextMap: Record<string, number> = {};
            snapshot.docs.forEach((docSnap) => {
              const d = docSnap.data() as Partial<ProductStats>;
              nextMap[docSnap.id] = Math.max(0, Number(d.confirmedSales || 0));
            });
            setProductStatsMap((prev) => {
              const merged = { ...prev, ...nextMap };
              try {
                localStorage.setItem(
                  LOCAL_PRODUCT_STATS_CACHE_KEY,
                  JSON.stringify(merged)
                );
              } catch {
                // Ignore
              }
              return merged;
            });
          }
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, 'product_stats');
        }
      );
    }

    let unsubCloudinarySettings: (() => void) | undefined;
    if (isFirebaseAdmin) {
      unsubCloudinarySettings = onSnapshot(
        doc(db, 'settings', 'cloudinary'),
        (docSnap) => {
          if (docSnap.exists()) {
            const d = docSnap.data();
            const synced: CloudinaryConfig = {
              cloudName:
                typeof d.cloudName === 'string'
                  ? d.cloudName.trim()
                  : DEFAULT_CLOUDINARY_CONFIG.cloudName,
              uploadPreset:
                typeof d.uploadPreset === 'string' && d.uploadPreset.trim()
                  ? d.uploadPreset.trim()
                  : DEFAULT_CLOUDINARY_CONFIG.uploadPreset,
            };
            setCloudinaryConfig(synced);
            try {
              localStorage.setItem(
                LOCAL_CLOUDINARY_CONFIG_KEY,
                JSON.stringify(synced)
              );
            } catch {
              // Ignore
            }
          }
        },
        () => {
          // Ignore if settings doc not created yet
        }
      );
    }

    return () => {
      unsubProducts();
      unsubCategories();
      if (unsubInquiries) unsubInquiries();
      if (unsubProductRequests) unsubProductRequests();
      if (unsubAnalyticsEvents) unsubAnalyticsEvents();
      if (unsubProductStats) unsubProductStats();
      if (unsubCloudinarySettings) unsubCloudinarySettings();
    };
  }, [authReady, isFirebaseAdmin, seedInitialCatalogToFirestore]);

  const signInWithGoogle = async () => {
    const result = await signInWithPopup(auth, googleProvider);
    const rawEmail =
      result.user?.email || result.user?.providerData?.[0]?.email || '';
    const signedInEmail = rawEmail.trim().toLowerCase();
    if (!isAllowedAdminEmail(signedInEmail)) {
      await firebaseSignOut(auth);
      throw new Error(
        `Access Denied: "${rawEmail || 'This account'}" is not authorized. Only sudipnewbuzz2511@gmail.com, msdsudip7@gmail.com, or sudipnew507@gmail.com can access the Admin Dashboard.`
      );
    }
  };

  const signOutUser = async () => {
    if (auth.currentUser) {
      await firebaseSignOut(auth);
    }
  };

  // Sanitize & enforce firebase-blueprint.json bounds before writing
  const sanitizeProductPayload = (input: ProductInput, authorId: string) => {
    const c = BLUEPRINT_CONSTRAINTS.product;
    const title = input.title.trim().slice(0, c.titleMax);
    const slug = slugifyText(input.slug || title).slice(0, c.slugMax);
    const shortDescription = (input.shortDescription.trim() || title).slice(
      0,
      c.shortDescriptionMax
    );
    const description = (
      input.description.trim() ||
      `${shortDescription} — Delivered via instant download link.`
    ).slice(0, c.descriptionMax);

    const price = Math.max(c.priceMin, Math.min(c.priceMax, Number(input.price) || 0));
    const originalPrice = Math.max(
      price,
      Math.min(c.priceMax, Number(input.originalPrice) || price)
    );
    const discountPercent =
      originalPrice > price
        ? Math.min(
            c.discountMax,
            Math.max(
              c.discountMin,
              Math.round(((originalPrice - price) / originalPrice) * 100)
            )
          )
        : Math.max(
            c.discountMin,
            Math.min(c.discountMax, Number(input.discountPercent) || 0)
          );

    const category = (input.category.trim() || 'Reels Bundles').slice(
      0,
      c.categoryMax
    );
    const isEbook = isEbookCategory(category);

    const coverImage = (
      input.coverImage.trim() ||
      (isEbook
        ? '/src/assets/images/ebook_instagram_reels_mastery_cover_1795948002332.jpg'
        : DEFAULT_PRODUCTS[0].coverImage)
    ).slice(0, c.coverImageMax);

    const galleryImages = (input.galleryImages || [])
      .map((img) => img.trim())
      .filter((img) => img.length > 0 && img.length <= c.coverImageMax)
      .slice(0, c.galleryImagesMaxCount);

    const driveProofImages = (input.driveProofImages || [])
      .map((img) => img.trim())
      .filter((img) => img.length > 0 && img.length <= c.coverImageMax)
      .slice(0, c.driveProofImagesMaxCount);

    const demoReels = (input.demoReels || [])
      .map((item) => String(item || '').trim().slice(0, c.demoReelItemMax))
      .filter((item) => item.length > 0)
      .slice(0, c.demoReelsMaxCount);

    const firstReelUrl =
      demoReels.length > 0 ? demoReels[0].split('|')[0]?.trim() || '' : '';
    const demoVideoUrl = (input.demoVideoUrl || firstReelUrl || '')
      .trim()
      .slice(0, c.demoVideoUrlMax);

    let checkoutUrl = (input.checkoutUrl || '').trim().slice(0, c.checkoutUrlMax);
    if (!c.checkoutUrlPattern.test(checkoutUrl)) {
      checkoutUrl = `https://credibleearning.com/checkout/${slug}`;
    }

    let comboCheckoutUrl = (input.comboCheckoutUrl || '')
      .trim()
      .slice(0, c.comboCheckoutUrlMax);
    if (comboCheckoutUrl.length > 0 && !c.checkoutUrlPattern.test(comboCheckoutUrl)) {
      comboCheckoutUrl = '';
    }

    const originalCredit = (input.originalCredit || '')
      .trim()
      .slice(0, c.originalCreditMax);
    const ebookPages = (
      input.ebookPages || (isEbook ? '35+ Pages' : '')
    )
      .trim()
      .slice(0, c.ebookPagesMax);
    const ebookLanguage = (
      input.ebookLanguage || (isEbook ? 'Hinglish / English' : '')
    )
      .trim()
      .slice(0, c.ebookLanguageMax);

    const rawReviews =
      Array.isArray(input.buyerReviews) && input.buyerReviews.length > 0
        ? input.buyerReviews
        : generateRealisticIndianReviews(isEbook);
    const buyerReviews = rawReviews
      .map((r) => String(r || '').trim().slice(0, c.buyerReviewItemMax))
      .filter((r) => r.length > 0)
      .slice(0, c.buyerReviewsMaxCount);

    const seoTitle = (
      input.seoTitle.trim() || `${title} (₹${price}) | NOVA PRODUCTS`
    ).slice(0, c.seoTitleMax);
    const seoDescription = (
      input.seoDescription.trim() || shortDescription
    ).slice(0, c.seoDescriptionMax);
    const focusKeywords = (input.focusKeywords || '').trim().slice(0, c.focusKeywordsMax);
    const ogImage = (input.ogImage || coverImage).trim().slice(0, c.ogImageMax);

    const features = (input.features || [])
      .map((f) => f.trim().slice(0, c.featureItemMax))
      .filter((f) => f.length > 0)
      .slice(0, c.featuresMaxCount);

    const fileFormat = (
      input.fileFormat.trim() ||
      (isEbook ? 'Instant PDF Download' : 'Google Drive MP4 Folders (1080p / 4K)')
    ).slice(0, c.fileFormatMax);

    const qualityBadge = (
      input.qualityBadge.trim() || (isEbook ? 'PDF E-BOOK' : '1080p / 4K')
    ).slice(0, c.qualityBadgeMax);

    const stockTotal = Math.max(
      1,
      Math.min(100000, Math.round(Number(input.stockTotal) || 100))
    );
    const stockLeft = Math.max(
      0,
      Math.min(stockTotal, Math.round(Number(input.stockLeft) ?? 34))
    );
    const rating = Math.max(
      1,
      Math.min(5, Number(Number(input.rating || 4.9).toFixed(1)))
    );
    const reviewCount = Math.max(
      0,
      Math.min(1000000, Math.round(Number(input.reviewCount) || 142))
    );
    const orderBumpPrice = Math.max(
      0,
      Math.min(1000000, Number(input.orderBumpPrice) || price)
    );

    return {
      title: title.length >= c.titleMin ? title : 'Nova Digital Bundle',
      slug,
      shortDescription:
        shortDescription.length >= c.shortDescriptionMin
          ? shortDescription
          : 'Premium digital product on NOVA PRODUCTS with instant delivery.',
      description:
        description.length >= c.descriptionMin
          ? description
          : 'Complete digital product with commercial resell license and instant access.',
      price,
      originalPrice,
      discountPercent,
      category,
      coverImage,
      galleryImages: galleryImages.length > 0 ? galleryImages : [coverImage],
      driveProofImages:
        driveProofImages.length > 0
          ? driveProofImages
          : isEbook
          ? DEFAULT_EBOOK_SAMPLE_PAGES
          : DEFAULT_DRIVE_PROOF_SCREENSHOTS.slice(0, 2),
      demoVideoUrl,
      demoReels,
      checkoutUrl,
      comboCheckoutUrl,
      originalCredit,
      ebookPages,
      ebookLanguage,
      buyerReviews:
        buyerReviews.length > 0
          ? buyerReviews
          : generateRealisticIndianReviews(isEbook),
      seoTitle:
        seoTitle.length >= c.seoTitleMin ? seoTitle : `${title} | NOVA PRODUCTS`,
      seoDescription:
        seoDescription.length >= c.seoDescriptionMin
          ? seoDescription
          : 'Premium digital bundle available on NOVA PRODUCTS with instant access.',
      focusKeywords,
      ogImage,
      features:
        features.length > 0
          ? features
          : [
              isEbook
                ? 'Instant High-Resolution PDF Download'
                : 'Instant Verified Google Drive Delivery',
              'Step-by-Step Practical Guide & Commercial License Included',
            ],
      fileFormat,
      qualityBadge,
      stockLeft,
      stockTotal,
      rating,
      reviewCount,
      isOrderBump: Boolean(input.isOrderBump),
      orderBumpPrice,
      isRecommended: Boolean(input.isRecommended),
      featured: Boolean(input.featured),
      published: Boolean(input.published),
      authorId,
    };
  };

  const saveProduct = async (
    input: ProductInput,
    existingId?: string
  ): Promise<string> => {
    const productId =
      existingId ||
      `prod-${slugifyText(input.slug || input.title).slice(0, 48)}-${Date.now().toString(36)}`;
    const authorId = auth.currentUser?.uid || 'admin-local';
    const sanitized = sanitizeProductPayload(input, authorId);

    const existingProduct = products.find((p) => p.id === productId);
    const nextProduct: DigitalProduct = {
      id: productId,
      ...sanitized,
      authorId: existingProduct?.authorId || authorId,
    };

    const updatedList = existingId
      ? products.map((p) => (p.id === productId ? nextProduct : p))
      : [nextProduct, ...products];
    setProducts(updatedList);
    saveCachedList(LOCAL_PRODUCTS_CACHE_KEY, updatedList);

    if (auth.currentUser && isFirebaseAdmin) {
      const docRef = doc(db, 'products', productId);
      try {
        const docSnap = existingId ? await getDoc(docRef) : null;
        if (docSnap && docSnap.exists()) {
          const { authorId: _ignoredAuthor, ...updateFields } = sanitized;
          await updateDoc(docRef, {
            ...updateFields,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(docRef, {
            ...sanitized,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(
          error,
          existingId ? OperationType.UPDATE : OperationType.CREATE,
          `products/${productId}`
        );
      }
    }

    return productId;
  };

  const toggleProductStatus = async (
    productId: string,
    field: 'published' | 'featured' | 'isOrderBump' | 'isRecommended',
    value: boolean
  ) => {
    const target = products.find((p) => p.id === productId);
    if (!target) return;

    const updatedList = products.map((p) =>
      p.id === productId ? { ...p, [field]: value } : p
    );
    setProducts(updatedList);
    saveCachedList(LOCAL_PRODUCTS_CACHE_KEY, updatedList);

    if (auth.currentUser && isFirebaseAdmin) {
      try {
        await updateDoc(doc(db, 'products', productId), {
          published: field === 'published' ? value : target.published,
          featured: field === 'featured' ? value : target.featured,
          isOrderBump: field === 'isOrderBump' ? value : target.isOrderBump,
          isRecommended: field === 'isRecommended' ? value : target.isRecommended,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `products/${productId}`);
      }
    }
  };

  const removeProduct = async (productId: string) => {
    const updatedList = products.filter((p) => p.id !== productId);
    setProducts(updatedList);
    saveCachedList(LOCAL_PRODUCTS_CACHE_KEY, updatedList);

    if (auth.currentUser && isFirebaseAdmin) {
      try {
        await deleteDoc(doc(db, 'products', productId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
      }
    }
  };

  const saveCategory = async (input: CategoryInput, existingId?: string) => {
    const c = BLUEPRINT_CONSTRAINTS.category;
    const name = input.name.trim().slice(0, c.nameMax);
    const slug = slugifyText(input.slug || name).slice(0, c.slugMax);
    const description = (
      input.description.trim() || `${name} collection on NOVA PRODUCTS.`
    ).slice(0, c.descriptionMax);
    const order = Math.max(
      0,
      Math.min(1000, Number(input.order) || categories.length + 1)
    );
    const published = Boolean(input.published ?? true);
    const categoryId = existingId || `cat-${slug}-${Date.now().toString(36)}`;
    const authorId = auth.currentUser?.uid || 'admin-local';

    const nextCat: ProductCategory = {
      id: categoryId,
      name: name.length >= c.nameMin ? name : 'Digital Bundles',
      slug,
      description,
      order,
      published,
      authorId,
    };

    const updatedCats = existingId
      ? categories.map((cat) => (cat.id === categoryId ? nextCat : cat))
      : [...categories, nextCat].sort((a, b) => a.order - b.order);
    setCategories(updatedCats);
    saveCachedList(LOCAL_CATEGORIES_CACHE_KEY, updatedCats);

    if (auth.currentUser && isFirebaseAdmin) {
      const catRef = doc(db, 'categories', categoryId);
      try {
        const catSnap = existingId ? await getDoc(catRef) : null;
        if (catSnap && catSnap.exists()) {
          await updateDoc(catRef, {
            name: nextCat.name,
            slug: nextCat.slug,
            description: nextCat.description,
            order: nextCat.order,
            published: nextCat.published,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(catRef, {
            name: nextCat.name,
            slug: nextCat.slug,
            description: nextCat.description,
            order: nextCat.order,
            published: nextCat.published,
            authorId,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(
          error,
          existingId ? OperationType.UPDATE : OperationType.CREATE,
          `categories/${categoryId}`
        );
      }
    }
  };

  const removeCategory = async (categoryId: string) => {
    const updatedCats = categories.filter((c) => c.id !== categoryId);
    setCategories(updatedCats);
    saveCachedList(LOCAL_CATEGORIES_CACHE_KEY, updatedCats);

    if (auth.currentUser && isFirebaseAdmin) {
      try {
        await deleteDoc(doc(db, 'categories', categoryId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `categories/${categoryId}`);
      }
    }
  };

  const submitInquiry = async (input: InquiryInput) => {
    const c = BLUEPRINT_CONSTRAINTS.inquiry;
    const inquiryId = `inq-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    const payload = {
      name: input.name.trim().slice(0, c.nameMax),
      email: input.email.trim().slice(0, c.emailMax),
      subject: input.subject.trim().slice(0, c.subjectMax),
      message: input.message.trim().slice(0, c.messageMax),
    };

    try {
      await setDoc(doc(db, 'inquiries', inquiryId), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `inquiries/${inquiryId}`);
    }
  };

  const submitProductRequest = async (input: ProductRequestInput) => {
    const c = BLUEPRINT_CONSTRAINTS.productRequest;
    const requestId = `req-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    const productType = (input.productType.trim() || 'Reels Bundle').slice(
      0,
      c.productTypeMax
    );
    const requestedTitle = input.requestedTitle
      .trim()
      .slice(0, c.requestedTitleMax);
    const contactInfo = input.contactInfo.trim().slice(0, c.contactInfoMax);

    const localEntry: ProductRequest = {
      id: requestId,
      productType,
      requestedTitle,
      contactInfo,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    setProductRequests((prev) => {
      const updated = [localEntry, ...prev];
      saveCachedList(LOCAL_REQUESTS_CACHE_KEY, updated);
      return updated;
    });

    try {
      await setDoc(doc(db, 'product_requests', requestId), {
        productType,
        requestedTitle,
        contactInfo,
        status: 'pending',
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.CREATE,
        `product_requests/${requestId}`
      );
    }
  };

  const markProductRequestStatus = async (
    requestId: string,
    status: 'pending' | 'added' | 'ignored'
  ) => {
    setProductRequests((prev) => {
      const updated = prev.map((r) =>
        r.id === requestId ? { ...r, status } : r
      );
      saveCachedList(LOCAL_REQUESTS_CACHE_KEY, updated);
      return updated;
    });

    if (auth.currentUser && isFirebaseAdmin) {
      try {
        await updateDoc(doc(db, 'product_requests', requestId), {
          status,
        });
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.UPDATE,
          `product_requests/${requestId}`
        );
      }
    }
  };

  const removeProductRequest = async (requestId: string) => {
    setProductRequests((prev) => {
      const updated = prev.filter((r) => r.id !== requestId);
      saveCachedList(LOCAL_REQUESTS_CACHE_KEY, updated);
      return updated;
    });

    if (auth.currentUser && isFirebaseAdmin) {
      try {
        await deleteDoc(doc(db, 'product_requests', requestId));
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.DELETE,
          `product_requests/${requestId}`
        );
      }
    }
  };

  // Automatic Firebase Analytics Tracking (Store Views, Product Views, Buy Now Checkout Clicks)
  const recordAnalyticsEvent = useCallback(
    async (
      eventType: 'store_view' | 'product_view' | 'checkout_click',
      productId: string,
      productTitle: string,
      estimatedValue: number
    ) => {
      const c = BLUEPRINT_CONSTRAINTS.analyticsEvent;
      const eventId = `evt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
      const safeProductId = (productId.trim() || 'storefront').slice(0, c.productIdMax);
      const safeTitle = (productTitle.trim() || 'NOVA PRODUCTS Storefront').slice(
        0,
        c.productTitleMax
      );
      const safeValue = Math.max(
        c.estimatedValueMin,
        Math.min(c.estimatedValueMax, Math.round(Number(estimatedValue) || 0))
      );

      const localEvent: AnalyticsEvent = {
        id: eventId,
        eventType,
        productId: safeProductId,
        productTitle: safeTitle,
        estimatedValue: safeValue,
        createdAt: new Date().toISOString(),
      };

      setAnalyticsEvents((prev) => {
        const updated = [localEvent, ...prev].slice(0, 1500);
        saveCachedList(LOCAL_ANALYTICS_CACHE_KEY, updated);
        return updated;
      });

      try {
        await setDoc(doc(db, 'analytics_events', eventId), {
          eventType,
          productId: safeProductId,
          productTitle: safeTitle,
          estimatedValue: safeValue,
          createdAt: serverTimestamp(),
        });
      } catch {
        // Non-blocking analytics write
      }
    },
    []
  );

  const trackStoreView = useCallback(async () => {
    await recordAnalyticsEvent('store_view', 'storefront', 'NOVA PRODUCTS Storefront', 0);
  }, [recordAnalyticsEvent]);

  const trackProductView = useCallback(
    async (product: DigitalProduct) => {
      await recordAnalyticsEvent('product_view', product.id, product.title, 0);
    },
    [recordAnalyticsEvent]
  );

  const trackCheckoutClick = useCallback(
    async (product: DigitalProduct, customEstimatedValue?: number) => {
      const val =
        typeof customEstimatedValue === 'number'
          ? customEstimatedValue
          : product.price;
      await recordAnalyticsEvent('checkout_click', product.id, product.title, val);
    },
    [recordAnalyticsEvent]
  );

  // Track initial storefront session view once per tab session
  useEffect(() => {
    try {
      const sessionFlag = sessionStorage.getItem('nova_store_viewed_v1');
      if (!sessionFlag) {
        sessionStorage.setItem('nova_store_viewed_v1', '1');
        trackStoreView();
      }
    } catch {
      // Ignore sessionStorage restrictions
    }
  }, [trackStoreView]);

  const saveConfirmedProductSales = async (
    productId: string,
    confirmedSales: number
  ) => {
    const c = BLUEPRINT_CONSTRAINTS.productStats;
    const safeSales = Math.max(
      c.confirmedSalesMin,
      Math.min(c.confirmedSalesMax, Math.round(Number(confirmedSales) || 0))
    );

    setProductStatsMap((prev) => {
      const next = { ...prev, [productId]: safeSales };
      try {
        localStorage.setItem(LOCAL_PRODUCT_STATS_CACHE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });

    if (auth.currentUser && isFirebaseAdmin) {
      try {
        await setDoc(doc(db, 'product_stats', productId), {
          productId,
          confirmedSales: safeSales,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `product_stats/${productId}`
        );
      }
    }
  };

  const uploadMediaFile = async (
    file: File,
    _folder: 'covers' | 'videos' | 'gallery' | 'drive_proofs'
  ): Promise<string> => {
    const cloudName = (cloudinaryConfig.cloudName || '').trim();
    const uploadPreset =
      (cloudinaryConfig.uploadPreset || '').trim() ||
      DEFAULT_CLOUDINARY_CONFIG.uploadPreset;

    const isVideo =
      file.type.startsWith('video/') ||
      /\.(mp4|mov|webm|m4v)$/i.test(file.name || '');

    if (isVideo) {
      if (!cloudName) {
        throw new Error(
          'Cloudinary Cloud Name is empty. Please set your Cloud Name (e.g. zblxdxl8) and Unsigned Upload Preset (nova_unsigned) in the Cloudinary Media Storage card, or paste a direct video URL.'
        );
      }
      return await uploadFileToCloudinaryUnsigned(file, cloudName, uploadPreset);
    }

    // For images: Upload directly to Cloudinary if Cloud Name is configured;
    // Fallback to HTML5 Canvas compression (max 850px width, 0.72 JPEG quality, <160KB) if Cloud Name is empty or Cloudinary fails.
    if (cloudName) {
      try {
        return await uploadFileToCloudinaryUnsigned(file, cloudName, uploadPreset);
      } catch {
        // Fallback to local 850px / 0.72 JPEG canvas compression (<160KB) so Firestore saves never fail
        return await compressImageFileToDataUrl(file, 850, 0.72);
      }
    }

    return await compressImageFileToDataUrl(file, 850, 0.72);
  };

  const publishedProducts = products.filter((p) => p.published);

  return (
    <StoreContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        products,
        publishedProducts,
        categories,
        inquiries,
        productRequests,
        analyticsEvents,
        productStatsMap,
        homeSeo,
        saveHomeSeo,
        cloudinaryConfig,
        saveCloudinaryConfig,
        cartItems,
        cartCount,
        cartTotal,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        removeFromCart,
        clearCart,
        loadingData,
        signInWithGoogle,
        signOutUser,
        saveProduct,
        toggleProductStatus,
        removeProduct,
        saveCategory,
        removeCategory,
        submitInquiry,
        submitProductRequest,
        markProductRequestStatus,
        removeProductRequest,
        trackStoreView,
        trackProductView,
        trackCheckoutClick,
        saveConfirmedProductSales,
        uploadMediaFile,
        seedInitialCatalogToFirestore,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside a StoreProvider');
  }
  return ctx;
}
