import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  SiteData,
  SiteCopy,
  ChatbotCopy,
  BlogPost,
  ServiceItem,
  TestimonialItem,
  FaqItem,
  PackageItem,
} from '../types/site';
import { DEFAULT_SITE_DATA } from '../data/defaultData';

const STORAGE_KEY = 'sourabh_seo_site_data_v5';
const LEGACY_STORAGE_KEYS = ['sourabh_seo_site_data_v4', 'sourabh_seo_site_data_v3'];
const ADMIN_SESSION_KEY = 'sourabh_seo_admin_session_v1';
const POPUP_DISMISSED_KEY = 'sourabh_seo_popup_dismissed_session';

export interface SeoHealthResult {
  score: number;
  checks: { id: string; label: string; status: 'pass' | 'warn' | 'fail'; detail: string }[];
}

interface SiteContextValue {
  data: SiteData;
  updateSiteData: (updater: (prev: SiteData) => SiteData) => void;
  resetSiteData: () => void;
  importSiteData: (jsonText: string) => { ok: boolean; error?: string };
  addBlog: (post: Omit<BlogPost, 'id'>) => string;
  updateBlog: (id: string, patch: Partial<BlogPost>) => void;
  deleteBlog: (id: string) => void;
  addService: (service: Omit<ServiceItem, 'id'>) => void;
  updateService: (id: string, patch: Partial<ServiceItem>) => void;
  deleteService: (id: string) => void;
  addTestimonial: (item: Omit<TestimonialItem, 'id'>) => void;
  updateTestimonial: (id: string, patch: Partial<TestimonialItem>) => void;
  deleteTestimonial: (id: string) => void;
  addFaq: (item: Omit<FaqItem, 'id'>) => void;
  updateFaq: (id: string, patch: Partial<FaqItem>) => void;
  deleteFaq: (id: string) => void;
  updatePackage: (id: string, patch: Partial<PackageItem>) => void;
  seoHealth: SeoHealthResult;
  resetScrollPopupSession: () => void;
  isPopupResetTick: number;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const SiteContext = createContext<SiteContextValue | null>(null);

function mergeCopy(saved: Partial<SiteCopy> | undefined): SiteCopy {
  const d = DEFAULT_SITE_DATA.copy;
  const p = saved || {};
  const arr = <T,>(v: unknown, fallback: T[]): T[] => (Array.isArray(v) ? (v as T[]) : fallback);
  const savedChatbot: Partial<ChatbotCopy> = p.chatbot || {};
  return {
    ...d,
    ...p,
    processSteps: arr(p.processSteps, d.processSteps),
    hireMeTrustPoints: arr(p.hireMeTrustPoints, d.hireMeTrustPoints),
    chatbot: {
      ...d.chatbot,
      ...savedChatbot,
      goalOptions: arr(savedChatbot.goalOptions, d.chatbot.goalOptions),
      budgetOptions: arr(savedChatbot.budgetOptions, d.chatbot.budgetOptions),
      locationOptions: arr(savedChatbot.locationOptions, d.chatbot.locationOptions),
    },
  };
}

function loadInitialData(): SiteData {
  try {
    let raw = localStorage.getItem(STORAGE_KEY);
    if (!raw && localStorage.getItem(ADMIN_SESSION_KEY) === 'active') {
      // One-time rescue: carry the admin's unpublished edits forward from older storage keys
      const legacy = LEGACY_STORAGE_KEYS.map((key) => localStorage.getItem(key)).find(Boolean);
      if (legacy) {
        raw = legacy;
        localStorage.setItem(STORAGE_KEY, legacy);
      }
    }
    if (!raw) return DEFAULT_SITE_DATA;
    const parsed = JSON.parse(raw) as Partial<SiteData>;
    if (!parsed.publishedAt) {
      // Legacy copies predate versioning; treat them as current so edits survive
      parsed.publishedAt = DEFAULT_SITE_DATA.publishedAt;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      } catch {
        // ignore storage quota errors
      }
    }
    // A newer published snapshot (shipped in the site code) always wins over this browser's copy
    if (parsed.publishedAt < DEFAULT_SITE_DATA.publishedAt) {
      return DEFAULT_SITE_DATA;
    }
    const parsedNav = parsed.nav;
    const parsedFooter = parsed.footer;
    return {
      ...DEFAULT_SITE_DATA,
      ...parsed,
      hero: { ...DEFAULT_SITE_DATA.hero, ...(parsed.hero || {}) },
      about: { ...DEFAULT_SITE_DATA.about, ...(parsed.about || {}) },
      contact: { ...DEFAULT_SITE_DATA.contact, ...(parsed.contact || {}) },
      seo: { ...DEFAULT_SITE_DATA.seo, ...(parsed.seo || {}) },
      popup: { ...DEFAULT_SITE_DATA.popup, ...(parsed.popup || {}) },
      footer: parsedFooter
        ? {
            ...DEFAULT_SITE_DATA.footer,
            ...parsedFooter,
            navItems: Array.isArray(parsedFooter.navItems)
              ? parsedFooter.navItems
              : DEFAULT_SITE_DATA.footer.navItems,
          }
        : DEFAULT_SITE_DATA.footer,
      nav: parsedNav
        ? {
            ...DEFAULT_SITE_DATA.nav,
            ...parsedNav,
            items: Array.isArray(parsedNav.items)
              ? parsedNav.items
              : DEFAULT_SITE_DATA.nav.items,
          }
        : DEFAULT_SITE_DATA.nav,
      copy: mergeCopy(parsed.copy),
      redirects: Array.isArray(parsed.redirects) ? parsed.redirects : DEFAULT_SITE_DATA.redirects,
    };
  } catch {
    return DEFAULT_SITE_DATA;
  }
}

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<SiteData>(loadInitialData);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isPopupResetTick, setIsPopupResetTick] = useState(0);

  const quotaWarnedRef = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage quota exceeded (usually large uploaded images): warn once per session
      if (!quotaWarnedRef.current) {
        quotaWarnedRef.current = true;
        setToastMessage(
          'Browser storage is full — recent changes may not persist. Remove an uploaded image to free space.'
        );
      }
    }
  }, [data]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const updateSiteData = useCallback((updater: (prev: SiteData) => SiteData) => {
    setData((prev) => updater(prev));
  }, []);

  const resetSiteData = useCallback(() => {
    setData(DEFAULT_SITE_DATA);
    localStorage.removeItem(STORAGE_KEY);
    showToast('Restored default Sourabh SEO content & settings.');
  }, [showToast]);

  const importSiteData = useCallback(
    (jsonText: string) => {
      try {
        const parsed = JSON.parse(jsonText) as Partial<SiteData>;
        if (!parsed || typeof parsed !== 'object' || !parsed.hero || !parsed.blogs) {
          return { ok: false, error: 'Invalid backup JSON: missing hero or blogs fields.' };
        }
        const parsedNav = parsed.nav;
        const parsedFooter = parsed.footer;
        setData({
          ...DEFAULT_SITE_DATA,
          ...parsed,
          hero: { ...DEFAULT_SITE_DATA.hero, ...parsed.hero },
          about: { ...DEFAULT_SITE_DATA.about, ...(parsed.about || {}) },
          contact: { ...DEFAULT_SITE_DATA.contact, ...(parsed.contact || {}) },
          seo: { ...DEFAULT_SITE_DATA.seo, ...(parsed.seo || {}) },
          popup: { ...DEFAULT_SITE_DATA.popup, ...(parsed.popup || {}) },
          footer: parsedFooter
            ? {
                ...DEFAULT_SITE_DATA.footer,
                ...parsedFooter,
                navItems: Array.isArray(parsedFooter.navItems)
                  ? parsedFooter.navItems
                  : DEFAULT_SITE_DATA.footer.navItems,
              }
            : DEFAULT_SITE_DATA.footer,
          nav: parsedNav
            ? {
                ...DEFAULT_SITE_DATA.nav,
                ...parsedNav,
                items: Array.isArray(parsedNav.items)
                  ? parsedNav.items
                  : DEFAULT_SITE_DATA.nav.items,
              }
            : DEFAULT_SITE_DATA.nav,
          copy: mergeCopy(parsed.copy),
          redirects: Array.isArray(parsed.redirects) ? parsed.redirects : DEFAULT_SITE_DATA.redirects,
        });
        showToast('Imported site backup successfully.');
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : 'Unable to parse JSON.' };
      }
    },
    [showToast]
  );

  const addBlog = useCallback(
    (post: Omit<BlogPost, 'id'>) => {
      const id = `blog-${Date.now()}`;
      setData((prev) => ({ ...prev, blogs: [{ ...post, id }, ...prev.blogs] }));
      showToast('New blog post published!');
      return id;
    },
    [showToast]
  );

  const updateBlog = useCallback(
    (id: string, patch: Partial<BlogPost>) => {
      setData((prev) => ({
        ...prev,
        blogs: prev.blogs.map((b) => (b.id === id ? { ...b, ...patch } : b)),
      }));
      showToast('Blog post updated.');
    },
    [showToast]
  );

  const deleteBlog = useCallback(
    (id: string) => {
      setData((prev) => ({ ...prev, blogs: prev.blogs.filter((b) => b.id !== id) }));
      showToast('Blog post deleted.');
    },
    [showToast]
  );

  const addService = useCallback(
    (service: Omit<ServiceItem, 'id'>) => {
      setData((prev) => ({
        ...prev,
        services: [...prev.services, { ...service, id: `srv-${Date.now()}` }],
      }));
      showToast('Service added.');
    },
    [showToast]
  );

  const updateService = useCallback(
    (id: string, patch: Partial<ServiceItem>) => {
      setData((prev) => ({
        ...prev,
        services: prev.services.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      }));
      showToast('Service updated.');
    },
    [showToast]
  );

  const deleteService = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        services: prev.services.filter((s) => s.id !== id),
      }));
      showToast('Service deleted.');
    },
    [showToast]
  );

  const addTestimonial = useCallback(
    (item: Omit<TestimonialItem, 'id'>) => {
      setData((prev) => ({
        ...prev,
        testimonials: [...prev.testimonials, { ...item, id: `test-${Date.now()}` }],
      }));
      showToast('Testimonial added.');
    },
    [showToast]
  );

  const updateTestimonial = useCallback(
    (id: string, patch: Partial<TestimonialItem>) => {
      setData((prev) => ({
        ...prev,
        testimonials: prev.testimonials.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      }));
      showToast('Testimonial updated.');
    },
    [showToast]
  );

  const deleteTestimonial = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        testimonials: prev.testimonials.filter((t) => t.id !== id),
      }));
      showToast('Testimonial deleted.');
    },
    [showToast]
  );

  const addFaq = useCallback(
    (item: Omit<FaqItem, 'id'>) => {
      setData((prev) => ({ ...prev, faqs: [...prev.faqs, { ...item, id: `faq-${Date.now()}` }] }));
      showToast('FAQ added.');
    },
    [showToast]
  );

  const updateFaq = useCallback(
    (id: string, patch: Partial<FaqItem>) => {
      setData((prev) => ({
        ...prev,
        faqs: prev.faqs.map((f) => (f.id === id ? { ...f, ...patch } : f)),
      }));
      showToast('FAQ updated.');
    },
    [showToast]
  );

  const deleteFaq = useCallback(
    (id: string) => {
      setData((prev) => ({ ...prev, faqs: prev.faqs.filter((f) => f.id !== id) }));
      showToast('FAQ deleted.');
    },
    [showToast]
  );

  const updatePackage = useCallback(
    (id: string, patch: Partial<PackageItem>) => {
      setData((prev) => ({
        ...prev,
        packages: prev.packages.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      }));
      showToast('Package updated.');
    },
    [showToast]
  );

  const resetScrollPopupSession = useCallback(() => {
    sessionStorage.removeItem(POPUP_DISMISSED_KEY);
    setIsPopupResetTick((n) => n + 1);
    showToast('Scroll popup reset! Scroll past 50% on any page to test it.');
  }, [showToast]);

  const seoHealth = useMemo<SeoHealthResult>(() => {
    const checks: SeoHealthResult['checks'] = [];
    let score = 0;

    const titleLen = data.seo.defaultTitle.trim().length;
    if (titleLen >= 40 && titleLen <= 65) {
      score += 18;
      checks.push({
        id: 'title',
        label: 'Global SEO Title Length',
        status: 'pass',
        detail: `${titleLen} characters (ideal: 40–65).`,
      });
    } else {
      score += 8;
      checks.push({
        id: 'title',
        label: 'Global SEO Title Length',
        status: 'warn',
        detail: `${titleLen} characters. Aim for 40–65 characters.`,
      });
    }

    const descLen = data.seo.defaultMetaDescription.trim().length;
    if (descLen >= 120 && descLen <= 165) {
      score += 18;
      checks.push({
        id: 'desc',
        label: 'Meta Description Length',
        status: 'pass',
        detail: `${descLen} characters (ideal: 120–165).`,
      });
    } else {
      score += 8;
      checks.push({
        id: 'desc',
        label: 'Meta Description Length',
        status: 'warn',
        detail: `${descLen} characters. Aim for 120–165 characters.`,
      });
    }

    const hasDelhi =
      data.seo.defaultTitle.toLowerCase().includes('delhi') &&
      data.seo.defaultMetaDescription.toLowerCase().includes('delhi');
    if (hasDelhi) {
      score += 14;
      checks.push({
        id: 'delhi',
        label: 'Delhi Local Positioning',
        status: 'pass',
        detail: '"Delhi" appears in both default Title and Meta Description.',
      });
    } else {
      score += 5;
      checks.push({
        id: 'delhi',
        label: 'Delhi Local Positioning',
        status: 'warn',
        detail: 'Add "Delhi" to both Title and Meta Description for local relevance.',
      });
    }

    if (data.seo.schemaEnabled) {
      score += 14;
      checks.push({
        id: 'schema',
        label: 'JSON-LD Structured Data',
        status: 'pass',
        detail: `${data.seo.schemaBusinessType} + FAQPage schema enabled.`,
      });
    } else {
      checks.push({
        id: 'schema',
        label: 'JSON-LD Structured Data',
        status: 'fail',
        detail: 'Structured data is disabled in Global SEO settings.',
      });
    }

    if (data.seo.robotsIndex && data.seo.robotsFollow) {
      score += 10;
      checks.push({
        id: 'robots',
        label: 'Indexability (Robots)',
        status: 'pass',
        detail: 'Site set to index, follow.',
      });
    } else {
      checks.push({
        id: 'robots',
        label: 'Indexability (Robots)',
        status: 'warn',
        detail: 'Robots directive currently restricts indexing or following.',
      });
    }

    const blogsWithMeta = data.blogs.filter(
      (b) => b.metaDescription.trim().length >= 90 && b.focusKeyword.trim().length > 0 && b.imageAlt.trim().length > 0
    ).length;
    if (data.blogs.length > 0 && blogsWithMeta === data.blogs.length) {
      score += 14;
      checks.push({
        id: 'blogs',
        label: 'Blog Post SEO Completeness',
        status: 'pass',
        detail: `All ${data.blogs.length} blog posts include meta descriptions, focus keywords & alt text.`,
      });
    } else {
      score += 7;
      checks.push({
        id: 'blogs',
        label: 'Blog Post SEO Completeness',
        status: 'warn',
        detail: `${blogsWithMeta}/${data.blogs.length} posts have complete SEO fields.`,
      });
    }

    const isPlaceholderDomain = data.seo.baseUrl.includes('.example');
    if (!isPlaceholderDomain && data.seo.googleVerification.trim().length > 0) {
      score += 12;
      checks.push({
        id: 'verify',
        label: 'Live Domain & Search Console Verification',
        status: 'pass',
        detail: 'Canonical domain and verification meta tag configured.',
      });
    } else {
      score += 6;
      checks.push({
        id: 'verify',
        label: 'Live Domain & Search Console Verification',
        status: 'warn',
        detail: 'Replace placeholder canonical domain & add Search Console verification token before launch.',
      });
    }

    return { score: Math.min(100, score), checks };
  }, [data]);

  const value = useMemo(
    () => ({
      data,
      updateSiteData,
      resetSiteData,
      importSiteData,
      addBlog,
      updateBlog,
      deleteBlog,
      addService,
      updateService,
      deleteService,
      addTestimonial,
      updateTestimonial,
      deleteTestimonial,
      addFaq,
      updateFaq,
      deleteFaq,
      updatePackage,
      seoHealth,
      resetScrollPopupSession,
      isPopupResetTick,
      toastMessage,
      showToast,
    }),
    [
      data,
      updateSiteData,
      resetSiteData,
      importSiteData,
      addBlog,
      updateBlog,
      deleteBlog,
      addService,
      updateService,
      deleteService,
      addTestimonial,
      updateTestimonial,
      deleteTestimonial,
      addFaq,
      updateFaq,
      deleteFaq,
      updatePackage,
      seoHealth,
      resetScrollPopupSession,
      isPopupResetTick,
      toastMessage,
      showToast,
    ]
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}
