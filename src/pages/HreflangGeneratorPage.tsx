import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Sparkles, Wrench } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { HreflangGenerator } from '../components/tools/HreflangGenerator';

const FAQS: { q: string; a: string }[] = [
  {
    q: 'What is a hreflang tag?',
    a: 'A hreflang tag is a link element in your page head that tells search engines which language and regional version of a page exists, and how all versions relate to each other. It helps Google serve the right language to the right country and prevents duplicate-content penalties across translated pages.',
  },
  {
    q: 'How do I implement hreflang tags correctly?',
    a: 'Put the same complete set of alternate tags on every language version of the page (including a self-referencing tag), use ISO language codes with optional ISO region codes (en, en-US, pt-BR), and point each tag at the exact alternate URL. Alternatively, declare hreflang in an XML sitemap, which is often easier to maintain at scale.',
  },
  {
    q: 'What is x-default in hreflang?',
    a: 'x-default is the fallback hreflang value for users whose language or region does not match any listed version — typically a language selector page or your default locale. Google recommends it for international sites; this generator adds it automatically with a URL of your choice.',
  },
  {
    q: 'Is this hreflang tag generator free?',
    a: 'Yes, completely free with no signup. It runs entirely in your browser, validates your language and region codes as you type, warns about duplicates, and copies the full tag block in one click.',
  },
  {
    q: 'Can I use hreflang in an XML sitemap instead of head tags?',
    a: 'Yes. Google accepts hreflang declarations in three places: HTTP headers, HTML link tags, and XML sitemaps. The sitemap method scales best for large sites. The tags this generator produces match the sitemap values exactly, so you can use either method or both.',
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
    title: 'Add your language versions',
    body: 'One row per locale: language code (en, hi, pt), optional region code (US, IN, GB), and the exact page URL for that version.',
  },
  {
    title: 'Review validation and x-default',
    body: 'Codes are validated live and duplicates flagged. Toggle x-default to add the fallback version for unmatched regions.',
  },
  {
    title: 'Copy tags into every page',
    body: 'Paste the generated link tags into the head of every language version — the same complete set on all of them, self-references included.',
  },
];

export function HreflangGeneratorPage() {
  return (
    <div className="pt-28 sm:pt-32 pb-20 px-4 sm:px-6 min-h-screen">
      <SeoHead
        title="Hreflang Tag Generator: Free Alternate Language Tags"
        description="Free hreflang tag generator. Build correct hreflang alternate language tags with x-default support and code validation. Runs in your browser, no signup."
        keywords="hreflang tag generator, hreflang tags, hreflang implementation, alternate language tags generator, x-default hreflang, hreflang checker, multilingual seo tags"
        canonicalPath="/tool/hreflang-tag-generator"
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
            Hreflang Tag Generator
          </h1>
          <p className="text-stone mt-4 text-base leading-relaxed">
            Build correct hreflang tags for every language and region version of your site in seconds. This free
            hreflang tag generator validates ISO codes, flags duplicates, adds x-default automatically, and gives you
            a copy-ready tag block — all processed privately in your browser.
          </p>
        </div>

        {/* Tool */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-[2.25rem] clay-card-static p-6 sm:p-8 mb-14"
        >
          <HreflangGenerator />
        </motion.div>

        {/* How to use */}
        <section className="mb-14">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest mb-6 text-center">
            How to use the hreflang tag generator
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

        {/* What are hreflang tags */}
        <section className="mb-14 rounded-[2.25rem] clay-card-static p-6 sm:p-8">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest mb-4">
            What are hreflang tags and how do you implement them?
          </h2>
          <p className="text-sm text-stone leading-relaxed mb-4 max-w-3xl">
            Hreflang tags are the only reliable way to tell Google that your English, Hindi, French, or Spanish pages
            are translations of the same content — not duplicates. Without them, international sites often see the
            wrong language ranking in the wrong country, or competing translated pages splitting the same query. The
            rules are strict, which is exactly why a validated generator beats hand-written tags:
          </p>
          <ul className="space-y-2.5">
            {[
              'Every language version must carry the same complete set of tags, including a self-referencing one',
              'Use ISO 639-1 language codes with optional ISO 3166-1 region codes: en, en-US, pt-BR, zh-Hans is NOT valid (scripts use separate handling)',
              'Each hreflang URL must return 200, be indexed, and match its canonical — mismatches are ignored by Google',
              'x-default catches users outside all listed locales; point it at your language selector or default page',
              'The XML sitemap method is equally valid and often easier to maintain for large multilingual sites',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-forest">
                <span className="w-1.5 h-1.5 rounded-full bg-sage mt-2 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
          <p className="text-sm text-stone leading-relaxed mt-5 max-w-3xl">
            After deploying, verify with Google\'s Rich Results Test and the URL Inspection tool: hreflang errors show
            up as warnings there before they cost you rankings.
          </p>
        </section>

        {/* FAQ */}
        <section className="mb-14">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest mb-6 text-center">
            Hreflang generator questions, answered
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
            Going international with your site?
          </h2>
          <p className="text-sm text-stone mt-3 max-w-xl mx-auto">
            Multilingual SEO, hreflang implementation, and international structured data are part of my technical SEO
            work. Tell me your target markets and I will map the whole architecture.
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