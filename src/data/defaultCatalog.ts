import {
  DigitalProduct,
  ProductCategory,
  HomeStoreSeoConfig,
  generateRealisticIndianReviews,
} from '../types';

export const HERO_BANNER_IMAGE =
  '/src/assets/images/bundle_3d_cartoon_moral_reels_1795945993671.jpg';

export const DEFAULT_DRIVE_PROOF_SCREENSHOTS: string[] = [
  '/src/assets/images/drive_proof_folders_screenshot_1795945985544.jpg',
  '/src/assets/images/hero_nova_digital_workspace_1795943529199.jpg',
  '/src/assets/images/product_creator_os_template_1795943532341.jpg',
];

export const DEFAULT_EBOOK_SAMPLE_PAGES: string[] = [
  '/src/assets/images/ebook_sample_inside_pages_preview_1795948003417.jpg',
  '/src/assets/images/ebook_instagram_reels_mastery_cover_1795948002332.jpg',
];

export const DEFAULT_HOME_SEO: HomeStoreSeoConfig = {
  metaTitle:
    'NOVA PRODUCTS — Premium Digital Products, eBooks & Viral AI Reels Vault (Instant Access)',
  metaDescription:
    'India’s #1 digital products, creator eBooks, and AI Reels bundle store. Get 1080p/4K Moral Story Reels, Hinglish Creator PDF Guides, Snake Ulti Duniya AI Reels, and Templates starting at ₹49.',
  focusKeywords:
    'AI reels bundle India, creator ebooks Hinglish PDF, 3D cartoon moral reels bundle, snake ulti duniya AI reels, digital products store India, resell digital products 100% profit, NOVA PRODUCTS',
  canonicalSlug: '/',
  ogImage: '/src/assets/images/bundle_3d_cartoon_moral_reels_1795945993671.jpg',
  whatsappNumber: '919876543210',
};

export const DEFAULT_CATEGORIES: ProductCategory[] = [
  {
    id: 'cat-reels-bundles',
    name: 'Reels Bundles',
    slug: 'reels-bundles',
    description:
      'Ready-to-upload 1080p/4K no-watermark AI Reels, 3D Cartoon Moral Stories & Viral Shorts packs with Instant Google Drive delivery.',
    order: 1,
    published: true,
    authorId: 'system-seed',
  },
  {
    id: 'cat-ebooks-guides',
    name: 'eBooks & Guides',
    slug: 'ebooks-guides',
    description:
      'Original NOVA SELLER step-by-step Hinglish & English PDF eBooks, Instagram growth blueprints, and licensed PLR creator guides.',
    order: 2,
    published: true,
    authorId: 'system-seed',
  },
  {
    id: 'cat-creator-assets',
    name: 'Creator Assets & Templates',
    slug: 'creator-assets-templates',
    description:
      'High-converting UI kits, Notion creator operating systems, Canva templates, and all-in-one Master Resell Vaults.',
    order: 3,
    published: true,
    authorId: 'system-seed',
  },
];

