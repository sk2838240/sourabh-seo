import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Sparkles, Wrench } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { SeoAuditTool } from '../components/tools/SeoAuditTool';

const FAQS: { q: string; a: string }[] = [
  {
    q: 'What is a free SEO audit tool?',
    a: 'A free SEO audit tool scans a page and reports its on-page health: title and meta description lengths, single H1, canonical, indexability, mobile viewport, Open Graph and Twitter tags, structured data, image alt text, internal links, and page weight. This one scores all 16 signals out of 100 and lists what to fix first — instantly, with no signup.',
  },
  {
    q: 'Is this SEO audit tool really free?',
    a: 'Yes. There is no signup, no paywall, no email wall, and no limit on audits. Everything runs in your browser, and the page you audit is only fetched to read its HTML — nothing is stored or shared.',
  },
  {
    q: 'What does the free SEO audit check?',
    a: 'Sixteen on-page signals: HTTPS, title tag, meta description, single H1, heading structure, canonical URL, noindex blocking, mobile viewport, language attribute, favicon, Open Graph tags, Twitter card, JSON-LD structured data, image alt coverage, internal linking, and HTML weight. Each gets a pass, warning, or fail with a plain-language explanation.',
  },
  {
    q: 'Why could the tool not load my URL?',
    a: 'Some websites block cross-origin requests and public reader proxies, especially with strict bot protection. When that happens the tool offers a paste fallback: view your page source, copy it, and paste it in to audit the exact HTML. Auditing a page on your own domain where this tool is installed always fetches directly.',
  },
  {
    q: 'How is this different from a professional SEO audit?',
    a: 'This tool covers automated on-page basics in seconds. A professional audit adds content quality review, backlink and competitor analysis, Core Web Vitals field data from Search Console, indexing diagnostics, keyword mapping, and a prioritized 90-day roadmap — the work behind a hire-me engagement, not a widget.',
  },
];

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
};

const STEPS = [
  {
    title: 'Enter any URL',
    body: 'Paste your own page or a competitor\'s. The tool fetches the HTML (through a public reader when a site blocks direct requests) and parses it locally.',
  },
  {
    title: 'Get the score instantly',
    body: 'Sixteen on-page signals are checked in about a second: title, meta, headings, schema, social tags, alt text, links, and more — scored out of 100.',
  },
  {
    title: 'Fix what matters',
    body: 'Every warning and failure comes with a plain-language explanation. Fix the "fix these first" list, then re-run to watch the score climb.',
  },
];

