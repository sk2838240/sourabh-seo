import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ShieldCheck, Sparkles, Wrench } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { KeywordCannibalizationChecker } from '../components/tools/KeywordCannibalizationChecker';

const FAQS: { q: string; a: string }[] = [
  {
    q: 'What is keyword cannibalization?',
    a: 'Keyword cannibalization happens when multiple pages on your site target the same keyword and compete against each other in search results. Google struggles to pick one winner, rankings for both pages drop, clicks get split, and the site wastes crawl budget on overlapping content.',
  },
  {
    q: 'Where does my uploaded CSV go?',
    a: 'Nowhere. Your CSV is read directly by your browser using the FileReader API and parsed in memory on your own device. The file is never uploaded to any server, never stored, and never shared. You can even disconnect from the internet after the page loads and the tool keeps working. That is why this keyword cannibalization checker is safe for confidential Search Console exports.',
  },
  {
    q: 'What CSV format does the checker accept?',
    a: 'Any CSV with at least a page/URL column and a query/keyword column. The recommended layout is: page, query, clicks, impressions, position. Column names are detected automatically (case-insensitive), and comma, tab, and semicolon separators are all supported. No header row? The tool assumes the standard five-column order.',
  },
  {
    q: 'How do I export page-and-query data from Search Console?',
    a: 'Search Console\'s built-in exports are aggregated (queries without pages, or pages without queries), so for cannibalization analysis you need per-page query data. Export it from the Search Console API (the Search Analytics query endpoint with dimensions=page,query), or from rank-tracking tools that support CSV export. In a hurry? Click "Load Sample Data" to see exactly how the checker works.',
  },
  {
    q: 'How do I fix keyword cannibalization once found?',
    a: 'Pick one page per keyword as the clear winner. Merge the duplicates\' best content into it, 301-redirect the weaker pages to it, or rewrite the weaker pages to target genuinely different search intents. Then re-check in Search Console after a few weeks: the winning page should recover impressions and clicks while the losers disappear from the query.',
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
    title: 'Get your CSV ready',
    body: 'Export page-and-query data from the Search Console API or your rank tracker, or click "Load Sample Data" to explore the tool with a demo file.',
  },
  {
    title: 'Upload or paste it',
    body: 'Drop in your CSV file or paste the text. Columns are auto-detected: page, query, clicks, impressions, position. Everything stays on your device.',
  },
  {
    title: 'Review conflicts and fix them',
    body: 'See every keyword with multiple competing pages, ranked by severity. Merge, redirect, or differentiate the losers so one page wins each query.',
  },
];

export function KeywordCannibalizationPage() {
  return (
    <div className="pt-28 sm:pt-32 pb-20 px-4 sm:px-6 min-h-screen">
      <SeoHead
        title="Keyword Cannibalization Checker: Free CSV Analyzer"
        description="Free keyword cannibalization checker. Upload a Search Console CSV to find pages competing for the same keywords. Processed in your browser, never uploaded."
        keywords="keyword cannibalization checker, keyword cannibalization, search console csv analyzer, gsc csv tool, keyword overlap checker, seo cannibalization, keyword conflict tool"
        canonicalPath="/tool/keyword-cannibalization-checker"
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
            Keyword Cannibalization Checker
          </h1>
          <p className="text-stone mt-4 text-base leading-relaxed">
            Upload or paste your Search Console CSV and instantly find the keywords where your own pages compete
            against each other. This free keyword cannibalization checker runs 100% in your browser — your data never
            leaves your device — and shows every conflict with severity, positions, clicks, and a fix idea.
          </p>
        </div>

        {/* Tool */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-[2.25rem] clay-card-static p-6 sm:p-8 mb-14"
        >
          <KeywordCannibalizationChecker />
        </motion.div>

        {/* How to use */}
        <section className="mb-14">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest mb-6 text-center">
            How to use the cannibalization checker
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

        {/* What is cannibalization */}
        <section className="mb-14 rounded-[2.25rem] clay-card-static p-6 sm:p-8">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest mb-4">
            What is keyword cannibalization and why does it hurt rankings?
          </h2>
          <p className="text-sm text-stone leading-relaxed mb-4 max-w-3xl">
            Keyword cannibalization happens when several pages on one website chase the same search query. Instead of
            one strong page ranking at the top, Google splits impressions between two or three mediocre ones. The
            symptoms: positions bouncing between page 1 and page 2, clicks dropping even though total impressions look
            fine, and content that keeps getting rewritten without ever consolidating.
          </p>
          <ul className="space-y-2.5">
            {[
              'Google cannot decide which page deserves the ranking, so both hover below their potential',
              'Clicks get split across duplicate targets, making every page look weaker in reports',
              'Crawl budget and internal link equity are wasted on overlapping content',
              'Fixing it is simple: one page per keyword, merge or 301-redirect the duplicates, differentiate genuine intents',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-forest">
                <span className="w-1.5 h-1.5 rounded-full bg-sage mt-2 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </section>

        {/* Privacy section */}
        <section className="mb-14 rounded-[2.25rem] bg-sage-mist border border-sage/15 p-6 sm:p-8">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest mb-4 flex items-center gap-3">
            <ShieldCheck className="w-7 h-7 text-sage shrink-0" />
            Where does my uploaded CSV go? Nowhere.
          </h2>
          <p className="text-sm text-stone leading-relaxed max-w-3xl">
            This tool has no server side. When you pick a file, your browser reads it locally with the FileReader API
            and parses the rows in memory on your own device. The CSV is never uploaded, never stored, and never
            shared with anyone — including us. You can unplug from the internet after the page loads and the checker
            keeps working. That makes it safe for confidential Search Console exports, client data, and proprietary
            rank tracking files.
          </p>
        </section>

        {/* FAQ */}
        <section className="mb-14">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest mb-6 text-center">
            Keyword cannibalization questions, answered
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
            Rankings split across your own pages?
          </h2>
          <p className="text-sm text-stone mt-3 max-w-xl mx-auto">
            Cannibalization audits are part of every technical SEO engagement I run. Send me your Search Console
            export questions and I will show you exactly which pages to consolidate.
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