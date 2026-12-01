import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Plus,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  ExternalLink,
  Upload,
  CheckCircle2,
  LogOut,
  ShieldCheck,
  FolderPlus,
  MessageSquare,
  Star,
  Zap,
  FolderCheck,
  Sparkles,
  BookOpen,
  RefreshCw,
  Copy,
  ChevronDown,
  ChevronUp,
  AlertCircle,
} from 'lucide-react';
import { useStore, ProductInput, CategoryInput } from '../context/StoreContext';
import {
  DigitalProduct,
  HomeStoreSeoConfig,
  CloudinaryConfig,
  DemoReelClip,
  createDefaultDemoReelSlots,
  serializeDemoReelClips,
  parseDemoReelClips,
  slugifyText,
  formatINRShort,
  isEbookCategory,
  generateRandomHighRating,
  generateRealisticIndianReviews,
} from '../types';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../firebase';
import {
  DEFAULT_DRIVE_PROOF_SCREENSHOTS,
  DEFAULT_EBOOK_SAMPLE_PAGES,
} from '../data/defaultCatalog';
import {
  ProductImage,
  RealProductPreviewsSection,
} from '../components/ProductMedia';
import { SeoHead } from '../components/SeoHead';

const PRIMARY_ADMIN_CATEGORIES = [
  'Reels Bundles',
  'eBooks & Guides',
  'Creator Assets & Templates',
];

const CHATGPT_QUICK_IMPORT_PROMPT = `I will give you my exact Product Name, Price, MRP, and Credibleearning Checkout URL(s). Keep my exact Product Name, Price, MRP, and URLs completely unchanged, and generate high-converting Indian digital store copy, 5 realistic Indian buyer reviews, and complete Google & WhatsApp SEO fields in valid JSON ONLY (no extra text) using this exact schema:
{
  "title": "EXACT_USER_PRODUCT_NAME",
  "subtitle": "short catchy tagline",
  "category": "Bundles | eBooks | Reels | Assets",
  "price": EXACT_USER_PRICE_NUMBER,
  "mrp": EXACT_USER_MRP_NUMBER,
  "stockLeft": 32,
  "totalStock": 100,
  "description": "persuasive bullet points highlighting instant Google Drive delivery, 4K/HD quality, and 100% resell rights",
  "credibleEarningUrl": "EXACT_USER_CHECKOUT_URL",
  "comboUrl": "EXACT_USER_COMBO_URL_OR_SAME",
  "reviews": ["Indian Name|5|Realistic Hindi-English review|City"],
  "seoTitle": "Product Name (₹Price) | NOVA PRODUCTS",
  "seoDescription": "150-char high-CTR Google & WhatsApp share summary with keywords",
  "seoKeywords": "comma-separated high-intent Indian search keywords for this product"
}
Here are my product details:
- Name: [PASTE NAME]
- Price: ₹[PASTE PRICE] (MRP: ₹[PASTE MRP])
- Checkout URL: [PASTE CREDIBLEEARNING LINK]`;

const EMPTY_PRODUCT_FORM: ProductInput = {
  title: '',
  slug: '',
  shortDescription: '',
  description: '',
  price: 99,
  originalPrice: 299,
  discountPercent: 67,
  category: 'Reels Bundles',
  coverImage: '',
  galleryImages: [],
  driveProofImages: DEFAULT_DRIVE_PROOF_SCREENSHOTS.slice(0, 2),
  demoVideoUrl: '',
  demoReels: [],
  checkoutUrl: 'https://credibleearning.com/checkout/',
  comboCheckoutUrl: '',
  originalCredit: '',
  ebookPages: '35+ Pages',
  ebookLanguage: 'Hinglish / English',
  buyerReviews: generateRealisticIndianReviews(false),
  seoTitle: '',
  seoDescription: '',
  focusKeywords: 'AI reels bundle India, creator ebooks Hinglish PDF, digital products store',
  ogImage: '',
  features: [
    'Instant Verified Google Drive / PDF Delivery after UPI Checkout',
    '100% No Logo, No Watermark & Ready-to-Use Digital Files',
    'Resell & Keep 100% Profit (Commercial / PLR License Included)',
    'Lifetime Access on Any Android Phone or Laptop',
  ],
  fileFormat: 'Google Drive MP4 Folders (1080p / 4K)',
  qualityBadge: '1080p / 4K',
  stockLeft: 34,
  stockTotal: 100,
  rating: 4.9,
  reviewCount: 128,
  isOrderBump: true,
  orderBumpPrice: 60,
  isRecommended: true,
  featured: true,
  published: true,
};

