import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  BarChart3,
  Link2,
  Target,
  Puzzle,
  TrendingUp,
  HelpCircle,
  MessagesSquare,
  Bug,
  Gauge,
  Timer,
  Zap,
  MousePointerClick,
  Video,
  ExternalLink,
  Wrench,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { SerpPreviewer } from '../components/tools/SerpPreviewer';
import { HtmlAnalyzer } from '../components/tools/HtmlAnalyzer';
import { KeywordDensity } from '../components/tools/KeywordDensity';
import { RobotsAnalyzer } from '../components/tools/RobotsAnalyzer';
import { SchemaGenerator } from '../components/tools/SchemaGenerator';
import { QuickUtilities } from '../components/tools/QuickUtilities';

interface ToolItem {
  name: string;
  url: string;
  pricing: 'Free' | 'Freemium' | 'Paid';
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface ToolCategory {
  title: string;
  blurb: string;
  tools: ToolItem[];
}

const CATEGORIES: ToolCategory[] = [
  {
    title: 'Keyword Research & Rankings',
    blurb: 'Where demand, rankings, and competitor gaps get measured before a single page is written.',
    tools: [
      {
        name: 'Google Search Console',
        url: 'https://search.google.com/search-console',
        pricing: 'Free',
        desc: 'Official clicks, queries, indexing coverage, and Core Web Vitals data straight from Google.',
        icon: Search,
      },
      {
        name: 'Semrush',
        url: 'https://www.semrush.com',
        pricing: 'Freemium',
        desc: 'Keyword research, competitor gap analysis, position tracking, and full site audits.',
        icon: BarChart3,
      },
      {
        name: 'Ahrefs',
        url: 'https://ahrefs.com',
        pricing: 'Paid',
        desc: 'The backlink index I trust for link prospecting, content gaps, and rank tracking.',
        icon: Link2,
      },
      {
        name: 'Google Keyword Planner',
        url: 'https://ads.google.com/home/tools/keyword-planner/',
        pricing: 'Free',
        desc: 'Search volume ranges for validating keyword demand before building new pages.',
        icon: Target,
      },
      {
        name: 'SEOQuake',
        url: 'https://www.seoquake.com',
        pricing: 'Free',
        desc: 'Browser extension that overlays SERP metrics right inside Google search results.',
        icon: Puzzle,
      },
      {
        name: 'Google Trends',
        url: 'https://trends.google.com',
        pricing: 'Free',
        desc: 'Demand direction and seasonality for topics, brands, and local search interest.',
        icon: TrendingUp,
      },
      {
        name: 'AlsoAsked',
        url: 'https://alsoasked.com',
        pricing: 'Freemium',
        desc: 'Maps People Also Ask trees so one article can cover every related question.',
        icon: HelpCircle,
      },
      {
        name: 'AnswerThePublic',
        url: 'https://answerthepublic.com',
        pricing: 'Freemium',
        desc: 'Question and preposition mining for content ideas, FAQs, and heading structure.',
        icon: MessagesSquare,
      },
    ],
  },
  {
    title: 'Crawling & Technical Audits',
    blurb: 'Finding broken links, duplicates, redirects, and schema issues before Google does.',
    tools: [
      {
        name: 'Screaming Frog',
        url: 'https://www.screamingfrog.co.uk/seo-spider/',
        pricing: 'Freemium',
        desc: 'My desktop crawler for technical audits: status codes, metadata, redirects, and schema.',
        icon: Bug,
      },
    ],
  },
  {
    title: 'Performance & User Experience',
    blurb: 'Core Web Vitals and page-speed work that keeps rankings stable after every update.',
    tools: [
      {
        name: 'PageSpeed Insights',
        url: 'https://pagespeed.web.dev',
        pricing: 'Free',
        desc: 'Field and lab Core Web Vitals reports that I share directly with clients.',
        icon: Gauge,
      },
      {
        name: 'GTmetrix',
        url: 'https://gtmetrix.com',
        pricing: 'Freemium',
        desc: 'Waterfall analysis and real-Chrome tests for deeper page speed investigations.',
        icon: Timer,
      },
      {
        name: 'Lighthouse (Chrome DevTools)',
        url: 'https://developer.chrome.com/docs/lighthouse',
        pricing: 'Free',
        desc: 'Quick on-the-spot audits of performance, SEO, and accessibility in any tab.',
        icon: Zap,
      },
    ],
  },
  {
    title: 'Analytics & Visitor Behavior',
    blurb: 'What actually happens after the click: conversions, heatmaps, and session recordings.',
    tools: [
      {
        name: 'GA4',
        url: 'https://analytics.google.com',
        pricing: 'Free',
        desc: 'Traffic, engagement, and conversion tracking across the whole website.',
        icon: MousePointerClick,
      },
      {
        name: 'Microsoft Clarity',
        url: 'https://clarity.microsoft.com',
        pricing: 'Free',
        desc: 'Heatmaps and session recordings that show how visitors really use each page.',
        icon: Video,
      },
    ],
  },
];

const pricingStyles: Record<ToolItem['pricing'], string> = {
  Free: 'bg-sage-mist text-sage-deep',
  Freemium: 'bg-oat text-stone',
  Paid: 'bg-terra-soft text-[#a04120]',
};

function FreeToolCard({
  title,
  desc,
  children,
}: {
  title: string;
  desc: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[2.25rem] clay-card-static p-6 sm:p-8">
      <div className="mb-5">
        <h3 className="font-display font-bold text-xl sm:text-2xl text-forest">{title}</h3>
        <p className="text-sm text-stone mt-1.5 max-w-2xl">{desc}</p>
      </div>
      {children}
    </div>
  );
}

export function ToolsPage() {
  return (
    <div className="pt-28 sm:pt-32 pb-20 px-4 sm:px-6 min-h-screen">
      <SeoHead
        title="Free SEO Tools I Built & My Working Stack"
        description="Seven free SEO tools built from scratch by Sourabh: bulk URL opener, SERP snippet previewer, HTML analyzer, schema generator, keyword density checker and more, plus the professional stack behind every engagement."
        keywords="free seo tools, seo tools i built, online seo tools, bulk url opener, serp preview tool, schema generator, keyword density checker, robots txt analyzer"
        canonicalPath="/tools"
      />

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="max-w-2xl mx-auto text-center mb-14">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sage-mist text-sage-deep text-xs font-semibold mb-4">
            <Wrench className="w-3.5 h-3.5" />
            Free Tools & My Stack
          </span>
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-forest leading-tight">
            Free SEO Tools I Built & My Working Stack
          </h1>
          <p className="text-stone mt-4 text-base leading-relaxed">
            Start with seven browser-based SEO tools I designed and built from scratch: free, private, and usable on
            any project. Below them, the exact professional stack every client engagement of mine runs on.
          </p>
        </div>

        {/* Tools I Built (free, browser-based) */}
        <section className="mb-16">
          <div className="mb-8 text-center max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-terra-soft text-[#a04120] text-xs font-semibold mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              Free & Open to Everyone
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-forest leading-tight">
              Tools I Built
            </h2>
            <p className="text-stone mt-3 text-base leading-relaxed">
              Every tool here is designed and built by me, from scratch. They run entirely in your browser: no
              signup, no paywall, nothing uploaded. Bookmark your favorites and use them on any project.
            </p>
          </div>

          <div className="space-y-6">
            <div className="rounded-[2.25rem] clay-card-static p-6 sm:p-8 border-2 border-sage/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="inline-block text-[10px] font-bold px-2.5 py-1 rounded-full bg-terra-soft text-[#a04120] mb-2">
                  New Tool
                </span>
                <h3 className="font-display font-bold text-xl sm:text-2xl text-forest">Bulk URL Opener</h3>
                <p className="text-sm text-stone mt-1.5 max-w-xl">
                  Paste a list of URLs and open them all in bulk in new tabs. Free online bulk url opener with no
                  extension download needed.
                </p>
              </div>
              <Link
                to="/tool/bulk-url-opener"
                className="px-6 py-3 rounded-full clay-btn-primary text-white text-sm font-semibold inline-flex items-center gap-2 shrink-0 self-start sm:self-auto"
              >
                Open the Tool
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="rounded-[2.25rem] clay-card-static p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display font-bold text-xl sm:text-2xl text-forest">OG Tags Generator</h3>
                <p className="text-sm text-stone mt-1.5 max-w-xl">
                  Build Open Graph and Twitter card meta tags with a live social preview. Free og tag generator that
                  runs entirely in your browser.
                </p>
              </div>
              <Link
                to="/tool/og-tags-generator"
                className="px-6 py-3 rounded-full clay-btn-primary text-white text-sm font-semibold inline-flex items-center gap-2 shrink-0 self-start sm:self-auto"
              >
                Open the Tool
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="rounded-[2.25rem] clay-card-static p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display font-bold text-xl sm:text-2xl text-forest">
                  Keyword Cannibalization Checker
                </h3>
                <p className="text-sm text-stone mt-1.5 max-w-xl">
                  Upload a Search Console CSV to find keywords where your own pages compete against each other.
                  Processed privately in your browser, never uploaded.
                </p>
              </div>
              <Link
                to="/tool/keyword-cannibalization-checker"
                className="px-6 py-3 rounded-full clay-btn-primary text-white text-sm font-semibold inline-flex items-center gap-2 shrink-0 self-start sm:self-auto"
              >
                Open the Tool
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="rounded-[2.25rem] clay-card-static p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display font-bold text-xl sm:text-2xl text-forest">Hreflang Tag Generator</h3>
                <p className="text-sm text-stone mt-1.5 max-w-xl">
                  Generate validated hreflang alternate language tags with x-default support for multilingual sites.
                  Copy-ready output in one click.
                </p>
              </div>
              <Link
                to="/tool/hreflang-tag-generator"
                className="px-6 py-3 rounded-full clay-btn-primary text-white text-sm font-semibold inline-flex items-center gap-2 shrink-0 self-start sm:self-auto"
              >
                Open the Tool
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="rounded-[2.25rem] clay-card-static p-6 sm:p-8 border-2 border-sage/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="inline-block text-[10px] font-bold px-2.5 py-1 rounded-full bg-terra-soft text-[#a04120] mb-2">
                  New Tool
                </span>
                <h3 className="font-display font-bold text-xl sm:text-2xl text-forest">Free SEO Audit Tool</h3>
                <p className="text-sm text-stone mt-1.5 max-w-xl">
                  Enter any URL for an instant on-page SEO audit: 16 checks, a /100 score, and a prioritized fix list.
                  No signup, runs in your browser.
                </p>
              </div>
              <Link
                to="/tool/free-seo-audit-tool"
                className="px-6 py-3 rounded-full clay-btn-primary text-white text-sm font-semibold inline-flex items-center gap-2 shrink-0 self-start sm:self-auto"
              >
                Run a Free Audit
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <FreeToolCard
              title="SERP Snippet Previewer"
              desc="See exactly how your title and meta description will look in Google search results, on both desktop and mobile."
            >
              <SerpPreviewer />
            </FreeToolCard>

            <FreeToolCard
              title="On-Page SEO HTML Analyzer"
              desc="Paste any page's HTML and get an instant audit of title, meta, headings, schema, alt text, links, and more."
            >
              <HtmlAnalyzer />
            </FreeToolCard>

            <FreeToolCard
              title="Keyword Density & Readability"
              desc="Check keyword density, Flesch reading ease, and sentence length for any article or page draft."
            >
              <KeywordDensity />
            </FreeToolCard>

            <FreeToolCard
              title="robots.txt Analyzer"
              desc="Validate your robots.txt and catch mistakes that block crawlers or hide your sitemap."
            >
              <RobotsAnalyzer />
            </FreeToolCard>

            <FreeToolCard
              title="JSON-LD Schema Generator"
              desc="Build LocalBusiness, Person, Article, or FAQPage structured data without writing JSON by hand."
            >
              <SchemaGenerator />
            </FreeToolCard>

            <FreeToolCard
              title="Quick Utilities"
              desc="A slug generator plus live title and meta description length checkers in one place."
            >
              <QuickUtilities />
            </FreeToolCard>
          </div>
        </section>

        {/* My Working Stack */}
        <section className="mb-10">
          <div className="max-w-2xl">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest">My Working Stack</h2>
            <p className="text-sm text-stone mt-1.5 leading-relaxed">
              Every engagement runs on this stack. No mystery tools, no vanity dashboards: each one earns its place by
              answering a real question about rankings, technical health, speed, or visitor behavior.
            </p>
          </div>
        </section>

        {/* Categories */}
        <div className="space-y-14">
          {CATEGORIES.map((cat) => (
            <section key={cat.title}>
              <div className="mb-6">
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest">{cat.title}</h2>
                <p className="text-sm text-stone mt-1.5 max-w-2xl">{cat.blurb}</p>
              </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {cat.tools.map((tool, idx) => {
                  const Icon = tool.icon;
                  return (
                    <motion.a
                      key={tool.name}
                      href={tool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: '-40px' }}
                      transition={{ delay: idx * 0.04, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      className="rounded-[2rem] clay-card-static p-6 flex flex-col gap-3 group hover:-translate-y-1 transition-transform"
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-11 h-11 rounded-2xl bg-sage-mist flex items-center justify-center text-sage">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${pricingStyles[tool.pricing]}`}
                        >
                          {tool.pricing}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-lg text-forest flex items-center gap-1.5">
                        {tool.name}
                        <ExternalLink className="w-3.5 h-3.5 text-stone opacity-0 group-hover:opacity-100 transition-opacity" />
                      </h3>
                      <p className="text-sm text-stone leading-relaxed">{tool.desc}</p>
                    </motion.a>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-16 rounded-[2.5rem] bg-sage-mist border border-sage/15 p-8 sm:p-10 text-center max-w-3xl mx-auto">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest">
            Want this stack applied to your website?
          </h2>
          <p className="text-sm text-stone mt-3 max-w-xl mx-auto">
            I run audits, local SEO, and algorithm-recovery work with exactly these tools. Tell me where your rankings
            are stuck and I will show you the fix.
          </p>
          <Link
            to="/hire-me"
            className="mt-6 inline-flex items-center gap-2 px-7 py-3.5 rounded-full clay-btn-primary text-white text-sm font-semibold"
          >
            Hire Me for Your Project
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}