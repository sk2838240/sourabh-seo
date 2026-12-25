export interface StatItem {
  id: string;
  value: string;
  label: string;
  note: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  shortDesc: string;
  icon: 'search' | 'map-pin' | 'sparkles' | 'wrench' | 'file-text' | 'shield-check' | 'trending-up' | 'link';
  highlights: string[];
}

export interface BlogSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: string;
}

export interface BlogSource {
  label: string;
  url: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  focusKeyword: string;
  canonicalUrl: string;
  category: 'Google Updates' | 'Technical SEO' | 'Local SEO' | 'AI Search' | 'Content Strategy';
  date: string;
  updatedDate: string;
  readTime: string;
  author: string;
  featured: boolean;
  image: string;
  imageAlt: string;
  excerpt: string;
  sections: BlogSection[];
  sources: BlogSource[];
  tags: string[];
  status?: 'published' | 'draft';
  scheduledDate?: string;
  metaKeywords?: string;
}

export interface RedirectRule {
  id: string;
  from: string;
  to: string;
  permanent: boolean;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  company: string;
  quote: string;
  metric: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface PackageItem {
  id: string;
  name: string;
  price: string;
  cadence: string;
  tagline: string;
  popular: boolean;
  features: string[];
}

export interface ContactInfo {
  email: string;
  phoneDisplay: string;
  phoneHref: string;
  whatsappNumber: string;
  whatsappDefaultText: string;
  formSubmitEmail: string;
  location: string;
  availability: string;
  linkedinUrl: string;
}

export interface GlobalSeoSettings {
  siteName: string;
  titleTemplate: string;
  defaultTitle: string;
  defaultMetaDescription: string;
  metaKeywords: string;
  baseUrl: string;
  ogImage: string;
  twitterHandle: string;
  robotsIndex: boolean;
  robotsFollow: boolean;
  googleVerification: string;
  ga4MeasurementId: string;
  bingVerification: string;
  schemaEnabled: boolean;
  schemaBusinessType: 'Person' | 'ProfessionalService' | 'LocalBusiness';
  schemaAreaServed: string;
  schemaLocality: string;
  schemaRegion: string;
  schemaCountry: string;
}

export interface PopupSettings {
  enabled: boolean;
  scrollPercent: number;
  delaySeconds: number;
  message: string;
  subMessage: string;
  buttonLabel: string;
}

export interface ProcessStep {
  id: string;
  title: string;
  desc: string;
}

export interface TrustPoint {
  id: string;
  title: string;
  desc: string;
}

export interface ChatbotCopy {
  headerTitle: string;
  headerSubtitle: string;
  welcome: string;
  askName: string;
  restartIntro: string;
  askBusiness: string;
  askLocation: string;
  askGoal: string;
  askBudget: string;
  askEmail: string;
  askPhone: string;
  confirmTemplate: string;
  successTemplate: string;
  sendButton: string;
  whatsappButton: string;
  goalOptions: string[];
  budgetOptions: string[];
  locationOptions: string[];
}

export interface SiteCopy {
  servicesHeading: string;
  servicesSubtext: string;
  processHeading: string;
  processSteps: ProcessStep[];
  blogsHeading: string;
  testimonialsHeading: string;
  testimonialsBadge: string;
  faqsHeading: string;
  finalCtaHeading: string;
  finalCtaText: string;
  contactHeading: string;
  contactTopics: string[];
  hireMeHeading: string;
  hireMeTrustPoints: TrustPoint[];
  hireMeBriefHeading: string;
  blogsPageHeading: string;
  blogCategories: string[];
  blogSidebarCtaHeading: string;
  blogSidebarCtaText: string;
  blogSidebarCtaButton: string;
  chatbot: ChatbotCopy;
}

export interface HeroContent {
  badge: string;
  headlineLine1: string;
  headlineAccent: string;
  headlineLine2: string;
  subheadline: string;
  primaryCta: string;
  secondaryCta: string;
  portraitImage: string;
  portraitAlt: string;
  floatingBadgeTop: string;
  floatingBadgeBottom: string;
}

export interface AboutContent {
  badge: string;
  heading: string;
  paragraphs: string[];
  image: string;
  imageAlt: string;
  credentialsPlaceholder: string[];
}

export interface NavItem {
  id: string;
  label: string;
  path: string;
}

export interface SiteNav {
  brandSubtext: string;
  items: NavItem[];
}

export interface SiteFooter {
  brandSubtext: string;
  tagline: string;
  note: string;
  copyright: string;
  navItems: NavItem[];
}

export interface SiteData {
  publishedAt: string;
  hero: HeroContent;
  about: AboutContent;
  stats: StatItem[];
  services: ServiceItem[];
  packages: PackageItem[];
  blogs: BlogPost[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  contact: ContactInfo;
  seo: GlobalSeoSettings;
  popup: PopupSettings;
  nav: SiteNav;
  footer: SiteFooter;
  copy: SiteCopy;
  redirects: RedirectRule[];
}