export function AdminDashboardPage() {
  const {
    user,
    authReady,
    isAdmin,
    products,
    categories,
    inquiries,
    productRequests,
    analyticsEvents,
    productStatsMap,
    homeSeo,
    saveHomeSeo,
    cloudinaryConfig,
    saveCloudinaryConfig,
    signInWithGoogle,
    signOutUser,
    saveProduct,
    toggleProductStatus,
    removeProduct,
    saveCategory,
    removeCategory,
    markProductRequestStatus,
    removeProductRequest,
    saveConfirmedProductSales,
    uploadMediaFile,
  } = useStore();

  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<
    'products' | 'editor' | 'requests' | 'analytics' | 'categories' | 'seo' | 'inquiries'
  >('products');

  // Product Editor State
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [form, setForm] = useState<ProductInput>(EMPTY_PRODUCT_FORM);
  const [demoReelSlots, setDemoReelSlots] = useState<DemoReelClip[]>(() =>
    createDefaultDemoReelSlots()
  );
  const [featuresText, setFeaturesText] = useState<string>(
    EMPTY_PRODUCT_FORM.features.join('\n')
  );
  const [buyerReviewsText, setBuyerReviewsText] = useState<string>(
    EMPTY_PRODUCT_FORM.buyerReviews.join('\n')
  );
  const [newGalleryUrl, setNewGalleryUrl] = useState<string>('');
  const [newDriveProofUrl, setNewDriveProofUrl] = useState<string>('');
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [uploadingDriveProof, setUploadingDriveProof] = useState(false);
  const [uploadingReelClipIndex, setUploadingReelClipIndex] = useState<number | null>(
    null
  );
  const [mediaUploadError, setMediaUploadError] = useState<string>('');
  const [savingProduct, setSavingProduct] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<string>('');
  const [authError, setAuthError] = useState<string>('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // ChatGPT AI Quick-Import State (Authenticated Admin Editor Only)
  const [aiImportOpen, setAiImportOpen] = useState<boolean>(true);
  const [chatGptPromptCopied, setChatGptPromptCopied] = useState<boolean>(false);
  const [chatGptJsonInput, setChatGptJsonInput] = useState<string>('');
  const [chatGptImportError, setChatGptImportError] = useState<string>('');
  const [chatGptImportSuccess, setChatGptImportSuccess] = useState<string>('');

  // Home Store SEO Form State
  const [homeSeoForm, setHomeSeoForm] = useState<HomeStoreSeoConfig>(homeSeo);

  // Cloudinary Media Storage Form State
  const [cloudinaryForm, setCloudinaryForm] =
    useState<CloudinaryConfig>(cloudinaryConfig);

  useEffect(() => {
    setHomeSeoForm(homeSeo);
  }, [homeSeo]);

  useEffect(() => {
    setCloudinaryForm(cloudinaryConfig);
  }, [cloudinaryConfig]);

  // Category Form State
  const [catForm, setCatForm] = useState<CategoryInput>({
    name: '',
    slug: '',
    description: '',
    order: categories.length + 1,
    published: true,
  });
  const [editingCatId, setEditingCatId] = useState<string | undefined>(undefined);

  const availableCategories = useMemo(() => {
    const list = [...PRIMARY_ADMIN_CATEGORIES];
    categories.forEach((c) => {
      if (!list.some((item) => item.toLowerCase() === c.name.toLowerCase())) {
        list.push(c.name);
      }
    });
    return list;
  }, [categories]);

  const formIsEbook = isEbookCategory(form.category);

  // Open product editor if ?edit=<productId> is in URL
  useEffect(() => {
    const editParam = searchParams.get('edit');
    if (editParam && isAdmin) {
      const found = products.find((p) => p.id === editParam);
      if (found) {
        startEditProduct(found);
      }
    }
  }, [searchParams, isAdmin, products]);

  const showToast = (msg: string) => {
    setFeedbackBanner(msg);
    setTimeout(() => setFeedbackBanner(''), 4500);
  };

  const startCreateProduct = () => {
    setEditingId(undefined);
    const randomRating = generateRandomHighRating();
    const randomReviewCount = Math.floor(96 + Math.random() * 90);
    const freshReviews = generateRealisticIndianReviews(false);
    setForm({
      ...EMPTY_PRODUCT_FORM,
      category: 'Reels Bundles',
      rating: randomRating,
      reviewCount: randomReviewCount,
      buyerReviews: freshReviews,
      demoReels: [],
    });
    setDemoReelSlots(createDefaultDemoReelSlots());
    setFeaturesText(EMPTY_PRODUCT_FORM.features.join('\n'));
    setBuyerReviewsText(freshReviews.join('\n'));
    setChatGptJsonInput('');
    setChatGptImportError('');
    setChatGptImportSuccess('');
    setActiveTab('editor');
    setSearchParams({});
  };

  const startEditProduct = (prod: DigitalProduct) => {
    setEditingId(prod.id);
    const prodIsEbook = isEbookCategory(prod.category);
    const existingReviews =
      prod.buyerReviews && prod.buyerReviews.length > 0
        ? prod.buyerReviews
        : generateRealisticIndianReviews(prodIsEbook);
    const parsedClips = parseDemoReelClips(prod.demoReels, prod.demoVideoUrl);
    setDemoReelSlots(createDefaultDemoReelSlots(parsedClips));
    setForm({
      title: prod.title,
      slug: prod.slug,
      shortDescription: prod.shortDescription,
      description: prod.description,
      price: prod.price,
      originalPrice: prod.originalPrice,
      discountPercent: prod.discountPercent,
      category: prod.category,
      coverImage: prod.coverImage,
      galleryImages: prod.galleryImages || [prod.coverImage],
      driveProofImages:
        prod.driveProofImages && prod.driveProofImages.length > 0
          ? prod.driveProofImages
          : prodIsEbook
          ? DEFAULT_EBOOK_SAMPLE_PAGES
          : DEFAULT_DRIVE_PROOF_SCREENSHOTS.slice(0, 2),
      demoVideoUrl: '',
      demoReels: prod.demoReels || serializeDemoReelClips(parsedClips),
      checkoutUrl: prod.checkoutUrl,
      comboCheckoutUrl: prod.comboCheckoutUrl || '',
      originalCredit: prod.originalCredit || '',
      ebookPages: prod.ebookPages || (prodIsEbook ? '35+ Pages' : ''),
      ebookLanguage: prod.ebookLanguage || (prodIsEbook ? 'Hinglish / English' : ''),
      buyerReviews: existingReviews,
      seoTitle: prod.seoTitle,
      seoDescription: prod.seoDescription,
      focusKeywords: prod.focusKeywords || '',
      ogImage: prod.ogImage || prod.coverImage,
      features: prod.features || [],
      fileFormat:
        prod.fileFormat ||
        (prodIsEbook ? 'Instant PDF Download' : 'Google Drive MP4 Folders'),
      qualityBadge:
        prod.qualityBadge || (prodIsEbook ? 'PDF E-BOOK' : '1080p / 4K'),
      stockLeft: prod.stockLeft ?? 34,
      stockTotal: prod.stockTotal ?? 100,
      rating: prod.rating ?? 4.9,
      reviewCount: prod.reviewCount ?? 128,
      isOrderBump: Boolean(prod.isOrderBump),
      orderBumpPrice: prod.orderBumpPrice ?? 60,
      isRecommended: Boolean(prod.isRecommended ?? true),
      featured: prod.featured,
      published: prod.published,
    });
    setFeaturesText((prod.features || []).join('\n'));
    setBuyerReviewsText(existingReviews.join('\n'));
    setChatGptJsonInput('');
    setChatGptImportError('');
    setChatGptImportSuccess('');
    setActiveTab('editor');
  };

  const handleCopyChatGptPrompt = async () => {
    try {
      await navigator.clipboard.writeText(CHATGPT_QUICK_IMPORT_PROMPT);
      setChatGptPromptCopied(true);
      setTimeout(() => setChatGptPromptCopied(false), 3500);
      showToast('Copied! Paste in ChatGPT & add your Name, Price & URL');
    } catch {
      showToast('Could not access clipboard automatically. Please copy manually.');
    }
  };

  const handleAutoFillFromChatGptJson = () => {
    setChatGptImportError('');
    setChatGptImportSuccess('');
    const raw = chatGptJsonInput.trim();
    if (!raw) {
      setChatGptImportError(
        'Please paste ChatGPT’s JSON response in the box above before clicking Auto-Fill.'
      );
      return;
    }

    try {
      // Strip ```json and ``` markdown code fences if present
      let cleaned = raw
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();

      const firstBrace = cleaned.indexOf('{');
      const lastBrace = cleaned.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        cleaned = cleaned.slice(firstBrace, lastBrace + 1);
      }

      const parsed = JSON.parse(cleaned);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Parsed value is not a valid JSON object.');
      }

      // Map category value ("Bundles | eBooks | Reels | Assets") to storefront category
      const rawCat = String(parsed.category || '').trim();
      const lowerCat = rawCat.toLowerCase();
      let mappedCategory = form.category;
      if (
        lowerCat.includes('ebook') ||
        lowerCat.includes('e-book') ||
        lowerCat.includes('guide') ||
        lowerCat.includes('pdf') ||
        lowerCat.includes('book')
      ) {
        mappedCategory = 'eBooks & Guides';
      } else if (
        lowerCat.includes('asset') ||
        lowerCat.includes('template') ||
        lowerCat.includes('creator')
      ) {
        mappedCategory = 'Creator Assets & Templates';
      } else if (
        lowerCat.includes('reel') ||
        lowerCat.includes('bundle') ||
        lowerCat.includes('story')
      ) {
        mappedCategory = 'Reels Bundles';
      } else if (
        rawCat &&
        availableCategories.some((c) => c.toLowerCase() === lowerCat)
      ) {
        mappedCategory =
          availableCategories.find((c) => c.toLowerCase() === lowerCat) ||
          form.category;
      }

      const nextIsEbook = isEbookCategory(mappedCategory);

      const importedTitle =
        typeof parsed.title === 'string' && parsed.title.trim().length > 0
          ? parsed.title.trim().slice(0, 140)
          : form.title;

      const importedSubtitle =
        typeof parsed.subtitle === 'string' && parsed.subtitle.trim().length > 0
          ? parsed.subtitle.trim().slice(0, 300)
          : typeof parsed.shortDescription === 'string' &&
            parsed.shortDescription.trim().length > 0
          ? parsed.shortDescription.trim().slice(0, 300)
          : form.shortDescription;

      const importedDescription = Array.isArray(parsed.description)
        ? parsed.description
            .map((line: unknown) => String(line || '').trim())
            .filter(Boolean)
            .join('\n')
        : typeof parsed.description === 'string' &&
          parsed.description.trim().length > 0
        ? parsed.description.trim().slice(0, 5000)
        : form.description;

      const parsedPrice = Number(parsed.price);
      const nextPrice =
        !Number.isNaN(parsedPrice) && parsedPrice >= 0 ? parsedPrice : form.price;

      const parsedMrp = Number(parsed.mrp ?? parsed.originalPrice);
      const nextMrp =
        !Number.isNaN(parsedMrp) && parsedMrp >= nextPrice
          ? parsedMrp
          : Math.max(nextPrice, form.originalPrice);

      const nextDiscount =
        nextMrp > nextPrice && nextMrp > 0
          ? Math.min(99, Math.max(0, Math.round(((nextMrp - nextPrice) / nextMrp) * 100)))
          : form.discountPercent;

      const parsedStockLeft = Number(parsed.stockLeft);
      const nextStockLeft =
        !Number.isNaN(parsedStockLeft) && parsedStockLeft >= 0
          ? parsedStockLeft
          : form.stockLeft;

      const parsedTotalStock = Number(parsed.totalStock ?? parsed.stockTotal);
      const nextTotalStock =
        !Number.isNaN(parsedTotalStock) && parsedTotalStock >= 1
          ? parsedTotalStock
          : form.stockTotal;

      const nextCheckoutUrl =
        typeof parsed.credibleEarningUrl === 'string' &&
        parsed.credibleEarningUrl.trim().startsWith('http')
          ? parsed.credibleEarningUrl.trim()
          : typeof parsed.checkoutUrl === 'string' &&
            parsed.checkoutUrl.trim().startsWith('http')
          ? parsed.checkoutUrl.trim()
          : form.checkoutUrl;

      const nextComboUrl =
        typeof parsed.comboUrl === 'string' &&
        parsed.comboUrl.trim().startsWith('http')
          ? parsed.comboUrl.trim()
          : typeof parsed.comboCheckoutUrl === 'string' &&
            parsed.comboCheckoutUrl.trim().startsWith('http')
          ? parsed.comboCheckoutUrl.trim()
          : form.comboCheckoutUrl;

      const importedReviews: string[] = Array.isArray(parsed.reviews)
        ? parsed.reviews
            .map((r: unknown) => String(r || '').trim())
            .filter((line: string) => line.length > 0)
            .slice(0, 6)
        : form.buyerReviews;

      const nextSeoTitle =
        typeof parsed.seoTitle === 'string' && parsed.seoTitle.trim().length > 0
          ? parsed.seoTitle.trim().slice(0, 120)
          : importedTitle
          ? `${importedTitle} (₹${nextPrice}) | NOVA PRODUCTS`.slice(0, 120)
          : form.seoTitle;

      const nextSeoDescription =
        typeof parsed.seoDescription === 'string' &&
        parsed.seoDescription.trim().length > 0
          ? parsed.seoDescription.trim().slice(0, 320)
          : importedSubtitle.slice(0, 320) || form.seoDescription;

      const nextSeoKeywords =
        typeof parsed.seoKeywords === 'string' &&
        parsed.seoKeywords.trim().length > 0
          ? parsed.seoKeywords.trim().slice(0, 300)
          : typeof parsed.focusKeywords === 'string' &&
            parsed.focusKeywords.trim().length > 0
          ? parsed.focusKeywords.trim().slice(0, 300)
          : form.focusKeywords;

      const autoSlug = !editingId
        ? slugifyText(importedTitle || form.slug)
        : form.slug || slugifyText(importedTitle);

      // Update form while keeping coverImage, galleryImages, driveProofImages, ogImage, and 2 Cloudinary Demo Reels untouched
      setForm((prev) => ({
        ...prev,
        title: importedTitle,
        slug: autoSlug,
        shortDescription: importedSubtitle,
        description: importedDescription,
        category: mappedCategory,
        fileFormat: nextIsEbook
          ? 'Instant PDF Download'
          : prev.fileFormat.includes('PDF')
          ? 'Google Drive MP4 Folders (1080p / 4K)'
          : prev.fileFormat,
        qualityBadge: nextIsEbook
          ? 'PDF E-BOOK'
          : prev.qualityBadge === 'PDF E-BOOK'
          ? '1080p / 4K'
          : prev.qualityBadge,
        price: nextPrice,
        originalPrice: nextMrp,
        discountPercent: nextDiscount,
        stockLeft: nextStockLeft,
        stockTotal: nextTotalStock,
        checkoutUrl: nextCheckoutUrl,
        comboCheckoutUrl: nextComboUrl,
        buyerReviews:
          importedReviews.length > 0 ? importedReviews : prev.buyerReviews,
        seoTitle: nextSeoTitle,
        seoDescription: nextSeoDescription,
        focusKeywords: nextSeoKeywords,
      }));

      if (importedReviews.length > 0) {
        setBuyerReviewsText(importedReviews.join('\n'));
      }

      // If ChatGPT included bullet lines in description or a features array, also sync deliverables bullets if helpful
      if (Array.isArray(parsed.features) && parsed.features.length > 0) {
        const cleanFeatures = parsed.features
          .map((f: unknown) => String(f || '').trim())
          .filter(Boolean)
          .slice(0, 10);
        if (cleanFeatures.length > 0) {
          setFeaturesText(cleanFeatures.join('\n'));
        }
      } else {
        const bulletLines = importedDescription
          .split('\n')
          .map((line: string) =>
            line.replace(/^[\s•\-*✅⚡🔥👉✔]+/, '').trim()
          )
          .filter((line: string) => line.length >= 8 && line.length <= 190);
        if (bulletLines.length >= 3) {
          setFeaturesText(bulletLines.slice(0, 8).join('\n'));
        }
      }

      setChatGptImportSuccess(
        'All product, pricing, CredibleEarning URL, review, and SEO fields have been auto-filled! Your Cover Image and 2 Cloudinary Demo Reels were kept untouched.'
      );
      showToast('Product form auto-filled from ChatGPT JSON!');
    } catch (err) {
      setChatGptImportError(
        err instanceof Error
          ? `Invalid JSON: ${err.message}. Please paste the exact JSON block from ChatGPT.`
          : 'Invalid JSON format. Please copy the exact JSON response from ChatGPT and try again.'
      );
    }
  };

  const handleCategorySelectChange = (newCategory: string) => {
    const nextIsEbook = isEbookCategory(newCategory);
    setForm((prev) => {
      const nextFormat = nextIsEbook
        ? prev.fileFormat.includes('MP4')
          ? 'Instant PDF'
          : prev.fileFormat || 'Instant PDF'
        : prev.fileFormat === 'Instant PDF' || prev.fileFormat === 'Instant PDF Download'
        ? 'Google Drive MP4 Folders (1080p / 4K)'
        : prev.fileFormat;

      const nextBadge = nextIsEbook
        ? 'PDF E-BOOK'
        : prev.qualityBadge === 'PDF E-BOOK'
        ? '1080p / 4K'
        : prev.qualityBadge;

      const nextProofs =
        !editingId && nextIsEbook
          ? DEFAULT_EBOOK_SAMPLE_PAGES
          : !editingId && !nextIsEbook
          ? DEFAULT_DRIVE_PROOF_SCREENSHOTS.slice(0, 2)
          : prev.driveProofImages;

      return {
        ...prev,
        category: newCategory,
        fileFormat: nextFormat,
        qualityBadge: nextBadge,
        ebookPages: prev.ebookPages || '35+ Pages',
        ebookLanguage: prev.ebookLanguage || 'Hinglish',
        driveProofImages: nextProofs,
      };
    });
  };

  const handleAutoGenerateIndianReviews = () => {
    const newRating = generateRandomHighRating();
    const newCount = Math.floor(96 + Math.random() * 95);
    const generated = generateRealisticIndianReviews(formIsEbook);
    setForm((prev) => ({
      ...prev,
      rating: newRating,
      reviewCount: newCount,
      buyerReviews: generated,
    }));
    setBuyerReviewsText(generated.join('\n'));
    showToast(
      `Auto-generated ★ ${newRating.toFixed(1)} rating (${newCount} reviews) & 4 verified Indian buyer reviews!`
    );
  };

  const handleTitleChange = (val: string) => {
    const autoSlug = !editingId ? slugifyText(val) : form.slug;
    const autoSeoTitle = !editingId
      ? `${val} (₹${form.price}) | NOVA PRODUCTS`
      : form.seoTitle;
    const autoCheckout =
      !editingId &&
      (form.checkoutUrl === 'https://credibleearning.com/checkout/' ||
        form.checkoutUrl.startsWith('https://credibleearning.com/checkout/'))
        ? `https://credibleearning.com/checkout/${autoSlug}`
        : form.checkoutUrl;

    setForm((prev) => ({
      ...prev,
      title: val,
      slug: autoSlug,
      seoTitle: autoSeoTitle,
      checkoutUrl: autoCheckout,
    }));
  };

  const handlePriceOrOriginalChange = (newPrice: number, newOriginal: number) => {
    const calcDiscount =
      newOriginal > newPrice && newOriginal > 0
        ? Math.round(((newOriginal - newPrice) / newOriginal) * 100)
        : 0;
    setForm((prev) => ({
      ...prev,
      price: newPrice,
      originalPrice: newOriginal,
      discountPercent: Math.min(99, Math.max(0, calcDiscount)),
    }));
  };

  const handleCoverFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    setMediaUploadError('');
    try {
      const uploadedUrl = await uploadMediaFile(file, 'covers');
      setForm((prev) => ({
        ...prev,
        coverImage: uploadedUrl,
        ogImage: prev.ogImage || uploadedUrl,
        galleryImages:
          prev.galleryImages.length === 0
            ? [uploadedUrl]
            : [uploadedUrl, ...prev.galleryImages.filter((u) => u !== uploadedUrl)].slice(
                0,
                6
              ),
      }));
      showToast(
        uploadedUrl.startsWith('https://res.cloudinary.com')
          ? 'Cover image uploaded directly to Cloudinary!'
          : 'Cover image compressed (850px JPEG, <160 KB) and ready to save!'
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Failed to upload cover image file. Please select a valid PNG/JPG/WEBP image or paste a direct Image URL.';
      setMediaUploadError(msg);
      showToast(msg);
    } finally {
      setUploadingCover(false);
      inputEl.value = '';
    }
  };

  const handleGalleryFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;
    setUploadingGallery(true);
    setMediaUploadError('');
    try {
      const uploadedUrl = await uploadMediaFile(file, 'gallery');
      setForm((prev) => ({
        ...prev,
        galleryImages: [...prev.galleryImages, uploadedUrl].slice(0, 6),
      }));
      showToast(
        uploadedUrl.startsWith('https://res.cloudinary.com')
          ? 'Gallery screenshot uploaded directly to Cloudinary!'
          : 'Gallery image compressed (<160 KB) and added.'
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not upload gallery image. Please select a valid PNG/JPG/WEBP image or paste a direct Image URL.';
      setMediaUploadError(msg);
      showToast(msg);
    } finally {
      setUploadingGallery(false);
      inputEl.value = '';
    }
  };

  const handleDriveProofFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;
    setUploadingDriveProof(true);
    setMediaUploadError('');
    try {
      const uploadedUrl = await uploadMediaFile(file, 'drive_proofs');
      setForm((prev) => ({
        ...prev,
        driveProofImages: [...prev.driveProofImages, uploadedUrl].slice(0, 6),
      }));
      showToast(
        uploadedUrl.startsWith('https://res.cloudinary.com')
          ? 'Preview screenshot uploaded directly to Cloudinary!'
          : formIsEbook
          ? 'eBook sample page compressed (<160 KB) and uploaded!'
          : 'Google Drive proof screenshot compressed (<160 KB) and uploaded!'
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not upload preview screenshot. Please select a valid PNG/JPG/WEBP image or paste a direct Image URL.';
      setMediaUploadError(msg);
      showToast(msg);
    } finally {
      setUploadingDriveProof(false);
      inputEl.value = '';
    }
  };

  const updateDemoReelSlot = (
    index: number,
    field: keyof DemoReelClip,
    value: string
  ) => {
    setDemoReelSlots((prev) =>
      prev.map((clip, i) => (i === index ? { ...clip, [field]: value } : clip))
    );
  };

  const handleReelClipFileUpload = async (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;
    setUploadingReelClipIndex(index);
    setMediaUploadError('');
    try {
      const uploadedUrl = await uploadMediaFile(file, 'videos');
      setDemoReelSlots((prev) =>
        prev.map((clip, i) =>
          i === index
            ? {
                ...clip,
                url: uploadedUrl,
                title: clip.title.trim() || `Demo video ${index + 1}`,
                subtitle:
                  clip.subtitle.trim() || 'A short preview from this product.',
              }
            : clip
        )
      );
      showToast(
        `Clip ${index + 1} MP4 uploaded directly to Cloudinary and linked!`
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : `Failed to upload Clip ${index + 1} video to Cloudinary. Verify Cloud Name (${cloudinaryConfig.cloudName || 'zblxdxl8'}) & Unsigned Preset (${cloudinaryConfig.uploadPreset || 'nova_unsigned'}) or paste a direct MP4 URL.`;
      setMediaUploadError(msg);
      showToast(msg);
    } finally {
      setUploadingReelClipIndex(null);
      inputEl.value = '';
    }
  };

  const handleSaveProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const parsedFeatures = featuresText
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .slice(0, 10);

      const parsedReviews = buyerReviewsText
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .slice(0, 6);

      const serializedDemoReels = serializeDemoReelClips(demoReelSlots);
      const autoSlug = slugifyText(form.slug || form.title);
      const autoSeoTitle =
        form.seoTitle.trim() || `${form.title} (₹${form.price}) | NOVA PRODUCTS`;
      const autoSeoDesc =
        form.seoDescription.trim() ||
        form.shortDescription.trim() ||
        form.description.slice(0, 180).trim();
      const autoOgImage = form.ogImage.trim() || form.coverImage.trim();

      await saveProduct(
        {
          ...form,
          slug: autoSlug,
          seoTitle: autoSeoTitle,
          seoDescription: autoSeoDesc,
          ogImage: autoOgImage,
          demoVideoUrl: '',
          demoReels: serializedDemoReels,
          features: parsedFeatures,
          buyerReviews:
            parsedReviews.length > 0
              ? parsedReviews
              : generateRealisticIndianReviews(formIsEbook),
        },
        editingId
      );
      showToast(
        editingId
          ? `Updated "${form.title}" (₹${form.price}) in catalog.`
          : `Created "${form.title}" (₹${form.price}) and published live!`
      );
      setActiveTab('products');
      setSearchParams({});
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Error saving product. Check fields.'
      );
    } finally {
      setSavingProduct(false);
    }
  };

  const handleSaveCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (catForm.name.trim().length < 2) return;
    await saveCategory(
      {
        ...catForm,
        slug: slugifyText(catForm.slug || catForm.name),
      },
      editingCatId
    );
    setCatForm({
      name: '',
      slug: '',
      description: '',
      order: categories.length + 2,
      published: true,
    });
    setEditingCatId(undefined);
    showToast('Category saved.');
  };

  // Dashboard Statistics
  const stats = useMemo(() => {
    const total = products.length;
    const publishedCount = products.filter((p) => p.published).length;
    const ebooksCount = products.filter((p) => isEbookCategory(p.category)).length;
    const avgPrice =
      total > 0
        ? Math.round(products.reduce((acc, item) => acc + item.price, 0) / total)
        : 0;
    const avgDiscount =
      total > 0
        ? Math.round(
            products.reduce((acc, item) => acc + item.discountPercent, 0) / total
          )
        : 0;
    const pendingRequestsCount = productRequests.filter(
      (r) => r.status === 'pending'
    ).length;
    return {
      total,
      publishedCount,
      ebooksCount,
      avgPrice,
      avgDiscount,
      categoriesCount: categories.length,
      inquiriesCount: inquiries.length,
      requestsCount: productRequests.length,
      pendingRequestsCount,
    };
  }, [products, categories, inquiries, productRequests]);

  // Sales & Conversion Analytics Aggregation (Views, Buy Now Clicks, Conversion %, Confirmed CredibleEarning Sales & Net Revenue)
  const analyticsSummary = useMemo(() => {
    let storeViewsCount = 0;
    let totalProductViews = 0;
    let totalCheckoutClicks = 0;
    let estimatedCheckoutRevenue = 0;

    const viewsByProduct: Record<string, number> = {};
    const clicksByProduct: Record<string, number> = {};
    const estRevenueByProduct: Record<string, number> = {};

    analyticsEvents.forEach((evt) => {
      if (evt.eventType === 'store_view') {
        storeViewsCount += 1;
      } else if (evt.eventType === 'product_view') {
        totalProductViews += 1;
        viewsByProduct[evt.productId] = (viewsByProduct[evt.productId] || 0) + 1;
      } else if (evt.eventType === 'checkout_click') {
        totalCheckoutClicks += 1;
        clicksByProduct[evt.productId] = (clicksByProduct[evt.productId] || 0) + 1;
        const val = Number(evt.estimatedValue || 0);
        estimatedCheckoutRevenue += val;
        estRevenueByProduct[evt.productId] =
          (estRevenueByProduct[evt.productId] || 0) + val;
      }
    });

    let totalConfirmedSales = 0;
    let confirmedNetRevenue = 0;

    const perProductRows = products.map((prod) => {
      const views = viewsByProduct[prod.id] || 0;
      const checkoutClicks = clicksByProduct[prod.id] || 0;
      const estimatedClickRevenue =
        estRevenueByProduct[prod.id] || checkoutClicks * prod.price;
      const conversionRate =
        views > 0
          ? Math.min(100, Number(((checkoutClicks / views) * 100).toFixed(1)))
          : checkoutClicks > 0
          ? 100
          : 0;
      const confirmedSales = Math.max(0, Number(productStatsMap[prod.id] || 0));
      const netRevenue = confirmedSales * prod.price;

      totalConfirmedSales += confirmedSales;
      confirmedNetRevenue += netRevenue;

      return {
        product: prod,
        views,
        checkoutClicks,
        estimatedClickRevenue,
        conversionRate,
        confirmedSales,
        netRevenue,
      };
    });

    const sortedByPopularity = [...perProductRows].sort((a, b) => {
      if (b.checkoutClicks !== a.checkoutClicks) {
        return b.checkoutClicks - a.checkoutClicks;
      }
      if (b.confirmedSales !== a.confirmedSales) {
        return b.confirmedSales - a.confirmedSales;
      }
      return b.views - a.views;
    });

    const mostPopular =
      sortedByPopularity[0]?.product ||
      products.find((p) => p.featured) ||
      products[0];

    return {
      totalStoreViews: storeViewsCount + totalProductViews,
      storeViewsCount,
      totalProductViews,
      totalCheckoutClicks,
      estimatedCheckoutRevenue,
      totalConfirmedSales,
      confirmedNetRevenue,
      mostPopular,
      mostPopularClicks: sortedByPopularity[0]?.checkoutClicks || 0,
      mostPopularViews: sortedByPopularity[0]?.views || 0,
      perProductRows,
    };
  }, [analyticsEvents, products, productStatsMap]);

  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://ais-pre-efl6ueyluods7cyvj2xan6-999734628244.asia-east1.run.app';

  // 1. If not logged in as Admin, show Secure Google Admin Login Screen (Restricted strictly to sudipnewbuzz2511@gmail.com)
  if (!isAdmin) {
    return (
      <>
        <SeoHead
          title="Owner Admin Login | NOVA PRODUCTS"
          description="Secure administrator login for managing NOVA PRODUCTS digital bundles, eBooks, INR pricing, Original Creator Credits, and SEO metadata."
          canonicalPath="/admin"
        />

        <div className="max-w-md mx-auto px-4 py-14 md:py-20">
          <div className="border-2 border-slate-900 rounded-2xl p-6 sm:p-8 bg-white shadow-sm">
            <div className="w-11 h-11 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-rose-600 mb-1">
              <span>Restricted Owner Access</span>
              <span aria-hidden="true">·</span>
              <span>Firebase Google Auth</span>
            </div>

            <h1 className="font-display text-2xl font-extrabold text-slate-900 mb-2">
              NOVA PRODUCTS Owner Login
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              Sign in with your authorized owner Google account (
              <span className="font-mono-tabular text-xs font-bold text-slate-900">
                sudipnewbuzz2511@gmail.com
              </span>
              ,{' '}
              <span className="font-mono-tabular text-xs font-bold text-slate-900">
                msdsudip7@gmail.com
              </span>
              , or{' '}
              <span className="font-mono-tabular text-xs font-bold text-slate-900">
                sudipnew507@gmail.com
              </span>
              ) to access your full Admin Dashboard, manage Reels Bundles & PDF eBooks, add Original Creator Credits, and update CredibleEarning checkout URLs.
            </p>

            {user && !isAdmin && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 mb-5 space-y-2.5">
                <p className="font-bold">
                  Access Denied for <span>{user.email}</span>
                </p>
                <p>
                  Only the verified store owner accounts (
                  <strong>sudipnewbuzz2511@gmail.com</strong>,{' '}
                  <strong>msdsudip7@gmail.com</strong>, or{' '}
                  <strong>sudipnew507@gmail.com</strong>) are authorized to access the NOVA PRODUCTS Admin Dashboard.
                </p>
                <button
                  type="button"
                  onClick={signOutUser}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 inline-flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out & Switch Google Account</span>
                </button>
              </div>
            )}

            {authError && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700 mb-5">
                {authError}
              </div>
            )}

            <div className="space-y-3">
              <button
                type="button"
                disabled={!authReady}
                onClick={async () => {
                  setAuthError('');
                  try {
                    await signInWithGoogle();
                  } catch (err) {
                    setAuthError(
                      err instanceof Error
                        ? err.message
                        : 'Google sign-in popup was closed or blocked by the browser.'
                    );
                  }
                }}
                className="w-full min-h-[50px] px-5 py-3 rounded-xl bg-rose-600 text-white text-sm font-extrabold hover:bg-rose-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {authReady ? 'Sign in with Google' : 'Initializing Firebase Auth...'}
                </span>
              </button>

              <Link
                to="/"
                className="w-full min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-xs font-bold hover:bg-slate-100 transition-colors flex items-center justify-center"
              >
                ← Return to Customer Storefront
              </Link>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200 text-xs text-slate-500 space-y-1.5">
              <p>
                • <strong>Strict Owner Security:</strong> Protected by Firebase Authentication and Firestore Security Rules locked to your owner emails.
              </p>
              <p>
                • <strong>Hidden Access Shortcut:</strong> Visit <code>/#admin</code> or tap the footer copyright text 5 times on any page to open this screen.
              </p>
            </div>
          </div>
        </div>
      </>
    );
  }

  // 2. Authenticated Admin Studio View
  return (
    <>
      <SeoHead
        title="Admin Dashboard — Products, eBooks, PLR Credits & SEO Manager | NOVA PRODUCTS"
        description="Manage Indian digital bundles & PDF eBooks in ₹, add Original Creator Credits, auto-generate Indian buyer reviews, and configure CredibleEarning URLs."
        canonicalPath="/admin"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        {/* Top Admin Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 mb-7">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 mb-1">
              <span>NOVA PRODUCTS Owner Control Center</span>
              <span aria-hidden="true">·</span>
              <span>Verified Admin ({user?.email || BOOTSTRAPPED_ADMIN_EMAIL})</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Bundles, PDF eBooks, PLR Credits & SEO Manager
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/"
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-extrabold text-slate-800 hover:bg-slate-50 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shadow-2xs"
            >
              <span>← Return to Customer Storefront</span>
            </Link>
            <button
              type="button"
              onClick={startCreateProduct}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-extrabold hover:bg-rose-700 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>+ Add New Product</span>
            </button>
            <button
              type="button"
              onClick={signOutUser}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Toast Feedback Banner */}
        {feedbackBanner && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-bold text-emerald-950 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{feedbackBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedbackBanner('')}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-900"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Product Statistics KPI Strip in ₹ */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 mb-7">
          <div className="border border-slate-200 rounded-2xl p-4 bg-white">
            <p className="text-xs text-slate-500 mb-1">Total Products</p>
            <p className="font-mono-tabular text-2xl font-extrabold text-slate-900">
              {stats.total}
            </p>
          </div>
          <div className="border border-slate-200 rounded-2xl p-4 bg-white">
            <p className="text-xs text-slate-500 mb-1">Published Live</p>
            <p className="font-mono-tabular text-2xl font-extrabold text-emerald-600">
              {stats.publishedCount}
            </p>
          </div>
          <div className="border border-slate-200 rounded-2xl p-4 bg-white">
            <p className="text-xs text-slate-500 mb-1">eBooks & Guides</p>
            <p className="font-mono-tabular text-2xl font-extrabold text-rose-600">
              {stats.ebooksCount}
            </p>
          </div>
          <div className="border border-slate-200 rounded-2xl p-4 bg-white">
            <p className="text-xs text-slate-500 mb-1">Avg Price / Off</p>
            <p className="font-mono-tabular text-2xl font-extrabold text-slate-900">
              ₹{stats.avgPrice}{' '}
              <span className="text-xs font-bold text-rose-600">
                (-{stats.avgDiscount}%)
              </span>
            </p>
          </div>
          <div className="col-span-2 lg:col-span-1 border border-slate-200 rounded-2xl p-4 bg-white">
            <p className="text-xs text-slate-500 mb-1">Categories / Inquiries</p>
            <p className="font-mono-tabular text-2xl font-extrabold text-slate-900">
              {stats.categoriesCount} / {stats.inquiriesCount}
            </p>
          </div>
        </div>

        {/* Admin Navigation Segmented Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-7 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'products'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
            }`}
          >
            All Products ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('editor')}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'editor'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
            }`}
          >
            {editingId ? 'Edit Product' : '+ Add New Product'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('requests')}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
              activeTab === 'requests'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
            }`}
          >
            <span>📩 Suggestions</span>
            {stats.pendingRequestsCount > 0 ? (
              <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white font-mono-tabular text-[11px] font-extrabold">
                {stats.pendingRequestsCount} New
              </span>
            ) : (
              <span className="font-mono-tabular text-[11px] opacity-80">
                ({productRequests.length})
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('analytics')}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
              activeTab === 'analytics'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
            }`}
          >
            <span>📊 Sales Analytics</span>
            {analyticsSummary.totalCheckoutClicks > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white font-mono-tabular text-[11px] font-extrabold">
                {analyticsSummary.totalCheckoutClicks} Clicks
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('categories')}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'categories'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
            }`}
          >
            Categories ({categories.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('seo')}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'seo'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
            }`}
          >
            Share Preview & Media Settings
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('inquiries')}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'inquiries'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
            }`}
          >
            Customer Inquiries ({inquiries.length})
          </button>
        </div>

        {/* TAB 1: PRODUCTS INVENTORY LIST WITH QUICK CONVERSION TOGGLES */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            {products.map((prod) => {
              const prodIsEbook = isEbookCategory(prod.category);
              return (
                <div
                  key={prod.id}
                  className="border border-slate-200 rounded-2xl p-4 sm:p-5 bg-white flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  <div className="flex items-start sm:items-center gap-4">
                    <div className="w-20 h-16 sm:w-24 sm:h-18 rounded-xl overflow-hidden bg-slate-900 border border-slate-200 shrink-0">
                      <ProductImage
                        src={prod.coverImage}
                        alt={prod.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center flex-wrap gap-2 text-xs text-slate-500">
                        <span className="font-bold text-rose-600">{prod.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-mono-tabular font-bold text-amber-600">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {prod.rating.toFixed(1)} ({prod.reviewCount})
                        </span>
                        {prodIsEbook && prod.ebookPages && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-bold text-slate-700">
                              {prod.ebookPages} ({prod.ebookLanguage || 'Hinglish'})
                            </span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            prod.published
                              ? 'font-bold text-emerald-700'
                              : 'font-bold text-amber-700'
                          }
                        >
                          {prod.published ? 'Published Live' : 'Draft (Hidden)'}
                        </span>
                      </div>

                      <h2 className="text-base font-extrabold text-slate-900">
                        {prod.title}
                      </h2>

                      <div className="flex items-center flex-wrap gap-2.5 text-xs font-mono-tabular text-slate-600">
                        <span className="font-extrabold text-slate-900">
                          {formatINRShort(prod.price)}
                        </span>
                        {prod.originalPrice > prod.price && (
                          <span className="line-through text-slate-400">
                            MRP {formatINRShort(prod.originalPrice)}
                          </span>
                        )}
                        <span className="text-rose-600 font-bold">
                          (-{prod.discountPercent}% OFF)
                        </span>
                        {prod.originalCredit ? (
                          <span className="font-sans text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                            ✨ Credit: {prod.originalCredit}
                          </span>
                        ) : (
                          <span className="font-sans text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                            Original NOVA SELLER Asset
                          </span>
                        )}
                        <span aria-hidden="true">·</span>
                        <a
                          href={prod.checkoutUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-rose-600 hover:underline inline-flex items-center gap-1 font-sans font-semibold"
                        >
                          <span>CredibleEarning Link</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Product Row Actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    <button
                      type="button"
                      onClick={() =>
                        toggleProductStatus(prod.id, 'isOrderBump', !prod.isOrderBump)
                      }
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                        prod.isOrderBump
                          ? 'border-rose-200 bg-rose-50 text-rose-700'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Zap
                        className={`w-3.5 h-3.5 ${
                          prod.isOrderBump ? 'fill-rose-600 text-rose-600' : ''
                        }`}
                      />
                      <span>{prod.isOrderBump ? 'Order Bump: ON' : 'Order Bump: OFF'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        toggleProductStatus(
                          prod.id,
                          'isRecommended',
                          !prod.isRecommended
                        )
                      }
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                        prod.isRecommended
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{prod.isRecommended ? 'Also Like: ON' : 'Also Like: OFF'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        toggleProductStatus(prod.id, 'published', !prod.published)
                      }
                      className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                        prod.published
                          ? 'border-slate-200 text-slate-700 hover:bg-slate-50'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {prod.published ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Unpublish</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Publish</span>
                        </>
                      )}
                    </button>

                    <Link
                      to={`/product/${prod.slug}`}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => startEditProduct(prod)}
                      className="min-h-[40px] px-4 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-extrabold hover:bg-rose-700 inline-flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    {deleteConfirmId === prod.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            await removeProduct(prod.id);
                            setDeleteConfirmId(null);
                            showToast(`Deleted "${prod.title}".`);
                          }}
                          className="min-h-[40px] px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmId(null)}
                          className="min-h-[40px] px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-600"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(prod.id)}
                        aria-label={`Delete ${prod.title}`}
                        className="min-h-[40px] px-2.5 py-1.5 rounded-xl border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 transition-colors inline-flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 2: ADD / EDIT PRODUCT + CHATGPT AI QUICK-IMPORT + EBOOK FIELDS + ORIGINAL CREATOR CREDIT + RATING & INDIAN SOCIAL PROOF + CREDIBLEEARNING URLS */}
        {activeTab === 'editor' && (
          <div className="space-y-6">
            {/* COLLAPSIBLE "CHATGPT AI QUICK-IMPORT" CARD (Authenticated Admin View Only) */}
            <div className="border-2 border-slate-900 rounded-2xl bg-gradient-to-br from-slate-900 via-[#0F172A] to-[#131F42] text-white shadow-lg overflow-hidden">
              <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start sm:items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center flex-wrap gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold uppercase tracking-wider">
                        10-SECOND AI PRODUCT LISTING
                      </span>
                      <span className="text-xs font-semibold text-emerald-300">
                        Keeps Cover Image & 2 Demo Reels Untouched
                      </span>
                    </div>
                    <h2 className="font-display text-lg sm:text-xl font-extrabold text-white mt-0.5">
                      ChatGPT AI Quick-Import
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={handleCopyChatGptPrompt}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-extrabold hover:bg-amber-300 active:scale-95 transition-all inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>
                      {chatGptPromptCopied
                        ? 'Copied Prompt!'
                        : '1. Copy Prompt for ChatGPT'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAiImportOpen((prev) => !prev)}
                    aria-expanded={aiImportOpen}
                    className="min-h-[40px] px-3 py-2 rounded-xl border border-white/15 bg-white/10 text-white text-xs font-bold hover:bg-white/15 transition-colors inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>{aiImportOpen ? 'Hide' : 'Expand'}</span>
                    {aiImportOpen ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {aiImportOpen && (
                <div className="px-4 pb-5 sm:px-5 sm:pb-6 pt-2 border-t border-white/10 space-y-4">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                    {/* Step 1 Instructions & Prompt Preview */}
                    <div className="lg:col-span-5 p-3.5 rounded-xl bg-slate-950/75 border border-white/10 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-amber-300">
                          Step 1: Copy Prompt & Add Your Product Info
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyChatGptPrompt}
                          className="text-[11px] font-bold text-emerald-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>{chatGptPromptCopied ? 'Copied!' : 'Copy Prompt'}</span>
                        </button>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Click <strong>“Copy Prompt for ChatGPT”</strong>, paste it into ChatGPT along with your <strong>Product Name, Price, MRP, and CredibleEarning URL</strong>, then copy ChatGPT’s JSON reply.
                      </p>
                      <pre className="p-2.5 rounded-lg bg-slate-900/90 border border-white/10 text-[10px] font-mono-tabular text-slate-300 overflow-x-auto max-h-36 leading-relaxed select-all">
                        {CHATGPT_QUICK_IMPORT_PROMPT}
                      </pre>
                    </div>

                    {/* Step 2 Paste ChatGPT JSON & Auto-Fill Button */}
                    <div className="lg:col-span-7 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label
                          htmlFor="chatgpt-json-textarea"
                          className="text-xs font-extrabold text-white"
                        >
                          Step 2: Paste ChatGPT JSON Reply Below (Auto-strips ```json fences)
                        </label>
                        {chatGptJsonInput && (
                          <button
                            type="button"
                            onClick={() => {
                              setChatGptJsonInput('');
                              setChatGptImportError('');
                              setChatGptImportSuccess('');
                            }}
                            className="text-[11px] font-bold text-rose-300 hover:underline cursor-pointer"
                          >
                            Clear JSON
                          </button>
                        )}
                      </div>

                      <textarea
                        id="chatgpt-json-textarea"
                        rows={5}
                        value={chatGptJsonInput}
                        onChange={(e) => {
                          setChatGptJsonInput(e.target.value);
                          setChatGptImportError('');
                        }}
                        placeholder={`Paste ChatGPT JSON reply here, e.g.:\n{\n  "title": "2000+ 3D Cartoon Moral Story AI Reels Bundle",\n  "subtitle": "Ready-to-upload 4K vertical reels with instant Google Drive access",\n  "category": "Bundles",\n  "price": 99,\n  "mrp": 299,\n  "credibleEarningUrl": "https://credibleearning.com/..."\n}`}
                        className="w-full p-3.5 rounded-xl bg-slate-950/90 border border-white/15 text-xs font-mono-tabular text-emerald-300 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                      />

                      {chatGptImportError && (
                        <div
                          role="alert"
                          className="p-3 rounded-xl bg-red-950/90 border border-red-400/50 text-xs font-bold text-red-200 flex items-start gap-2"
                        >
                          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                          <span>{chatGptImportError}</span>
                        </div>
                      )}

                      {chatGptImportSuccess && (
                        <div className="p-3 rounded-xl bg-emerald-950/90 border border-emerald-400/40 text-xs font-bold text-emerald-200 flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{chatGptImportSuccess}</span>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-[11px] text-slate-300">
                          Populates Title, Subtitle, Category, Price, MRP, Stock, Description, CredibleEarning URLs, 5 Indian Reviews & SEO.
                        </p>
                        <button
                          type="button"
                          onClick={handleAutoFillFromChatGptJson}
                          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-extrabold hover:bg-rose-500 active:scale-95 transition-all inline-flex items-center gap-2 shadow-md cursor-pointer"
                        >
                          <Zap className="w-4 h-4 fill-white" />
                          <span>2. Auto-Fill Product Form</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

          <form
            onSubmit={handleSaveProductSubmit}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Left 7 Columns: Core Info, Category & Conditional eBook Fields, Original Creator Credit, Cover Image & Previews */}
            <div className="lg:col-span-7 space-y-6">
              <div className="border border-slate-200 rounded-2xl p-6 bg-white space-y-5">
                <h2 className="font-display text-lg font-extrabold text-slate-900">
                  1. Product Title, Category, eBook Details & Original Creator Credit
                </h2>

                <div>
                  <label
                    htmlFor="prod-title"
                    className="block text-xs font-bold text-slate-800 mb-1.5"
                  >
                    Product / eBook / Bundle Title *
                  </label>
                  <input
                    id="prod-title"
                    type="text"
                    required
                    maxLength={140}
                    value={form.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="e.g., Instagram Reels & YouTube Shorts Mastery eBook (Hinglish)"
                    className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:bg-white focus:border-rose-500"
                  />
                </div>

                {/* Category Selector ("Reels Bundles", "eBooks & Guides", "Creator Assets & Templates") */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="prod-category"
                      className="block text-xs font-bold text-slate-800 mb-1.5"
                    >
                      Category Selector *
                    </label>
                    <select
                      id="prod-category"
                      value={form.category}
                      onChange={(e) => handleCategorySelectChange(e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 text-sm font-bold bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:border-rose-500"
                    >
                      {availableCategories.map((catName) => (
                        <option key={catName} value={catName}>
                          {catName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="prod-quality"
                      className="block text-xs font-bold text-slate-800 mb-1.5"
                    >
                      {formIsEbook ? 'eBook Badge *' : 'Quality Badge (1080p/4K) *'}
                    </label>
                    <input
                      id="prod-quality"
                      type="text"
                      required
                      maxLength={40}
                      value={form.qualityBadge}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          qualityBadge: e.target.value,
                        }))
                      }
                      placeholder={formIsEbook ? 'PDF E-BOOK' : '4K ULTRA HD'}
                      className="w-full min-h-[44px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="prod-format"
                      className="block text-xs font-bold text-slate-800 mb-1.5"
                    >
                      Format *
                    </label>
                    <input
                      id="prod-format"
                      type="text"
                      required
                      maxLength={120}
                      value={form.fileFormat}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, fileFormat: e.target.value }))
                      }
                      placeholder={
                        formIsEbook ? 'Instant PDF' : 'Google Drive MP4 Folders'
                      }
                      className="w-full min-h-[44px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                {/* CONDITIONAL EBOOK FIELDS (Shown when "eBooks & Guides" is selected) */}
                {formIsEbook && (
                  <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-200 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-rose-900">
                      <BookOpen className="w-4 h-4 text-rose-600" />
                      <span>
                        eBooks & PDF Guides Settings (Adapts Card & Product Page for Books/PDFs)
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label
                          htmlFor="ebook-pages"
                          className="block text-xs font-bold text-slate-800 mb-1"
                        >
                          Total Pages (e.g. 35+ Pages)
                        </label>
                        <input
                          id="ebook-pages"
                          type="text"
                          maxLength={40}
                          value={form.ebookPages}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              ebookPages: e.target.value,
                            }))
                          }
                          placeholder="35+ Pages"
                          className="w-full min-h-[42px] px-3 py-2 text-xs font-bold bg-white border border-slate-200 rounded-xl"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="ebook-language"
                          className="block text-xs font-bold text-slate-800 mb-1"
                        >
                          Language (e.g. Hinglish)
                        </label>
                        <input
                          id="ebook-language"
                          type="text"
                          maxLength={60}
                          value={form.ebookLanguage}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              ebookLanguage: e.target.value,
                            }))
                          }
                          placeholder="Hinglish / Hindi / English"
                          className="w-full min-h-[42px] px-3 py-2 text-xs font-bold bg-white border border-slate-200 rounded-xl"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="ebook-format-override"
                          className="block text-xs font-bold text-slate-800 mb-1"
                        >
                          Format (Default: Instant PDF)
                        </label>
                        <input
                          id="ebook-format-override"
                          type="text"
                          maxLength={120}
                          value={form.fileFormat}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              fileFormat: e.target.value,
                            }))
                          }
                          placeholder="Instant PDF"
                          className="w-full min-h-[42px] px-3 py-2 text-xs font-bold bg-white border border-slate-200 rounded-xl"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* ORIGINAL CREATOR / STORE CREDIT (Optional text input — leave blank for own NOVA SELLER eBooks) */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="prod-original-credit"
                      className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      <span>Original Creator / Store Credit (Optional)</span>
                    </label>
                    <span className="text-[11px] font-semibold text-emerald-700">
                      Leave blank for your own NOVA SELLER eBooks
                    </span>
                  </div>
                  <input
                    id="prod-original-credit"
                    type="text"
                    maxLength={140}
                    value={form.originalCredit}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        originalCredit: e.target.value,
                      }))
                    }
                    placeholder="e.g., xyz.store or vaultzet.store (Leave blank to hide credit box automatically)"
                    className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl text-slate-900"
                  />
                  {form.originalCredit.trim() ? (
                    <p className="text-[11px] text-slate-600">
                      Preview on product page:{' '}
                      <strong className="text-slate-900">
                        “✨ Curated & Licensed Digital Asset | Original Credit:{' '}
                        {form.originalCredit.trim()}”
                      </strong>
                    </p>
                  ) : (
                    <p className="text-[11px] text-slate-500">
                      Credit box will be automatically hidden on this product page (Original NOVA SELLER asset).
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="prod-short-desc"
                    className="block text-xs font-bold text-slate-800 mb-1.5"
                  >
                    Short Summary (Shown on Product Cards) *
                  </label>
                  <textarea
                    id="prod-short-desc"
                    rows={2}
                    required
                    maxLength={300}
                    value={form.shortDescription}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        shortDescription: e.target.value,
                        seoDescription:
                          !editingId && !prev.seoDescription
                            ? e.target.value
                            : prev.seoDescription,
                      }))
                    }
                    placeholder="2000+ ready-to-upload 4K Ultra HD 3D animated Moral Story Reels..."
                    className="w-full p-3.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-full-desc"
                    className="block text-xs font-bold text-slate-800 mb-1.5"
                  >
                    Full Product / eBook Description *
                  </label>
                  <textarea
                    id="prod-full-desc"
                    rows={4}
                    required
                    maxLength={5000}
                    value={form.description}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, description: e.target.value }))
                    }
                    placeholder="Detailed breakdown of what the buyer receives..."
                    className="w-full p-3.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-features"
                    className="block text-xs font-bold text-slate-800 mb-1.5"
                  >
                    Included Deliverables / Chapters (One bullet per line, max 10)
                  </label>
                  <textarea
                    id="prod-features"
                    rows={4}
                    value={featuresText}
                    onChange={(e) => setFeaturesText(e.target.value)}
                    className="w-full p-3.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              {/* Section 2: Cover Image, Sample eBook Pages / Google Drive Proof Screenshots & Preview Video URL */}
              <div className="border border-slate-200 rounded-2xl p-6 bg-white space-y-6">
                <h2 className="font-display text-lg font-extrabold text-slate-900">
                  2. Cover Image,{' '}
                  {formIsEbook
                    ? 'Inside The eBook — Sample Pages Preview'
                    : 'Google Drive Proof Screenshots'}{' '}
                  & Preview Video
                </h2>

                {mediaUploadError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-800 flex items-center justify-between gap-3"
                  >
                    <span>⚠️ {mediaUploadError}</span>
                    <button
                      type="button"
                      onClick={() => setMediaUploadError('')}
                      className="text-red-700 hover:text-red-950 underline shrink-0"
                    >
                      Dismiss
                    </button>
                  </div>
                )}

                {/* Cover Image (Direct Cloudinary Upload or 850px/0.72 Canvas Fallback) */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="prod-cover-url"
                      className="block text-xs font-bold text-slate-800"
                    >
                      {formIsEbook
                        ? 'Vertical / A4 eBook Cover Image (Upload PNG/JPG/WEBP or Paste Direct Image URL) *'
                        : 'Cover Image (Upload PNG/JPG/WEBP or Paste Direct Image URL) *'}
                    </label>
                    <span className="text-[11px] font-semibold text-emerald-700">
                      {cloudinaryConfig.cloudName
                        ? `Cloudinary Direct (${cloudinaryConfig.cloudName}) + 850px Fallback`
                        : 'Auto-compressed to 850px JPEG (<160 KB)'}
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      id="prod-cover-url"
                      type="text"
                      value={form.coverImage}
                      onChange={(e) => {
                        setMediaUploadError('');
                        setForm((prev) => ({
                          ...prev,
                          coverImage: e.target.value,
                          ogImage: prev.ogImage || e.target.value,
                        }));
                      }}
                      placeholder="Paste direct cover image URL (https://...) or upload photo..."
                      className="flex-1 min-h-[44px] px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                    />
                    <label
                      className={`min-h-[44px] px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-100 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
                        uploadingCover ? 'opacity-70 pointer-events-none' : ''
                      }`}
                    >
                      <Upload className="w-4 h-4" />
                      <span>
                        {uploadingCover ? 'Uploading...' : 'Upload Cover Photo'}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/*"
                        disabled={uploadingCover}
                        onChange={handleCoverFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {form.coverImage && (
                    <div className="flex items-center gap-3">
                      <div
                        className={`${
                          formIsEbook ? 'w-32 aspect-3/4' : 'w-44 aspect-4/3'
                        } rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0`}
                      >
                        <ProductImage
                          src={form.coverImage}
                          alt={form.title || 'Cover Preview'}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({ ...prev, coverImage: '' }))
                        }
                        className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100"
                      >
                        Clear Cover
                      </button>
                    </div>
                  )}
                </div>

                {/* Verified Google Drive Delivery Proof OR Inside The eBook Sample Pages Upload */}
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <FolderCheck className="w-4 h-4 text-emerald-600" />
                    <label className="block text-xs font-extrabold text-emerald-900">
                      {formIsEbook
                        ? 'Inside The eBook — Sample Pages Preview Carousel (max 6)'
                        : 'Verified Google Drive Proof Screenshots Carousel (max 6)'}
                    </label>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      value={newDriveProofUrl}
                      onChange={(e) => setNewDriveProofUrl(e.target.value)}
                      placeholder={
                        formIsEbook
                          ? 'Paste sample eBook inside page direct image URL...'
                          : 'Paste Google Drive folder screenshot direct image URL...'
                      }
                      className="flex-1 min-h-[42px] px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newDriveProofUrl.trim()) return;
                        setForm((prev) => ({
                          ...prev,
                          driveProofImages: [
                            ...prev.driveProofImages,
                            newDriveProofUrl.trim(),
                          ].slice(0, 6),
                        }));
                        setNewDriveProofUrl('');
                      }}
                      className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Add Image URL
                    </button>
                    <label
                      className={`min-h-[42px] px-4 py-2 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-bold hover:bg-emerald-100 inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                        uploadingDriveProof ? 'opacity-70 pointer-events-none' : ''
                      }`}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingDriveProof
                          ? 'Uploading...'
                          : formIsEbook
                          ? 'Upload Sample Page'
                          : 'Upload Drive Screenshot'}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/*"
                        disabled={uploadingDriveProof}
                        onChange={handleDriveProofFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {form.driveProofImages.length > 0 && (
                    <div className="flex flex-wrap gap-3 pt-2">
                      {form.driveProofImages.map((img, idx) => (
                        <div
                          key={idx}
                          className="relative w-28 h-16 rounded-xl overflow-hidden border-2 border-emerald-500/40 group"
                        >
                          <ProductImage
                            src={img}
                            alt={`Preview ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                driveProofImages: prev.driveProofImages.filter(
                                  (_, i) => i !== idx
                                ),
                              }))
                            }
                            className="absolute inset-0 bg-slate-900/75 text-white text-[10px] font-bold opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Additional Product Gallery Images */}
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <label className="block text-xs font-bold text-slate-800">
                    Additional Gallery Images (Up to 6 — Upload Photo or Paste Direct Image URL)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      value={newGalleryUrl}
                      onChange={(e) => setNewGalleryUrl(e.target.value)}
                      placeholder="Paste additional gallery direct image URL..."
                      className="flex-1 min-h-[42px] px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newGalleryUrl.trim()) return;
                        setForm((prev) => ({
                          ...prev,
                          galleryImages: [
                            ...prev.galleryImages,
                            newGalleryUrl.trim(),
                          ].slice(0, 6),
                        }));
                        setNewGalleryUrl('');
                      }}
                      className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Add Image URL
                    </button>
                    <label
                      className={`min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-xs font-bold hover:bg-slate-100 inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                        uploadingGallery ? 'opacity-70 pointer-events-none' : ''
                      }`}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingGallery ? 'Uploading...' : 'Upload Gallery Photo'}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/*"
                        disabled={uploadingGallery}
                        onChange={handleGalleryFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {form.galleryImages.length > 0 && (
                    <div className="flex flex-wrap gap-3 pt-2">
                      {form.galleryImages.map((img, idx) => (
                        <div
                          key={idx}
                          className="relative w-24 h-16 rounded-xl overflow-hidden border border-slate-200 group"
                        >
                          <ProductImage
                            src={img}
                            alt={`Gallery ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                galleryImages: prev.galleryImages.filter(
                                  (_, i) => i !== idx
                                ),
                              }))
                            }
                            className="absolute inset-0 bg-slate-900/75 text-white text-[10px] font-bold opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* DEMO PREVIEW REELS (UP TO 2 VERTICAL CLIPS: 01 & 02) — Direct Cloudinary MP4 Gallery Upload + Editable Title & Subtitle */}
                <div className="space-y-4 pt-5 border-t border-slate-100">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-800 text-[11px] font-extrabold tracking-wide uppercase mb-1">
                        <span>REAL PRODUCT PREVIEWS · 2 VERTICAL 9:16 CLIPS</span>
                      </div>
                      <h3 className="text-sm font-extrabold text-slate-900">
                        Demo Preview Reels (Up to 2 Clips)
                      </h3>
                      <p className="text-xs text-slate-500">
                        Upload up to 2 vertical (9:16) MP4 clips (01 and 02) directly from your phone gallery to Cloudinary (or paste direct MP4 links) to display side-by-side in the dark-navy “See the reels before you buy” showcase on the Product Detail page.
                      </p>
                    </div>
                    <span className="text-[11px] font-mono-tabular font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg self-start sm:self-auto shrink-0">
                      Cloudinary: {cloudinaryConfig.cloudName || 'zblxdxl8'} /{' '}
                      {cloudinaryConfig.uploadPreset || 'nova_unsigned'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {demoReelSlots.slice(0, 2).map((clip, idx) => {
                      const isUploadingThisClip = uploadingReelClipIndex === idx;
                      const badgeNum = String(idx + 1).padStart(2, '0');
                      return (
                        <div
                          key={idx}
                          className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-full bg-[#FACC15] text-slate-950 font-mono-tabular text-xs font-extrabold flex items-center justify-center">
                                {badgeNum}
                              </span>
                              <span className="text-xs font-extrabold text-slate-900">
                                Clip {idx + 1}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              {clip.url && (
                                <button
                                  type="button"
                                  onClick={() => updateDemoReelSlot(idx, 'url', '')}
                                  className="text-[11px] font-bold text-rose-600 hover:underline"
                                >
                                  Clear
                                </button>
                              )}
                              <label
                                className={`min-h-[34px] px-3 py-1.5 rounded-xl bg-slate-900 text-white text-[11px] font-extrabold hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                                  isUploadingThisClip
                                    ? 'opacity-70 pointer-events-none'
                                    : ''
                                }`}
                              >
                                <Upload className="w-3.5 h-3.5 text-[#FACC15]" />
                                <span>
                                  {isUploadingThisClip
                                    ? 'Uploading...'
                                    : 'Upload MP4 from Gallery'}
                                </span>
                                <input
                                  type="file"
                                  accept="video/mp4,video/webm,video/quicktime,video/*"
                                  disabled={isUploadingThisClip}
                                  onChange={(e) => handleReelClipFileUpload(idx, e)}
                                  className="hidden"
                                />
                              </label>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              Clip {idx + 1} Video URL (Cloudinary / Direct MP4 Link)
                            </label>
                            <input
                              type="url"
                              value={clip.url}
                              onChange={(e) =>
                                updateDemoReelSlot(idx, 'url', e.target.value)
                              }
                              placeholder="https://res.cloudinary.com/.../video/upload/.../clip.mp4"
                              className="w-full min-h-[38px] px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl font-mono-tabular"
                            />
                          </div>

                          <div className="grid grid-cols-1 gap-2">
                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                Title (Default: Demo video {idx + 1})
                              </label>
                              <input
                                type="text"
                                maxLength={80}
                                value={clip.title}
                                onChange={(e) =>
                                  updateDemoReelSlot(idx, 'title', e.target.value)
                                }
                                placeholder={`Demo video ${idx + 1}`}
                                className="w-full min-h-[36px] px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl font-bold text-slate-900"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                Subtitle
                              </label>
                              <input
                                type="text"
                                maxLength={140}
                                value={clip.subtitle}
                                onChange={(e) =>
                                  updateDemoReelSlot(idx, 'subtitle', e.target.value)
                                }
                                placeholder="A short preview from this product."
                                className="w-full min-h-[36px] px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl text-slate-600"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Live Preview of REAL PRODUCT PREVIEWS Section inside Admin Editor */}
                  {demoReelSlots.some((c) => c.url.trim().length > 0) && (
                    <div className="pt-2">
                      <RealProductPreviewsSection
                        clips={demoReelSlots.filter((c) => c.url.trim().length > 0)}
                        posterUrl={form.coverImage}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right 5 Columns: INR Pricing, 4.7★-5.0★ Social Proof & Auto-Generate Indian Reviews, Direct CredibleEarning Single & Combo URLs, Order Bump & SEO */}
            <div className="lg:col-span-5 space-y-6">
              {/* Pricing in ₹ & Live Stock Scarcity */}
              <div className="border border-slate-200 rounded-2xl p-6 bg-white space-y-4">
                <h2 className="font-display text-lg font-extrabold text-slate-900">
                  3. Indian Rupee (₹) Pricing & Stock Scarcity
                </h2>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label
                      htmlFor="prod-price"
                      className="block text-xs font-bold text-slate-800 mb-1.5"
                    >
                      Selling Price (₹) *
                    </label>
                    <input
                      id="prod-price"
                      type="number"
                      step="1"
                      min="0"
                      required
                      value={form.price}
                      onChange={(e) =>
                        handlePriceOrOriginalChange(
                          Number(e.target.value),
                          form.originalPrice
                        )
                      }
                      className="w-full min-h-[44px] px-3 py-2 text-sm font-mono-tabular font-bold bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prod-original-price"
                      className="block text-xs font-bold text-slate-800 mb-1.5"
                    >
                      Original MRP (₹) *
                    </label>
                    <input
                      id="prod-original-price"
                      type="number"
                      step="1"
                      min="0"
                      value={form.originalPrice}
                      onChange={(e) =>
                        handlePriceOrOriginalChange(
                          form.price,
                          Number(e.target.value)
                        )
                      }
                      className="w-full min-h-[44px] px-3 py-2 text-sm font-mono-tabular bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prod-discount"
                      className="block text-xs font-bold text-slate-800 mb-1.5"
                    >
                      Discount (%)
                    </label>
                    <input
                      id="prod-discount"
                      type="number"
                      min="0"
                      max="99"
                      value={form.discountPercent}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          discountPercent: Number(e.target.value),
                        }))
                      }
                      className="w-full min-h-[44px] px-3 py-2 text-sm font-mono-tabular bg-rose-50 border border-rose-200 rounded-xl text-rose-700 font-extrabold"
                    />
                  </div>
                </div>

                {/* Stock Scarcity */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label
                      htmlFor="prod-stock-left"
                      className="block text-[11px] font-bold text-slate-700 mb-1"
                    >
                      Stock Left (Urgency Bar)
                    </label>
                    <input
                      id="prod-stock-left"
                      type="number"
                      min="0"
                      value={form.stockLeft}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          stockLeft: Number(e.target.value),
                        }))
                      }
                      className="w-full min-h-[40px] px-2.5 py-1.5 text-xs font-mono-tabular bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prod-stock-total"
                      className="block text-[11px] font-bold text-slate-700 mb-1"
                    >
                      Total Stock
                    </label>
                    <input
                      id="prod-stock-total"
                      type="number"
                      min="1"
                      value={form.stockTotal}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          stockTotal: Number(e.target.value),
                        }))
                      }
                      className="w-full min-h-[40px] px-2.5 py-1.5 text-xs font-mono-tabular bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>
              </div>

              {/* 4. RATING & INDIAN BUYER SOCIAL PROOF */}
              <div className="border border-slate-200 rounded-2xl p-6 bg-white space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-extrabold text-slate-900">
                    4. Rating & Indian Buyer Social Proof
                  </h2>
                  <button
                    type="button"
                    onClick={handleAutoGenerateIndianReviews}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold hover:bg-amber-100 inline-flex items-center gap-1.5 transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Auto-Generate Indian Reviews</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="prod-rating"
                      className="block text-xs font-bold text-slate-800 mb-1"
                    >
                      Star Rating (4.0 to 5.0)
                    </label>
                    <input
                      id="prod-rating"
                      type="number"
                      step="0.1"
                      min="4.0"
                      max="5.0"
                      value={form.rating}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          rating: Number(e.target.value),
                        }))
                      }
                      className="w-full min-h-[42px] px-3 py-2 text-sm font-mono-tabular font-bold bg-amber-50/60 border border-amber-200 rounded-xl text-amber-900"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prod-reviews"
                      className="block text-xs font-bold text-slate-800 mb-1"
                    >
                      Total Reviews Count (e.g. 128)
                    </label>
                    <input
                      id="prod-reviews"
                      type="number"
                      min="1"
                      value={form.reviewCount}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          reviewCount: Number(e.target.value),
                        }))
                      }
                      className="w-full min-h-[42px] px-3 py-2 text-sm font-mono-tabular font-bold bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="prod-buyer-reviews"
                    className="block text-xs font-bold text-slate-800 mb-1"
                  >
                    Verified Indian Buyer Reviews (One per line: Name|Stars|Comment|City)
                  </label>
                  <textarea
                    id="prod-buyer-reviews"
                    rows={4}
                    value={buyerReviewsText}
                    onChange={(e) => setBuyerReviewsText(e.target.value)}
                    placeholder="Rohan Verma|5|Instant Drive link mila, 4K quality mast hai!|Jaipur · Verified Purchase"
                    className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono-tabular leading-relaxed"
                  />
                </div>
              </div>

              {/* 5. DIRECT CREDIBLEEARNING SINGLE & COMBO CHECKOUT LINKS */}
              <div className="border border-slate-200 rounded-2xl p-6 bg-white space-y-4">
                <h2 className="font-display text-lg font-extrabold text-slate-900">
                  5. Direct CredibleEarning Checkout URLs
                </h2>
                <div>
                  <label
                    htmlFor="prod-checkout-url"
                    className="block text-xs font-bold text-slate-800 mb-1.5"
                  >
                    Credibleearning Single Product URL (Required) *
                  </label>
                  <input
                    id="prod-checkout-url"
                    type="url"
                    required
                    value={form.checkoutUrl}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, checkoutUrl: e.target.value }))
                    }
                    placeholder="https://credibleearning.com/checkout/your-single-product"
                    className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prod-combo-checkout-url"
                    className="block text-xs font-bold text-slate-800 mb-1.5"
                  >
                    Credibleearning Combo/Bundle URL (Optional — Used when Add-On is selected)
                  </label>
                  <input
                    id="prod-combo-checkout-url"
                    type="url"
                    value={form.comboCheckoutUrl}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        comboCheckoutUrl: e.target.value,
                      }))
                    }
                    placeholder="https://credibleearning.com/checkout/your-combo-bundle"
                    className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Clicking “Buy Now” redirects buyers directly to your CredibleEarning link with zero in-app popups.
                  </p>
                </div>

                {form.checkoutUrl && (
                  <a
                    href={form.checkoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100 inline-flex items-center gap-1.5"
                  >
                    <span>Test Single Checkout Link</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {/* 6. ORDER BUMP & CROSS-SELL SETTINGS */}
              <div className="border border-slate-200 rounded-2xl p-6 bg-white space-y-4">
                <h2 className="font-display text-lg font-extrabold text-slate-900">
                  6. Order Bump Add-On & Cross-Sell Settings
                </h2>

                <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-rose-50/60 border border-rose-200">
                  <div>
                    <p className="text-xs font-extrabold text-rose-950">
                      Show as Checkout Order Bump Add-On
                    </p>
                    <p className="text-[11px] text-rose-800">
                      Suggest this product/eBook above Buy Now on other product pages.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.isOrderBump}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        isOrderBump: e.target.checked,
                      }))
                    }
                    className="w-5 h-5 accent-rose-600 rounded shrink-0"
                  />
                </div>

                {form.isOrderBump && (
                  <div>
                    <label
                      htmlFor="prod-bump-price"
                      className="block text-xs font-bold text-slate-800 mb-1.5"
                    >
                      Special Order Bump Add-On Price (₹)
                    </label>
                    <input
                      id="prod-bump-price"
                      type="number"
                      min="0"
                      value={form.orderBumpPrice}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          orderBumpPrice: Number(e.target.value),
                        }))
                      }
                      className="w-full min-h-[42px] px-3.5 py-2 text-sm font-mono-tabular font-bold bg-slate-50 border border-slate-200 rounded-xl text-rose-600"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      Show in “You May Also Like” 2-Column Grid
                    </p>
                    <p className="text-[11px] text-slate-600">
                      Recommend this product/eBook at the bottom of product pages.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.isRecommended}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        isRecommended: e.target.checked,
                      }))
                    }
                    className="w-5 h-5 accent-rose-600 rounded shrink-0"
                  />
                </div>
              </div>

              {/* 7. Simplified Beginner-Friendly Google & WhatsApp Share Preview Card (3 Easy Fields) */}
              <div className="border border-slate-200 rounded-2xl p-6 bg-white space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 mb-0.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Auto-SEO & Schema Active</span>
                    </div>
                    <h2 className="font-display text-lg font-extrabold text-slate-900">
                      7. Google & WhatsApp Share Preview
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const nextTitle = form.title.trim()
                        ? `${form.title.trim()} (₹${form.price}) | NOVA PRODUCTS`
                        : 'Premium Digital Product | NOVA PRODUCTS';
                      const nextDesc =
                        form.shortDescription.trim() ||
                        form.description.slice(0, 180).trim() ||
                        'Instant Google Drive / PDF access after UPI checkout.';
                      const nextBanner = form.coverImage.trim();
                      setForm((prev) => ({
                        ...prev,
                        seoTitle: nextTitle.slice(0, 120),
                        seoDescription: nextDesc.slice(0, 320),
                        ogImage: nextBanner || prev.ogImage,
                      }));
                      showToast('Auto-filled Share Title, Description & Banner from Product!');
                    }}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold hover:bg-emerald-100 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Auto-Fill from Product</span>
                  </button>
                </div>

                {/* Field 1: Page Title */}
                <div>
                  <label
                    htmlFor="prod-seo-title"
                    className="block text-xs font-bold text-slate-800 mb-1.5"
                  >
                    1. Page Title
                  </label>
                  <input
                    id="prod-seo-title"
                    type="text"
                    maxLength={120}
                    value={form.seoTitle}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, seoTitle: e.target.value }))
                    }
                    placeholder={
                      form.title
                        ? `${form.title} (₹${form.price}) | NOVA PRODUCTS`
                        : 'Product Title (₹99) | NOVA PRODUCTS'
                    }
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                {/* Field 2: Short Share Description */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label
                      htmlFor="prod-seo-desc"
                      className="block text-xs font-bold text-slate-800"
                    >
                      2. Short Share Description
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          seoDescription: (
                            prev.shortDescription.trim() ||
                            prev.description.slice(0, 180).trim()
                          ).slice(0, 320),
                        }))
                      }
                      className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                    >
                      Copy Short Summary
                    </button>
                  </div>
                  <textarea
                    id="prod-seo-desc"
                    rows={2}
                    maxLength={320}
                    value={form.seoDescription}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        seoDescription: e.target.value,
                      }))
                    }
                    placeholder="Shown when you share this product link on WhatsApp, Instagram, or Google Search..."
                    className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                {/* Field 3: Social Share Banner Image */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label
                      htmlFor="prod-og-image"
                      className="block text-xs font-bold text-slate-800"
                    >
                      3. Social Share Banner Image (Auto-uses Cover Image by default)
                    </label>
                    {form.coverImage && form.ogImage !== form.coverImage && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            ogImage: prev.coverImage,
                          }))
                        }
                        className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                      >
                        Use Product Cover
                      </button>
                    )}
                  </div>
                  <input
                    id="prod-og-image"
                    type="text"
                    value={form.ogImage || form.coverImage}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        ogImage: e.target.value,
                      }))
                    }
                    placeholder="Automatically uses your product cover image..."
                    className="w-full min-h-[42px] px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                {/* Search Keywords / Tags (Populated by ChatGPT seoKeywords & auto-injected into Meta Tags + JSON-LD) */}
                <div>
                  <label
                    htmlFor="prod-seo-keywords"
                    className="block text-xs font-bold text-slate-800 mb-1.5"
                  >
                    Search Keywords / Tags (Auto-injected into Google Meta & Schema)
                  </label>
                  <input
                    id="prod-seo-keywords"
                    type="text"
                    maxLength={300}
                    value={form.focusKeywords}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        focusKeywords: e.target.value,
                      }))
                    }
                    placeholder="comma-separated high-intent Indian search keywords..."
                    className="w-full min-h-[42px] px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                {/* Live WhatsApp & Google Share Card Visual Preview */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/90 space-y-2">
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Live WhatsApp & Google Preview
                  </p>
                  <div className="flex items-center gap-3 bg-white p-2.5 rounded-xl border border-slate-200">
                    <div className="w-16 h-14 rounded-lg overflow-hidden bg-slate-900 shrink-0 border border-slate-200">
                      <ProductImage
                        src={form.ogImage || form.coverImage}
                        alt={form.title || 'Share Banner'}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] text-emerald-700 font-mono-tabular truncate">
                        {origin}/product/{form.slug || slugifyText(form.title || 'bundle')}
                      </p>
                      <p className="text-xs font-extrabold text-slate-900 truncate">
                        {form.seoTitle ||
                          (form.title
                            ? `${form.title} (₹${form.price}) | NOVA PRODUCTS`
                            : 'Product Title | NOVA PRODUCTS')}
                      </p>
                      <p className="text-[11px] text-slate-500 line-clamp-1">
                        {form.seoDescription ||
                          form.shortDescription ||
                          'Instant Google Drive / PDF delivery after checkout.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Publish & Save Buttons */}
              <div className="border-2 border-slate-900 rounded-2xl p-6 bg-white space-y-4">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="prod-published-toggle"
                    className="text-sm font-bold text-slate-900"
                  >
                    Publish Live to Storefront
                  </label>
                  <input
                    id="prod-published-toggle"
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, published: e.target.checked }))
                    }
                    className="w-5 h-5 accent-rose-600 rounded"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <label
                    htmlFor="prod-featured-toggle"
                    className="text-sm font-bold text-slate-900"
                  >
                    Feature on Homepage Hero
                  </label>
                  <input
                    id="prod-featured-toggle"
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, featured: e.target.checked }))
                    }
                    className="w-5 h-5 accent-rose-600 rounded"
                  />
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <button
                    type="submit"
                    disabled={savingProduct}
                    className="flex-1 min-h-[48px] px-6 py-3 rounded-xl bg-rose-600 text-white text-sm font-extrabold hover:bg-rose-700 disabled:opacity-50 transition-colors"
                  >
                    {savingProduct
                      ? 'Saving Product...'
                      : editingId
                      ? 'Save Product Changes'
                      : 'Create & Publish Product'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('products')}
                    className="min-h-[48px] px-5 py-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </form>
          </div>
        )}

        {/* TAB 3: CATEGORIES MANAGER */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5">
              <form
                onSubmit={handleSaveCategorySubmit}
                className="border border-slate-200 rounded-2xl p-6 bg-white space-y-4"
              >
                <div className="flex items-center gap-2 text-slate-900 font-display font-bold text-lg">
                  <FolderPlus className="w-5 h-5 text-rose-600" />
                  <h2>{editingCatId ? 'Edit Category' : 'Add Category'}</h2>
                </div>

                <div>
                  <label
                    htmlFor="cat-name"
                    className="block text-xs font-bold text-slate-800 mb-1.5"
                  >
                    Category Name *
                  </label>
                  <input
                    id="cat-name"
                    type="text"
                    required
                    maxLength={60}
                    value={catForm.name}
                    onChange={(e) =>
                      setCatForm((prev) => ({
                        ...prev,
                        name: e.target.value,
                        slug: slugifyText(e.target.value),
                      }))
                    }
                    placeholder="e.g., eBooks & Guides"
                    className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cat-desc"
                    className="block text-xs font-bold text-slate-800 mb-1.5"
                  >
                    Description *
                  </label>
                  <textarea
                    id="cat-desc"
                    rows={3}
                    required
                    maxLength={240}
                    value={catForm.description}
                    onChange={(e) =>
                      setCatForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Short category description..."
                    className="w-full p-3.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 min-h-[44px] px-5 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-extrabold hover:bg-rose-700"
                  >
                    {editingCatId ? 'Update Category' : 'Save Category'}
                  </button>
                  {editingCatId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatId(undefined);
                        setCatForm({
                          name: '',
                          slug: '',
                          description: '',
                          order: categories.length + 1,
                          published: true,
                        });
                      }}
                      className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-3">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="border border-slate-200 rounded-2xl p-4 sm:p-5 bg-white flex items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {cat.description}
                    </p>
                    <p className="text-[11px] font-mono-tabular text-slate-400 mt-1">
                      Slug: {cat.slug}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatId(cat.id);
                        setCatForm({
                          name: cat.name,
                          slug: cat.slug,
                          description: cat.description,
                          order: cat.order,
                          published: cat.published,
                        });
                      }}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await removeCategory(cat.id);
                        showToast(`Removed category "${cat.name}".`);
                      }}
                      aria-label={`Delete category ${cat.name}`}
                      className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: BEGINNER-FRIENDLY GOOGLE & WHATSAPP SHARE PREVIEW + CLOUDINARY MEDIA STORAGE */}
        {activeTab === 'seo' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left 6 Columns: 3-Field Google & WhatsApp Share Preview Card */}
            <div className="lg:col-span-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveHomeSeo(homeSeoForm);
                  showToast('Google & WhatsApp Share Preview settings saved!');
                }}
                className="border border-slate-200 rounded-2xl p-6 bg-white space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-rose-600">
                      <Sparkles className="w-4 h-4" />
                      <span>Beginner-Friendly Store Share Card</span>
                    </div>
                    <h2 className="font-display text-xl font-extrabold text-slate-900">
                      Google & WhatsApp Share Preview
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const defaultCover =
                        products[0]?.coverImage ||
                        '/src/assets/images/bundle_3d_cartoon_moral_reels_1795945993671.jpg';
                      setHomeSeoForm((prev) => ({
                        ...prev,
                        metaTitle:
                          'NOVA PRODUCTS — Premium Digital Products, eBooks & Viral AI Reels Vault',
                        metaDescription:
                          'India’s #1 digital products, creator eBooks, and AI Reels bundle store. Instant Google Drive & PDF download starting at ₹49.',
                        ogImage: prev.ogImage || defaultCover,
                      }));
                      showToast('Auto-filled Store Title, Description & Banner!');
                    }}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold hover:bg-emerald-100 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Auto-Fill from Store</span>
                  </button>
                </div>

                {/* 1. Store / Page Title */}
                <div>
                  <label
                    htmlFor="home-seo-title"
                    className="block text-xs font-bold text-slate-800 mb-1.5"
                  >
                    1. Store / Page Title *
                  </label>
                  <input
                    id="home-seo-title"
                    type="text"
                    required
                    value={homeSeoForm.metaTitle}
                    onChange={(e) =>
                      setHomeSeoForm((prev) => ({
                        ...prev,
                        metaTitle: e.target.value,
                      }))
                    }
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                {/* 2. Short Share Description */}
                <div>
                  <label
                    htmlFor="home-seo-desc"
                    className="block text-xs font-bold text-slate-800 mb-1.5"
                  >
                    2. Short Share Description *
                  </label>
                  <textarea
                    id="home-seo-desc"
                    rows={3}
                    required
                    value={homeSeoForm.metaDescription}
                    onChange={(e) =>
                      setHomeSeoForm((prev) => ({
                        ...prev,
                        metaDescription: e.target.value,
                      }))
                    }
                    className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                {/* 3. Social Share Banner Image */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label
                      htmlFor="home-seo-og"
                      className="block text-xs font-bold text-slate-800"
                    >
                      3. Social Share Banner Image (Auto-uses Store Cover by default)
                    </label>
                    {products[0]?.coverImage && (
                      <button
                        type="button"
                        onClick={() =>
                          setHomeSeoForm((prev) => ({
                            ...prev,
                            ogImage: products[0].coverImage,
                          }))
                        }
                        className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                      >
                        Use Featured Cover
                      </button>
                    )}
                  </div>
                  <input
                    id="home-seo-og"
                    type="text"
                    value={homeSeoForm.ogImage}
                    onChange={(e) =>
                      setHomeSeoForm((prev) => ({
                        ...prev,
                        ogImage: e.target.value,
                      }))
                    }
                    className="w-full min-h-[42px] px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                {/* Live Visual Preview of Store Share Card */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/90 space-y-2">
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    Live WhatsApp & Google Preview
                  </p>
                  <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-200">
                    <div className="w-16 h-14 rounded-lg overflow-hidden bg-slate-900 shrink-0 border border-slate-200">
                      <ProductImage
                        src={
                          homeSeoForm.ogImage ||
                          products[0]?.coverImage ||
                          '/src/assets/images/bundle_3d_cartoon_moral_reels_1795945993671.jpg'
                        }
                        alt="NOVA PRODUCTS Share Banner"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] text-emerald-700 font-mono-tabular truncate">
                        {origin}
                      </p>
                      <p className="text-xs font-extrabold text-slate-900 truncate">
                        {homeSeoForm.metaTitle}
                      </p>
                      <p className="text-[11px] text-slate-500 line-clamp-2">
                        {homeSeoForm.metaDescription}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Floating WhatsApp Support Number */}
                <div className="pt-2 border-t border-slate-100">
                  <label
                    htmlFor="home-whatsapp"
                    className="block text-xs font-bold text-slate-800 mb-1.5"
                  >
                    Floating WhatsApp Support Number (with country code, e.g. 919876543210)
                  </label>
                  <input
                    id="home-whatsapp"
                    type="text"
                    value={homeSeoForm.whatsappNumber}
                    onChange={(e) =>
                      setHomeSeoForm((prev) => ({
                        ...prev,
                        whatsappNumber: e.target.value,
                      }))
                    }
                    placeholder="919876543210"
                    className="w-full min-h-[42px] px-3.5 py-2 text-xs font-mono-tabular bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-extrabold hover:bg-rose-700 transition-colors cursor-pointer"
                >
                  Save Share Preview & WhatsApp Settings
                </button>
              </form>
            </div>

            {/* Right 6 Columns: Cloudinary Media Storage Configuration Card */}
            <div className="lg:col-span-6 space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await saveCloudinaryConfig(cloudinaryForm);
                  showToast(
                    `Cloudinary Media Storage saved (Cloud Name: ${
                      cloudinaryForm.cloudName || 'empty -> local 850px image fallback'
                    }, Preset: ${cloudinaryForm.uploadPreset || 'nova_unsigned'})!`
                  );
                }}
                className="border-2 border-slate-900 rounded-2xl p-6 bg-white space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
                    <Upload className="w-4 h-4" />
                    <span>Direct Gallery Image & MP4 Video Hosting</span>
                  </div>
                  <span className="text-[11px] font-mono-tabular font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 rounded-md">
                    Firestore + localStorage Synced
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-xl font-extrabold text-slate-900">
                    Cloudinary Media Storage
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Used for direct unsigned gallery uploads of Product Cover Images, Screenshots, and up to 2 Vertical MP4 Demo Reels (01 & 02). If Cloud Name is left empty, images automatically fall back to HTML5 Canvas compression (850px, 0.72 JPEG quality, &lt;160KB).
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="cloudinary-cloud-name"
                      className="block text-xs font-bold text-slate-800 mb-1.5"
                    >
                      Cloud Name (default: zblxdxl8)
                    </label>
                    <input
                      id="cloudinary-cloud-name"
                      type="text"
                      value={cloudinaryForm.cloudName}
                      onChange={(e) =>
                        setCloudinaryForm((prev) => ({
                          ...prev,
                          cloudName: e.target.value.trim(),
                        }))
                      }
                      placeholder="zblxdxl8"
                      className="w-full min-h-[44px] px-3.5 py-2 text-sm font-mono-tabular bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cloudinary-upload-preset"
                      className="block text-xs font-bold text-slate-800 mb-1.5"
                    >
                      Unsigned Upload Preset (default: nova_unsigned)
                    </label>
                    <input
                      id="cloudinary-upload-preset"
                      type="text"
                      value={cloudinaryForm.uploadPreset}
                      onChange={(e) =>
                        setCloudinaryForm((prev) => ({
                          ...prev,
                          uploadPreset: e.target.value.trim(),
                        }))
                      }
                      placeholder="nova_unsigned"
                      className="w-full min-h-[44px] px-3.5 py-2 text-sm font-mono-tabular bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    className="flex-1 min-h-[46px] px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-extrabold hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Save Cloudinary Media Settings
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const defaults = {
                        cloudName: 'zblxdxl8',
                        uploadPreset: 'nova_unsigned',
                      };
                      setCloudinaryForm(defaults);
                      await saveCloudinaryConfig(defaults);
                      showToast('Reset Cloudinary settings to default (zblxdxl8 / nova_unsigned).');
                    }}
                    className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Restore Defaults
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TAB: 📩 SUGGESTIONS (CUSTOMER SUGGESTION BOX SUBMISSIONS) */}
        {activeTab === 'requests' && (
          <div className="space-y-4">
            <div className="border border-slate-200 rounded-2xl p-5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-rose-600 mb-0.5">
                  <span>📩 Customer Suggestions</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {stats.pendingRequestsCount} New / {productRequests.length} Total
                  </span>
                </div>
                <h2 className="font-display text-lg font-extrabold text-slate-900">
                  Customer Bundle & eBook Suggestions
                </h2>
                <p className="text-xs text-slate-600">
                  Review all customer suggestions saved in Firebase, reply on WhatsApp with a pre-filled launch link, or update status to Added / Ignored.
                </p>
              </div>
              <button
                type="button"
                onClick={startCreateProduct}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-extrabold hover:bg-rose-700 transition-colors inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>+ Add Suggested Product</span>
              </button>
            </div>

            {productRequests.length === 0 ? (
              <div className="border border-slate-200 rounded-2xl p-10 text-center bg-slate-50/50">
                <MessageSquare className="w-7 h-7 text-slate-400 mx-auto mb-2" />
                <h3 className="text-base font-bold text-slate-900 mb-1">
                  No customer suggestions yet
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  Suggestions submitted via the “💡 Looking for a Specific Reels Bundle or eBook?” card on the storefront will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {productRequests.map((req) => {
                  const rawDigits = req.contactInfo.replace(/[^0-9]/g, '');
                  const cleanPhone =
                    rawDigits.length === 10
                      ? `91${rawDigits}`
                      : rawDigits.length >= 11
                      ? rawDigits
                      : '';
                  const waMessage = `Hi! Your requested ${req.productType} "${req.requestedTitle}" is now live on NOVA PRODUCTS with a special launch discount! Check it out here: ${origin}`;
                  const waUrl = cleanPhone
                    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(waMessage)}`
                    : `https://wa.me/?text=${encodeURIComponent(waMessage)}`;

                  const formattedDate = (() => {
                    try {
                      const raw = req.createdAt;
                      if (!raw) return 'Just now';
                      if (
                        typeof raw === 'object' &&
                        raw !== null &&
                        'toDate' in raw &&
                        typeof (raw as { toDate: () => Date }).toDate === 'function'
                      ) {
                        return (raw as { toDate: () => Date })
                          .toDate()
                          .toLocaleString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          });
                      }
                      if (typeof raw === 'string' || typeof raw === 'number') {
                        return new Date(raw).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        });
                      }
                      return 'Just now';
                    } catch {
                      return 'Just now';
                    }
                  })();

                  const isAdded = req.status === 'added';
                  const isIgnored = req.status === 'ignored';

                  return (
                    <div
                      key={req.id}
                      className={`border rounded-2xl p-5 bg-white flex flex-col justify-between gap-4 transition-colors ${
                        isAdded
                          ? 'border-emerald-200 bg-emerald-50/20'
                          : isIgnored
                          ? 'border-slate-200 bg-slate-50/60 opacity-80'
                          : 'border-slate-200'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2.5 py-0.5 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-extrabold">
                              {req.productType}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                                isAdded
                                  ? 'bg-emerald-600 text-white'
                                  : isIgnored
                                  ? 'bg-slate-200 text-slate-700'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {isAdded
                                ? '✓ Added'
                                : isIgnored
                                ? 'Ignored'
                                : '● New'}
                            </span>
                          </div>
                          <span className="text-[11px] font-mono-tabular text-slate-500">
                            {formattedDate}
                          </span>
                        </div>

                        <h3 className="font-display text-base font-extrabold text-slate-900">
                          “{req.requestedTitle}”
                        </h3>

                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs flex items-center justify-between gap-2">
                          <div>
                            <span className="text-slate-500 font-medium">
                              Customer WhatsApp / Email:{' '}
                            </span>
                            <strong className="font-mono-tabular text-slate-900">
                              {req.contactInfo}
                            </strong>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-700 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shadow-xs"
                        >
                          <span>💬 Reply on WhatsApp</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>

                        <button
                          type="button"
                          onClick={async () => {
                            const nextStatus = isAdded ? 'pending' : 'added';
                            await markProductRequestStatus(req.id, nextStatus);
                            showToast(
                              nextStatus === 'added'
                                ? `Marked "${req.requestedTitle}" as Added!`
                                : `Marked "${req.requestedTitle}" as New.`
                            );
                          }}
                          className={`min-h-[40px] px-3 py-2 rounded-xl border text-xs font-bold transition-colors inline-flex items-center gap-1.5 ${
                            isAdded
                              ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isAdded ? 'Mark New' : 'Mark as Added'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={async () => {
                            const nextStatus = isIgnored ? 'pending' : 'ignored';
                            await markProductRequestStatus(req.id, nextStatus);
                            showToast(
                              nextStatus === 'ignored'
                                ? `Marked "${req.requestedTitle}" as Ignored.`
                                : `Restored "${req.requestedTitle}" to New.`
                            );
                          }}
                          className="min-h-[40px] px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                        >
                          {isIgnored ? 'Unignore' : 'Ignore'}
                        </button>

                        <button
                          type="button"
                          onClick={async () => {
                            await removeProductRequest(req.id);
                            showToast(`Deleted suggestion "${req.requestedTitle}".`);
                          }}
                          aria-label={`Delete suggestion ${req.requestedTitle}`}
                          className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-colors inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB: 📊 SALES & CONVERSION ANALYTICS */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            {/* Top Summary KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="border border-slate-200 rounded-2xl p-5 bg-white">
                <p className="text-xs font-bold text-slate-500 mb-1">
                  Total Checkout Clicks
                </p>
                <p className="font-mono-tabular text-3xl font-extrabold text-rose-600">
                  {analyticsSummary.totalCheckoutClicks}
                </p>
                <p className="text-[11px] font-medium text-slate-500 mt-1.5">
                  From{' '}
                  <strong className="font-mono-tabular text-slate-800">
                    {analyticsSummary.totalStoreViews}
                  </strong>{' '}
                  Total Store & Product Views
                </p>
              </div>

              <div className="border border-slate-200 rounded-2xl p-5 bg-white">
                <p className="text-xs font-bold text-slate-500 mb-1">
                  Estimated Revenue (₹)
                </p>
                <p className="font-mono-tabular text-3xl font-extrabold text-emerald-600">
                  {formatINRShort(analyticsSummary.estimatedCheckoutRevenue)}
                </p>
                <p className="text-[11px] font-medium text-slate-500 mt-1.5">
                  Confirmed Paid Net Revenue:{' '}
                  <strong className="font-mono-tabular text-emerald-700">
                    {formatINRShort(analyticsSummary.confirmedNetRevenue)}
                  </strong>{' '}
                  ({analyticsSummary.totalConfirmedSales} orders)
                </p>
              </div>

              <div className="border border-slate-200 rounded-2xl p-5 bg-white">
                <p className="text-xs font-bold text-slate-500 mb-1">
                  Most Popular Bundle / eBook
                </p>
                <p className="font-display text-sm font-extrabold text-slate-900 line-clamp-2 leading-snug">
                  {analyticsSummary.mostPopular?.title || 'Flagship Bundle'}
                </p>
                <p className="text-[11px] font-mono-tabular font-semibold text-rose-600 mt-1.5">
                  {analyticsSummary.mostPopularClicks} Buy Clicks ·{' '}
                  {analyticsSummary.mostPopularViews} Views
                </p>
              </div>

              <div className="border border-slate-200 rounded-2xl p-5 bg-white">
                <p className="text-xs font-bold text-slate-500 mb-1">
                  Total Customer Suggestions
                </p>
                <p className="font-mono-tabular text-3xl font-extrabold text-slate-900">
                  {productRequests.length}
                </p>
                <p className="text-[11px] font-medium text-slate-500 mt-1.5">
                  <strong className="text-rose-600 font-bold">
                    {stats.pendingRequestsCount} New
                  </strong>{' '}
                  suggestions awaiting review
                </p>
              </div>
            </div>

            {/* Product-by-Product Performance Table with Editable Confirmed CredibleEarning Sales Counter */}
            <div className="border border-slate-200 rounded-2xl bg-white overflow-hidden">
              <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 mb-0.5">
                    <span>📊 Product-by-Product Performance & Revenue Tracker</span>
                  </div>
                  <h2 className="font-display text-lg font-extrabold text-slate-900">
                    Views, CredibleEarning Checkout Clicks & Confirmed Paid Sales
                  </h2>
                  <p className="text-xs text-slate-600">
                    Every “Buy Now” click to CredibleEarning is tracked automatically. Use the editable <strong>Confirmed Credibleearning Sales</strong> counter on any product to log exact paid orders and calculate your real net revenue in ₹.
                  </p>
                </div>
                <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-right shrink-0">
                  <p className="text-[11px] font-bold text-emerald-800">
                    Confirmed Real Net Revenue
                  </p>
                  <p className="font-mono-tabular text-xl font-extrabold text-emerald-700">
                    {formatINRShort(analyticsSummary.confirmedNetRevenue)}
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-600 uppercase tracking-wider">
                      <th className="py-3.5 px-4">Product / eBook</th>
                      <th className="py-3.5 px-3 text-right">Price</th>
                      <th className="py-3.5 px-3 text-right">Views</th>
                      <th className="py-3.5 px-3 text-right">Buy Now Clicks</th>
                      <th className="py-3.5 px-3 text-right">Conversion %</th>
                      <th className="py-3.5 px-4 text-center">
                        Confirmed Credibleearning Sales
                      </th>
                      <th className="py-3.5 px-4 text-right">Real Net Revenue (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                    {analyticsSummary.perProductRows.map((row) => {
                      const prod = row.product;
                      return (
                        <tr
                          key={prod.id}
                          className="hover:bg-slate-50/80 transition-colors"
                        >
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3 min-w-[220px]">
                              <div className="w-11 h-9 rounded-lg overflow-hidden bg-slate-900 border border-slate-200 shrink-0">
                                <ProductImage
                                  src={prod.coverImage}
                                  alt={prod.title}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-bold text-slate-900 line-clamp-1">
                                  {prod.title}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  {prod.category}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-3 text-right font-mono-tabular font-bold text-slate-900 whitespace-nowrap">
                            {formatINRShort(prod.price)}
                          </td>

                          <td className="py-3.5 px-3 text-right font-mono-tabular font-semibold text-slate-700 whitespace-nowrap">
                            {row.views}
                          </td>

                          <td className="py-3.5 px-3 text-right whitespace-nowrap">
                            <div className="font-mono-tabular font-extrabold text-rose-600">
                              {row.checkoutClicks}
                            </div>
                            <div className="text-[10px] font-mono-tabular text-slate-400">
                              Est. {formatINRShort(row.estimatedClickRevenue)}
                            </div>
                          </td>

                          <td className="py-3.5 px-3 text-right font-mono-tabular font-bold text-slate-800 whitespace-nowrap">
                            {row.conversionRate}%
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  saveConfirmedProductSales(
                                    prod.id,
                                    Math.max(0, row.confirmedSales - 1)
                                  )
                                }
                                aria-label="Decrease confirmed sales"
                                className="w-7 h-7 rounded-lg border border-slate-200 bg-white text-slate-700 font-bold hover:bg-slate-100 flex items-center justify-center"
                              >
                                -
                              </button>
                              <input
                                type="number"
                                min={0}
                                max={1000000}
                                value={row.confirmedSales}
                                onChange={(e) =>
                                  saveConfirmedProductSales(
                                    prod.id,
                                    Math.max(0, Number(e.target.value) || 0)
                                  )
                                }
                                aria-label={`Confirmed sales for ${prod.title}`}
                                className="w-16 h-8 text-center font-mono-tabular text-xs font-extrabold border border-slate-200 rounded-lg bg-slate-50 text-slate-900 focus:outline-none focus:bg-white focus:border-rose-500"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  saveConfirmedProductSales(
                                    prod.id,
                                    row.confirmedSales + 1
                                  )
                                }
                                aria-label="Increase confirmed sales"
                                className="w-7 h-7 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 font-bold hover:bg-emerald-100 flex items-center justify-center"
                              >
                                +
                              </button>
                            </div>
                          </td>

                          <td className="py-3.5 px-4 text-right font-mono-tabular font-extrabold text-emerald-700 whitespace-nowrap">
                            {formatINRShort(row.netRevenue)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: CUSTOMER INQUIRIES */}
        {activeTab === 'inquiries' && (
          <div className="space-y-4">
            {inquiries.length === 0 ? (
              <div className="border border-slate-200 rounded-2xl p-10 text-center bg-slate-50/50">
                <MessageSquare className="w-7 h-7 text-slate-400 mx-auto mb-2" />
                <h2 className="text-base font-bold text-slate-900 mb-1">
                  No customer inquiries yet
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Messages submitted by buyers on the Contact page will appear here.
                </p>
              </div>
            ) : (
              inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="border border-slate-200 rounded-2xl p-5 bg-white space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      {inq.subject}
                    </h3>
                    <span className="text-xs font-mono-tabular text-rose-600 font-semibold">
                      {inq.name} · {inq.email}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {inq.message}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </>
  );
}