export function SeoAuditToolPage() {
  return (
    <div className="pt-28 sm:pt-32 pb-20 px-4 sm:px-6 min-h-screen">
      <SeoHead
        title="Free SEO Audit Tool: Instant Website Checker"
        description="Free SEO audit tool. Enter any URL for an instant on-page check: title, meta, headings, schema, mobile tags, and 16 signals with a score and fix list. No signup."
        keywords="free seo audit tool, seo audit tool free, website seo checker, free seo checker, seo analyzer tool, on page seo checker, free website audit"
        canonicalPath="/tool/free-seo-audit-tool"
        jsonLd={faqSchema}
      />

      <div className="max-w-4xl mx-auto">
        {/* Hero */}
        <div className="max-w-2xl mx-auto text-center mb-12">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sage-mist text-sage-deep text-xs font-semibold mb-4">
            <Wrench className="w-3.5 h-3.5" />
            Free Online Tool
          </span>
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-forest leading-tight">
            Free SEO Audit Tool
          </h1>
          <p className="text-stone mt-4 text-base leading-relaxed">
            Enter any URL and get an instant, scored on-page SEO audit: title and meta health, single H1, canonical,
            schema, social tags, alt text, internal links, and more — 16 signals, a /100 score, and a prioritized
            fix list. Free website audit, no signup, everything runs privately in your browser.
          </p>
        </div>

        {/* Tool */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-[2.25rem] clay-card-static p-6 sm:p-8 mb-14"
        >
          <SeoAuditTool />
        </motion.div>

        {/* How to use */}
        <section className="mb-14">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest mb-6 text-center">
            How to use the free SEO audit tool
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {STEPS.map((step, i) => (
              <div key={step.title} className="rounded-[2rem] clay-card-static p-6">
                <div className="w-10 h-10 rounded-full bg-sage text-white flex items-center justify-center font-display font-bold mb-3">
                  {i + 1}
                </div>
                <h3 className="font-display font-bold text-base text-forest mb-1.5">{step.title}</h3>
                <p className="text-sm text-stone leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* What it can and cannot tell you */}
        <section className="mb-14 rounded-[2.25rem] clay-card-static p-6 sm:p-8">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest mb-4">
            What a free on-page audit can (and can't) tell you
          </h2>
          <p className="text-sm text-stone leading-relaxed mb-4 max-w-3xl">
            Most ranking problems are unglamorous: a title truncated at 60 pixels-worth of characters, two H1 tags
            fighting each other, an orphaned page with no internal links, a stale noindex left over from a staging
            site. A free SEO checker like this one catches all of it in seconds — and it is honest about its limits.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="rounded-[1.5rem] bg-sage-mist/60 p-5">
              <h3 className="font-display font-bold text-sm text-forest mb-2.5">What this audit covers</h3>
              <ul className="space-y-1.5">
                {[
                  'Title, meta description, and heading hierarchy',
                  'Canonical, noindex, viewport, and lang signals',
                  'Open Graph, Twitter cards, and JSON-LD schema',
                  'Image alt coverage, internal links, HTML weight',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-forest">
                    <span className="w-1.5 h-1.5 rounded-full bg-sage mt-1.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-[1.5rem] bg-oat/60 p-5">
              <h3 className="font-display font-bold text-sm text-forest mb-2.5">What needs a professional audit</h3>
              <ul className="space-y-1.5">
                {[
                  'Content quality, intent match, and E-E-A-T signals',
                  'Backlink profile, competitor gaps, and keyword mapping',
                  'Core Web Vitals field data and indexing diagnostics',
                  'A prioritized 90-day roadmap tied to revenue goals',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-forest">
                    <span className="w-1.5 h-1.5 rounded-full bg-terra mt-1.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="text-sm text-stone leading-relaxed mt-5 max-w-3xl">
            Use the score as a pulse check, not a diagnosis. When the free audit is green but rankings still move for
            the wrong reasons, that is usually a content, authority, or intent problem — the territory of a full
            technical SEO engagement.
          </p>
        </section>

        {/* FAQ */}
        <section className="mb-14">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest mb-6 text-center">
            Free SEO audit tool questions, answered
          </h2>
          <div className="space-y-3">
            {FAQS.map((f) => (
              <details key={f.q} className="group rounded-[1.75rem] clay-card-static px-6 py-4">
                <summary className="flex items-center justify-between gap-3 cursor-pointer list-none font-display font-bold text-forest text-sm sm:text-base">
                  {f.q}
                  <span className="text-sage text-xl leading-none group-open:rotate-45 transition-transform shrink-0">
                    +
                  </span>
                </summary>
                <p className="text-sm text-stone leading-relaxed mt-3">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA */}
        <div className="rounded-[2.5rem] bg-sage-mist border border-sage/15 p-8 sm:p-10 text-center max-w-3xl mx-auto">
          <Sparkles className="w-6 h-6 text-sage mx-auto mb-3" />
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest">
            Score is green but rankings are stuck?
          </h2>
          <p className="text-sm text-stone mt-3 max-w-xl mx-auto">
            On-page basics are the floor, not the ceiling. I run full technical audits with content, backlink, and
            competitor analysis — and a 90-day roadmap you can actually execute.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/hire-me"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full clay-btn-primary text-white text-sm font-semibold"
            >
              Hire Me for Your Project
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/tools"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full clay-btn-secondary text-forest text-sm font-semibold"
            >
              <ArrowLeft className="w-4 h-4" />
              All Free Tools
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}