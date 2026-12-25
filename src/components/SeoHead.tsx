import { useEffect } from 'react';
import { useSite } from '../context/SiteContext';

interface SeoHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonicalPath?: string;
  canonicalUrl?: string;
  ogImage?: string;
  ogType?: 'website' | 'article';
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  noIndex?: boolean;
}

function setMeta(name: string, content: string, isProperty = false) {
  const attr = isProperty ? 'property' : 'name';
  let tag = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, name);
    document.head.appendChild(tag);
  }
  tag.content = content;
}

function setLink(rel: string, href: string) {
  let link = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.rel = rel;
    document.head.appendChild(link);
  }
  link.href = href;
}

export function SeoHead({
  title,
  description,
  keywords,
  canonicalPath = '/',
  canonicalUrl: canonicalOverride,
  ogImage,
  ogType = 'website',
  jsonLd,
  noIndex = false,
}: SeoHeadProps) {
  const { data } = useSite();

  useEffect(() => {
    const seo = data.seo;
    const fullTitle = title
      ? seo.titleTemplate.includes('%s')
        ? seo.titleTemplate.replace('%s', title)
        : title
      : seo.defaultTitle;

    const fullDesc = description || seo.defaultMetaDescription;
    const base = seo.baseUrl.replace(/\/$/, '');
    const autoCanonical = `${base}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`;
    const canonicalUrl = canonicalOverride?.trim() || autoCanonical;
    const imageUrl = ogImage
      ? ogImage.startsWith('http')
        ? ogImage
        : `${base}${ogImage}`
      : seo.ogImage.startsWith('http')
      ? seo.ogImage
      : `${base}${seo.ogImage}`;

    document.title = fullTitle;
    setMeta('description', fullDesc);
    setMeta('keywords', (keywords || seo.metaKeywords).toLowerCase());
    setMeta(
      'robots',
      noIndex
        ? 'noindex, nofollow'
        : `${seo.robotsIndex ? 'index' : 'noindex'}, ${seo.robotsFollow ? 'follow' : 'nofollow'}`
    );

    setLink('canonical', canonicalUrl);

    setMeta('og:site_name', seo.siteName, true);
    setMeta('og:title', fullTitle, true);
    setMeta('og:description', fullDesc, true);
    setMeta('og:type', ogType, true);
    setMeta('og:url', canonicalUrl, true);
    setMeta('og:image', imageUrl, true);

    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:title', fullTitle);
    setMeta('twitter:description', fullDesc);
    setMeta('twitter:image', imageUrl);
    if (seo.twitterHandle) {
      setMeta('twitter:creator', seo.twitterHandle);
    }

    if (seo.googleVerification.trim()) {
      setMeta('google-site-verification', seo.googleVerification.trim());
    }
    if (seo.bingVerification.trim()) {
      setMeta('msvalidate.01', seo.bingVerification.trim());
    }

    const ga4Id = seo.ga4MeasurementId.trim();
    const ga4LoaderId = 'sourabh-seo-ga4-loader';
    const ga4ConfigId = 'sourabh-seo-ga4-config';
    const ga4Loader = document.getElementById(ga4LoaderId) as HTMLScriptElement | null;
    const ga4Config = document.getElementById(ga4ConfigId) as HTMLScriptElement | null;
    if (ga4Id) {
      if (!ga4Loader) {
        const loader = document.createElement('script');
        loader.id = ga4LoaderId;
        loader.async = true;
        loader.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`;
        document.head.appendChild(loader);
      }
      if (!ga4Config) {
        const config = document.createElement('script');
        config.id = ga4ConfigId;
        config.textContent = `window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', ${JSON.stringify(ga4Id)});`;
        document.head.appendChild(config);
      }
    } else {
      ga4Loader?.remove();
      ga4Config?.remove();
    }

    const scriptId = 'sourabh-seo-jsonld';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (seo.schemaEnabled) {
      const baseSchema: Record<string, unknown> = {
        '@context': 'https://schema.org',
        '@type': seo.schemaBusinessType,
        name: seo.siteName,
        url: base,
        description: seo.defaultMetaDescription,
        sameAs: [data.contact.linkedinUrl],
        areaServed: seo.schemaAreaServed,
        address: {
          '@type': 'PostalAddress',
          addressLocality: seo.schemaLocality,
          addressRegion: seo.schemaRegion,
          addressCountry: seo.schemaCountry,
        },
      };

      const payload = jsonLd
        ? Array.isArray(jsonLd)
          ? [baseSchema, ...jsonLd]
          : [baseSchema, jsonLd]
        : [baseSchema];

      if (!script) {
        script = document.createElement('script');
        script.id = scriptId;
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(payload, null, 2);
    } else if (script) {
      script.remove();
    }
  }, [data.seo, data.contact.linkedinUrl, title, description, keywords, canonicalPath, canonicalOverride, ogImage, ogType, jsonLd, noIndex]);

  return null;
}