export const DEFAULT_PRODUCTS: DigitalProduct[] = [
  {
    id: 'prod-2000-3d-cartoon-moral-reels',
    title: '2000+ 3D Cartoon & Moral Story AI Reels Bundle (No Watermark)',
    slug: '2000-3d-cartoon-moral-story-ai-reels-bundle',
    shortDescription:
      '2000+ ready-to-upload 4K Ultra HD 3D animated Hindi & English Moral Story Reels + Viral Hook Templates. Instant Google Drive Access.',
    description:
      'Grow a faceless Instagram Reels, YouTube Shorts, and Facebook Page from day one with India’s highest-retention 2000+ 3D Cartoon & Moral Story AI Reels Bundle.\n\nEvery single video is rendered in crisp 1080p/4K vertical format (9:16) with zero watermarks, zero copyright issues, and engaging moral storylines that families and kids watch till the very end.\n\nIncludes organized Google Drive folders, 500+ bonus viral hooks, hashtag sets, and full Master Resell Rights so you can also resell this pack and keep 100% profit!',
    price: 99,
    originalPrice: 299,
    discountPercent: 67,
    category: 'Reels Bundles',
    coverImage: '/src/assets/images/bundle_3d_cartoon_moral_reels_1795945993671.jpg',
    galleryImages: [
      '/src/assets/images/bundle_3d_cartoon_moral_reels_1795945993671.jpg',
      '/src/assets/images/drive_proof_folders_screenshot_1795945985544.jpg',
    ],
    driveProofImages: [
      '/src/assets/images/drive_proof_folders_screenshot_1795945985544.jpg',
      '/src/assets/images/bundle_3d_cartoon_moral_reels_1795945993671.jpg',
    ],
    demoVideoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    demoReels: [
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4|Demo video 1|A short preview from this product.',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4|Demo video 2|A short preview from this product.',
    ],
    checkoutUrl:
      'https://credibleearning.com/checkout/2000-3d-cartoon-moral-story-ai-reels',
    comboCheckoutUrl:
      'https://credibleearning.com/checkout/2000-3d-cartoon-moral-story-ai-reels-combo',
    originalCredit: 'vaultzet.store',
    ebookPages: '',
    ebookLanguage: '',
    buyerReviews: [
      'Rohan Verma|5|Instant Drive link mila, 4K quality mast hai! 3rd moral story reel pe 1.2 Lakh views cross ho gaye.|Jaipur · Verified Purchase',
      'Sneha Kulkarni|5|Zero watermark aur best Hindi moral stories. Kids & family audience full video dekhti hai!|Pune · Verified Purchase',
      'Aman Sharma|5|₹99 me 2000+ 4K reels milna unbelievable hai. Saath me resell license bhi mila.|Indore · Verified Purchase',
      'Priya Patil|4.9|Android phone se direct Google Drive open karke post kar rahi hu. Super smooth delivery!|Mumbai · Verified Purchase',
    ],
    seoTitle:
      '2000+ 3D Cartoon Moral Story AI Reels Bundle (₹99) | NOVA PRODUCTS',
    seoDescription:
      'Download 2000+ 4K No-Watermark 3D Cartoon & Moral Story AI Reels at ₹99 (67% OFF). Instant Google Drive access, Safe UPI Pay & 100% Resell Rights.',
    focusKeywords:
      '3D cartoon moral story reels bundle, 2000 AI reels pack ₹99, no watermark cartoon reels Google Drive',
    ogImage: '/src/assets/images/bundle_3d_cartoon_moral_reels_1795945993671.jpg',
    features: [
      '2000+ Ready-to-Post 3D Animated Moral Story Reels (9:16 Vertical)',
      '100% No Logo, No Watermark & Copyright-Safe Audio',
      'Instant Verified Google Drive Folder Delivery after UPI Checkout',
      'Resell & Keep 100% Profit (Master Resell License Included)',
      'Bonus: YouTube Shorts & Instagram Algorithm Growth Guide',
    ],
    fileFormat: 'Google Drive MP4 Folders (1080p / 4K)',
    qualityBadge: '4K ULTRA HD',
    stockLeft: 34,
    stockTotal: 100,
    rating: 4.9,
    reviewCount: 142,
    isOrderBump: true,
    orderBumpPrice: 79,
    isRecommended: true,
    featured: true,
    published: true,
    authorId: 'system-seed',
  },
  {
    id: 'prod-ebook-instagram-reels-mastery-hinglish',
    title: 'Instagram Reels & YouTube Shorts Mastery eBook (0 to 100K Blueprint)',
    slug: 'instagram-reels-youtube-shorts-mastery-ebook',
    shortDescription:
      'Original NOVA SELLER 45+ Page step-by-step Hinglish PDF Guide: Faceless page setup, viral hook formulas, algorithm timing & ₹50K/month monetization.',
    description:
      'Written specifically for Indian mobile creators who want to build and monetize faceless Instagram Reels and YouTube Shorts channels using only an Android phone.\n\nThis original NOVA SELLER 45+ page illustrated PDF eBook walks you step-by-step in simple Hinglish (Hindi + English) through picking high-RPM niches, crafting 3-second viral retention hooks, decoding the 2025 Reels algorithm, and turning views into daily UPI income via digital products and affiliate links.\n\nIncludes printable 30-day action checklists, 150+ copy-paste viral hook templates, and instant lifetime PDF download access.',
    price: 49,
    originalPrice: 199,
    discountPercent: 75,
    category: 'eBooks & Guides',
    coverImage:
      '/src/assets/images/ebook_instagram_reels_mastery_cover_1795948002332.jpg',
    galleryImages: [
      '/src/assets/images/ebook_instagram_reels_mastery_cover_1795948002332.jpg',
      '/src/assets/images/ebook_sample_inside_pages_preview_1795948003417.jpg',
    ],
    driveProofImages: [
      '/src/assets/images/ebook_sample_inside_pages_preview_1795948003417.jpg',
      '/src/assets/images/ebook_instagram_reels_mastery_cover_1795948002332.jpg',
    ],
    demoVideoUrl: '',
    demoReels: [],
    checkoutUrl:
      'https://credibleearning.com/checkout/instagram-reels-mastery-ebook',
    comboCheckoutUrl:
      'https://credibleearning.com/checkout/instagram-reels-mastery-ebook-combo',
    originalCredit: '',
    ebookPages: '45+ Pages',
    ebookLanguage: 'Hinglish / English',
    buyerReviews: generateRealisticIndianReviews(true),
    seoTitle:
      'Instagram Reels & YouTube Shorts Mastery PDF eBook (₹49) | NOVA PRODUCTS',
    seoDescription:
      'Download the 45+ Page Instagram Reels & YouTube Shorts Mastery PDF eBook in Hinglish for ₹49 (-75% OFF). Instant PDF download for Indian creators.',
    focusKeywords:
      'Instagram reels mastery ebook India, Hinglish creator guide PDF ₹49, faceless youtube shorts guide',
    ogImage:
      '/src/assets/images/ebook_instagram_reels_mastery_cover_1795948002332.jpg',
    features: [
      '45+ Illustrated Pages in Easy-to-Follow Hinglish (Hindi + English)',
      '150+ Copy-Paste Viral Reels Hooks & Caption Formulas Included',
      'Complete Android Phone Faceless Channel Setup & Monetization Roadmap',
      'Instant High-Resolution PDF Download (Readable on Any Phone)',
    ],
    fileFormat: 'Instant PDF Download',
    qualityBadge: 'PDF E-BOOK',
    stockLeft: 22,
    stockTotal: 100,
    rating: 4.9,
    reviewCount: 164,
    isOrderBump: true,
    orderBumpPrice: 39,
    isRecommended: true,
    featured: true,
    published: true,
    authorId: 'system-seed',
  },
  {
    id: 'prod-500-snake-ulti-duniya-reels',
    title: '500+ Snake & Ulti Duniya Surreal AI Reels Bundle',
    slug: '500-snake-ulti-duniya-ai-reels-bundle',
    shortDescription:
      '500+ hyper-viral Ulti Duniya, Giant Wildlife & Surreal Fantasy AI Reels that trigger millions of curiosity views on Instagram & Shorts.',
    description:
      'Unlock the fastest-growing faceless niche on Instagram and YouTube Shorts! The 500+ Snake & Ulti Duniya Surreal AI Reels Bundle features mind-bending visual twist videos, giant fantasy wildlife encounters, and reverse-world stories that stop scrollers in 0.5 seconds.\n\nAll 500+ videos are pre-edited with suspense background SFX, zero watermarks, and organized neatly inside Google Drive folders so you can download and post directly from your Android phone in 60 seconds.',
    price: 79,
    originalPrice: 299,
    discountPercent: 74,
    category: 'Reels Bundles',
    coverImage: '/src/assets/images/bundle_snake_ulti_duniya_reels_1795945984175.jpg',
    galleryImages: [
      '/src/assets/images/bundle_snake_ulti_duniya_reels_1795945984175.jpg',
      '/src/assets/images/drive_proof_folders_screenshot_1795945985544.jpg',
    ],
    driveProofImages: [
      '/src/assets/images/drive_proof_folders_screenshot_1795945985544.jpg',
      '/src/assets/images/bundle_snake_ulti_duniya_reels_1795945984175.jpg',
    ],
    demoVideoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    demoReels: [
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4|Demo video 1|A short preview from this product.',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4|Demo video 2|A short preview from this product.',
    ],
    checkoutUrl:
      'https://credibleearning.com/checkout/500-snake-ulti-duniya-ai-reels',
    comboCheckoutUrl:
      'https://credibleearning.com/checkout/500-snake-ulti-duniya-ai-reels-combo',
    originalCredit: 'vaultzet.store',
    ebookPages: '',
    ebookLanguage: '',
    buyerReviews: [
      'Vikram Rathore|5|Ulti Duniya aur Snake AI reels abhi crazy viral ja rahi hain! Instant Drive link mil gaya.|Bhopal · Verified Purchase',
      'Sneha Kulkarni|5|Suspense sound effects ke saath ready-to-upload reels hain. ₹79 totally vasool!|Pune · Verified Purchase',
      'Rohan Verma|4.9|No watermark, 1080p crystal clear quality. Mere Shorts channel pe 40K subscribers hue.|Jaipur · Verified Purchase',
    ],
    seoTitle:
      '500+ Snake & Ulti Duniya AI Reels Bundle (₹79) | NOVA PRODUCTS',
    seoDescription:
      'Get 500+ Viral Snake & Ulti Duniya Surreal AI Reels for ₹79 (-74% OFF). 1080p/4K no-watermark MP4 folders with Instant Google Drive delivery.',
    focusKeywords:
      'snake ulti duniya AI reels bundle, surreal AI reels pack India, viral curiosity reels Google Drive',
    ogImage: '/src/assets/images/bundle_snake_ulti_duniya_reels_1795945984175.jpg',
    features: [
      '500+ High-Curiosity Ulti Duniya & Fantasy Wildlife AI Reels',
      '1080p / 4K Vertical MP4s Ready for Instagram & YouTube Shorts',
      'Zero Watermark — Upload Directly from Your Android Phone',
      'Lifetime Google Drive Access + Resell Rights Included',
      'Free Viral Title & Hashtag Copy-Paste Sheet',
    ],
    fileFormat: 'Google Drive MP4 Folders (1080p / 4K)',
    qualityBadge: '1080p / 4K',
    stockLeft: 19,
    stockTotal: 100,
    rating: 4.8,
    reviewCount: 96,
    isOrderBump: true,
    orderBumpPrice: 60,
    isRecommended: true,
    featured: true,
    published: true,
    authorId: 'system-seed',
  },
  {
    id: 'prod-ebook-digital-product-reselling-guide',
    title: 'Digital Product Reselling & PLR Store Blueprint eBook (Hinglish PDF)',
    slug: 'digital-product-reselling-plr-store-blueprint-ebook',
    shortDescription:
      '35+ Page practical PDF guide on launching a high-converting Indian digital product & PLR store from your Android phone with Meta Ads & UPI checkout.',
    description:
      'Learn the exact blueprint behind top-earning Indian digital product stores! This 35+ Page Digital Product Reselling & PLR Store Blueprint eBook explains how to source legal PLR/Resell Rights bundles, set up instant CredibleEarning checkout links, run low-budget ₹150/day Instagram Reels ads, and scale daily sales.\n\nComes with full PLR Resell Rights so you can learn from it AND resell it as your own product!',
    price: 59,
    originalPrice: 249,
    discountPercent: 76,
    category: 'eBooks & Guides',
    coverImage:
      '/src/assets/images/ebook_instagram_reels_mastery_cover_1795948002332.jpg',
    galleryImages: [
      '/src/assets/images/ebook_instagram_reels_mastery_cover_1795948002332.jpg',
      '/src/assets/images/ebook_sample_inside_pages_preview_1795948003417.jpg',
    ],
    driveProofImages: [
      '/src/assets/images/ebook_sample_inside_pages_preview_1795948003417.jpg',
      '/src/assets/images/ebook_instagram_reels_mastery_cover_1795948002332.jpg',
    ],
    demoVideoUrl: '',
    checkoutUrl:
      'https://credibleearning.com/checkout/digital-product-reselling-blueprint-ebook',
    comboCheckoutUrl:
      'https://credibleearning.com/checkout/digital-product-reselling-blueprint-combo',
    originalCredit: 'creatorvault.in',
    ebookPages: '35+ Pages',
    ebookLanguage: 'Hinglish / Hindi / English',
    buyerReviews: [
      'Aman Sharma|5|₹59 me poora digital product business model step-by-step samjha diya. Best PDF guide!|Delhi · Verified Purchase',
      'Priya Patil|5|CredibleEarning setup aur Instagram ad targeting wala chapter super helpful hai.|Pune · Verified Purchase',
      'Rohan Verma|4.8|Instant PDF link mila, mobile pe padhne ke liye clean A4 layout hai.|Lucknow · Verified Purchase',
    ],
    seoTitle:
      'Digital Product Reselling & PLR Store Blueprint PDF eBook (₹59) | NOVA PRODUCTS',
    seoDescription:
      'Download the 35+ Page Digital Product Reselling & PLR Store Blueprint PDF eBook in Hinglish for ₹59 (-76% OFF). Instant PDF download + Resell Rights.',
    focusKeywords:
      'digital product reselling ebook India, PLR store guide PDF Hinglish, sell digital products India guide',
    ogImage:
      '/src/assets/images/ebook_instagram_reels_mastery_cover_1795948002332.jpg',
    features: [
      '35+ Actionable Pages in Simple Hinglish / English Format',
      'Complete CredibleEarning & Google Drive Delivery Automation Guide',
      'Low-Budget Instagram & Facebook Ad Copy Templates Included',
      'Includes PLR Resell Rights — Keep 100% Profit on Every Sale',
    ],
    fileFormat: 'Instant PDF Download',
    qualityBadge: 'PDF E-BOOK',
    stockLeft: 29,
    stockTotal: 100,
    rating: 4.8,
    reviewCount: 118,
    isOrderBump: true,
    orderBumpPrice: 45,
    isRecommended: true,
    featured: false,
    published: true,
    authorId: 'system-seed',
  },
  {
    id: 'prod-3000-viral-comedy-motivational-reels',
    title: '3000+ Viral Comedy, Motivational & Hustle Reels Mega Vault',
    slug: '3000-viral-comedy-motivational-reels-vault',
    shortDescription:
      '3000+ high-engagement Hindi & English Motivational, Gym, Luxury & Comedy Reels with editable Canva templates and 100% resell rights.',
    description:
      'Never run out of daily content again. The 3000+ Viral Comedy, Motivational & Hustle Reels Mega Vault combines 4 of India’s best-selling creator bundles into one massive Google Drive package.\n\nWhether you run a motivation page, meme/comedy account, finance hustle page, or digital agency, you get 3000+ sorted 1080p HD vertical videos ready to post today.',
    price: 99,
    originalPrice: 399,
    discountPercent: 75,
    category: 'Reels Bundles',
    coverImage: '/src/assets/images/bundle_viral_comedy_hindu_reels_1795945986258.jpg',
    galleryImages: [
      '/src/assets/images/bundle_viral_comedy_hindu_reels_1795945986258.jpg',
      '/src/assets/images/drive_proof_folders_screenshot_1795945985544.jpg',
    ],
    driveProofImages: [
      '/src/assets/images/drive_proof_folders_screenshot_1795945985544.jpg',
      '/src/assets/images/bundle_viral_comedy_hindu_reels_1795945986258.jpg',
    ],
    demoVideoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    demoReels: [
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4|Demo video 1|A short preview from this product.',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4|Demo video 2|A short preview from this product.',
    ],
    checkoutUrl:
      'https://credibleearning.com/checkout/3000-viral-comedy-motivational-reels',
    comboCheckoutUrl:
      'https://credibleearning.com/checkout/3000-viral-comedy-motivational-reels-combo',
    originalCredit: 'reelsfoundry.store',
    ebookPages: '',
    ebookLanguage: '',
    buyerReviews: generateRealisticIndianReviews(false),
    seoTitle:
      '3000+ Viral Comedy & Motivational Reels Mega Vault (₹99) | NOVA PRODUCTS',
    seoDescription:
      'Download 3000+ Viral Comedy, Hustle & Motivational Reels for ₹99 (-75% OFF). Instant Google Drive delivery, no watermarks, and 100% Resell Profit Rights.',
    focusKeywords:
      '3000 viral comedy reels bundle, motivational reels pack India, reels bundle ₹99',
    ogImage: '/src/assets/images/bundle_viral_comedy_hindu_reels_1795945986258.jpg',
    features: [
      '3000+ Sorted HD Vertical Reels (Comedy, Hustle, Luxury & Gym)',
      'No Watermark — Add Your Own Page Logo in 1 Click',
      'Instant Verified Google Drive Link on CredibleEarning Checkout',
      'Resell & Keep 100% Profit with Included Sales Materials',
    ],
    fileFormat: 'Google Drive MP4 + Canva Bonus Links',
    qualityBadge: '1080p FULL HD',
    stockLeft: 27,
    stockTotal: 100,
    rating: 4.8,
    reviewCount: 184,
    isOrderBump: true,
    orderBumpPrice: 79,
    isRecommended: true,
    featured: true,
    published: true,
    authorId: 'system-seed',
  },
  {
    id: 'prod-all-in-one-reseller-empires-pack',
    title: '15,000+ All-In-One Digital Reseller Empire Vault (Keep 100% Profit)',
    slug: '15000-all-in-one-digital-reseller-empire-vault',
    shortDescription:
      'Complete Indian Digital Product Store Business-in-a-Box: 15,000+ AI Reels, PLR eBooks, Landing Page Templates, Ad Creatives & Reseller License.',
    description:
      'Want to start your own profitable digital products business from your Android phone just like top Indian stores? The 15,000+ All-In-One Digital Reseller Empire Vault gives you our entire library of AI Reels bundles, eBooks, Canva templates, high-converting store landing pages, and proven Meta/Instagram ad video creatives.\n\nWith the included Unlimited Master Resell License, you can sell each bundle individually for ₹49–₹299 and keep 100% of every sale directly in your UPI / bank account.',
    price: 199,
    originalPrice: 799,
    discountPercent: 75,
    category: 'Creator Assets & Templates',
    coverImage: '/src/assets/images/product_ai_prompt_vault_1795943532329.jpg',
    galleryImages: [
      '/src/assets/images/product_ai_prompt_vault_1795943532329.jpg',
      '/src/assets/images/drive_proof_folders_screenshot_1795945985544.jpg',
    ],
    driveProofImages: [
      '/src/assets/images/drive_proof_folders_screenshot_1795945985544.jpg',
    ],
    demoVideoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
    checkoutUrl:
      'https://credibleearning.com/checkout/15000-digital-reseller-empire-vault',
    comboCheckoutUrl:
      'https://credibleearning.com/checkout/15000-digital-reseller-empire-vault-combo',
    originalCredit: 'vaultzet.store',
    ebookPages: '',
    ebookLanguage: '',
    buyerReviews: [
      'Rohan Verma|5|Is ek Mega Vault se maine apna khud ka digital store start kar liya. Ad creatives bhi saath mile!|Jaipur · Verified Purchase',
      'Priya Patil|5|15,000+ reels, eBooks aur templates well-organized Google Drive folders me hain. 10/10 value!|Pune · Verified Purchase',
      'Aman Sharma|5|First week me hi 6 sales nikal gayi. Resell license ke saath best bundle hai.|Delhi · Verified Purchase',
      'Sneha Kulkarni|5|Instant Google Drive access mil gaya. Highly recommended for serious creators!|Mumbai · Verified Purchase',
    ],
    seoTitle:
      '15,000+ All-In-One Digital Reseller Empire Vault (₹199) | NOVA PRODUCTS',
    seoDescription:
      'Launch your own digital products store with 15,000+ AI Reels, eBooks, templates, and ad creatives for ₹199 (-75% OFF). Resell & keep 100% profit.',
    focusKeywords:
      'digital product reseller bundle India, PLR digital products ₹199, start digital product store Android',
    ogImage: '/src/assets/images/product_ai_prompt_vault_1795943532329.jpg',
    features: [
      '15,000+ Categorized AI Reels, PLR eBooks & Templates in Google Drive',
      'Ready-to-Use High-Converting Video Ad Creatives & Product Mockups',
      'Official Master Resell Certificate — Resell & Keep 100% Profit',
      'Step-by-Step Android Store Setup & CredibleEarning Checkout Guide',
    ],
    fileFormat: 'Master Google Drive Vault + Reseller Kit',
    qualityBadge: '4K + PLR LICENSE',
    stockLeft: 14,
    stockTotal: 100,
    rating: 5.0,
    reviewCount: 312,
    isOrderBump: false,
    orderBumpPrice: 129,
    isRecommended: true,
    featured: true,
    published: true,
    authorId: 'system-seed',
  },
  {
    id: 'prod-apex-creator-os',
    title: 'Apex Creator OS — Reels Scheduler & Revenue Tracker Template',
    slug: 'apex-creator-os-automation-suite',
    shortDescription:
      'All-in-one Notion & Spreadsheet operating system for planning daily Reels uploads, tracking CredibleEarning sales, and managing ad ROI.',
    description:
      'Manage 5+ faceless Instagram & YouTube Shorts channels from your Android phone without confusion. Apex Creator OS tracks your daily Reels posting streak, viral hook database, brand sponsorship rates, and daily CredibleEarning sales revenue.',
    price: 89,
    originalPrice: 299,
    discountPercent: 70,
    category: 'Creator Assets & Templates',
    coverImage: '/src/assets/images/product_creator_os_template_1795943532341.jpg',
    galleryImages: [
      '/src/assets/images/product_creator_os_template_1795943532341.jpg',
    ],
    driveProofImages: [
      '/src/assets/images/drive_proof_folders_screenshot_1795945985544.jpg',
    ],
    demoVideoUrl:
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    checkoutUrl:
      'https://credibleearning.com/checkout/apex-creator-os-automation-suite',
    comboCheckoutUrl: '',
    originalCredit: '',
    ebookPages: '',
    ebookLanguage: '',
    buyerReviews: generateRealisticIndianReviews(false),
    seoTitle: 'Apex Creator OS — Reels & Revenue Planner (₹89) | NOVA PRODUCTS',
    seoDescription:
      'Organize your daily Reels schedule and digital store sales on Android with Apex Creator OS for ₹89 (-70% OFF).',
    focusKeywords: 'creator planner template India, reels scheduler notion template',
    ogImage: '/src/assets/images/product_creator_os_template_1795943532341.jpg',
    features: [
      '30-Day Viral Reels Posting Calendar & Hook Bank',
      'Daily Digital Product Sales & Profit Calculator (₹)',
      'Works on Free Notion Mobile App on Android & iOS',
      'Instant Access Link + Step-by-Step Video Tutorial',
    ],
    fileFormat: 'Notion Template + PDF Guide',
    qualityBadge: 'CREATOR OS',
    stockLeft: 28,
    stockTotal: 100,
    rating: 4.9,
    reviewCount: 127,
    isOrderBump: false,
    orderBumpPrice: 59,
    isRecommended: true,
    featured: false,
    published: true,
    authorId: 'system-seed',
  },
];
