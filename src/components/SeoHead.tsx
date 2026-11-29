import { useEffect } from 'react';

interface SeoHeadProps {
  title: string;
  description: string;
  keywords?: string;
  canonicalPath?: string;
  ogImage?: string;
  ogType?: 'website' | 'product';
  jsonLd?: Record<string, unknown>;
}

export function SeoHead({
  title,
  description,
  keywords,
  canonicalPath = '/',
  ogImage,
  ogType = 'website',
  jsonLd,
}: SeoHeadProps) {
  useEffect(() => {
    const cleanTitle = title.includes('NOVA PRODUCTS')
      ? title
      : `${title} | NOVA PRODUCTS`;
    document.title = cleanTitle;

    const origin =
      typeof window !== 'undefined'
        ? window.location.origin
        : 'https://ais-pre-efl6ueyluods7cyvj2xan6-999734628244.asia-east1.run.app';
    const canonicalUrl = `${origin}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`;

    const setMetaTag = (attr: 'name' | 'property', key: string, content: string) => {
      let element = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attr, key);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    setMetaTag('name', 'description', description);
    if (keywords) {
      setMetaTag('name', 'keywords', keywords);
    }
    setMetaTag('property', 'og:title', cleanTitle);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:type', ogType);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:site_name', 'NOVA PRODUCTS');
    setMetaTag('name', 'twitter:title', cleanTitle);
    setMetaTag('name', 'twitter:description', description);

    if (ogImage) {
      const fullImage =
        ogImage.startsWith('http') || ogImage.startsWith('data:')
          ? ogImage
          : `${origin}${ogImage}`;
      setMetaTag('property', 'og:image', fullImage);
      setMetaTag('name', 'twitter:image', fullImage);
    }

    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    if (jsonLd) {
      let scriptEl = document.getElementById('schema-org-ld-json') as HTMLScriptElement | null;
      if (!scriptEl) {
        scriptEl = document.createElement('script');
        scriptEl.id = 'schema-org-ld-json';
        scriptEl.type = 'application/ld+json';
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = JSON.stringify(jsonLd);
    }
  }, [title, description, keywords, canonicalPath, ogImage, ogType, jsonLd]);

  return null;
}
