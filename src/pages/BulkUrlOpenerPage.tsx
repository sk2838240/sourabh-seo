import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Sparkles, Wrench } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { BulkUrlOpener } from '../components/tools/BulkUrlOpener';

const FAQS: { q: string; a: string }[] = [
  {
    q: 'What is a Bulk URL Opener?',
    a: 'A Bulk URL Opener is a tool that takes a list of web addresses and opens them for you in bulk, usually in new browser tabs. This online version works instantly in your browser with no download, no signup, and no extension needed.',
  },
  {
    q: 'Is there a Bulk URL Opener extension for Chrome?',
    a: 'Yes. Chrome users can install a bulk url opener chrome extension (also searched as bulk url opener extension chrome, chrome bulk url opener, or bulk url opener chrome) from the Chrome Web Store, or add extension bulk url opener style add-ons. If you would rather not install anything, this bulk url opener online does the same job with zero downloads.',
  },
  {
    q: 'Is there a Bulk URL Opener for Firefox?',
    a: 'Yes. Firefox users can find a bulk url opener firefox add-on (bulk url opener extension for firefox, or url bulk opener extension) on the Mozilla add-ons site. This online tool works in Firefox too, with nothing to install.',
  },
  {
    q: 'Can I get a bulk url opener download or app instead?',
    a: 'You can download or install bulk url opener apps and extensions for Chrome, Firefox, and other browsers, but you do not have to. This free online bulk opener url works everywhere a browser does, including on shared or locked-down computers where extensions are blocked.',
  },
  {
    q: 'Do Bulk URL Opener add-ons work in Mozambique?',
    a: 'Yes. Add-ons of Bulk URL Opener tools, including Mozilla add-ons, are available worldwide, so people searching for bulk url opener add-ons in Mozambique can use browser extensions. This free online bulk url opener works in Mozambique exactly like anywhere else, with no regional limits.',
  },
  {
    q: 'How many URLs can I open in bulk?',
    a: 'There is no hard limit in this tool. Paste as many URLs as you like. Very long lists open best with a slightly longer delay between tabs so your browser is not overwhelmed.',
  },
  {
    q: 'Is this Bulk URL Opener free?',
    a: 'Yes, completely free. No account, no payment, no limits. Everything runs locally in your browser and your URL list is never sent to a server.',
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
    title: 'Paste your list',
    body: 'Drop in any URLs, one per line. Commas work too. Missing https:// is fixed automatically and duplicates are removed.',
  },
  {
    title: 'Pick a delay',
    body: 'Choose how many milliseconds between each new tab so your browser (and your RAM) stays calm on long lists.',
  },
  {
    title: 'Open them all',
    body: 'Click Open All URLs and watch the tabs fly out. If your browser asks about pop-ups, allow them once for this site.',
  },
];

export function BulkUrlOpenerPage() {
  return (
    <div className="pt-28 sm:pt-32 pb-20 px-4 sm:px-6 min-h-screen">
      <SeoHead
        title="Bulk URL Opener Online: Open URLs in Bulk Free"
        description="Free bulk url opener online. Paste your list and open urls in bulk in new tabs, instantly and privately in your browser. No bulk url opener extension download needed."
        keywords="bulk url opener, bulk url opener online, bulk url opener extension, open urls in bulk, url opener bulk tool, bulk open urls, bulk url opener chrome"
        canonicalPath="/tool/bulk-url-opener"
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
            Bulk URL Opener
          </h1>
          <p className="text-stone mt-4 text-base leading-relaxed">
            Paste a list of links and this free bulk url opener will open urls in bulk, right in your browser. Whether
            you need to bulk open urls for research, QA, or competitor checks, there is no extension to install and no
            download: open url bulk lists the moment you paste them, and everything stays private on your device.
          </p>
        </div>

        {/* Tool */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-[2.25rem] clay-card-static p-6 sm:p-8 mb-14"
        >
          <BulkUrlOpener />
        </motion.div>

        {/* How to use */}
        <section className="mb-14">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest mb-6 text-center">
            How to use the Bulk URL Opener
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

        {/* Why online instead of extension */}
        <section className="mb-14 rounded-[2.25rem] clay-card-static p-6 sm:p-8">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest mb-4">
            Why use the online Bulk URL Opener instead of an extension?
          </h2>
          <p className="text-sm text-stone leading-relaxed mb-5 max-w-3xl">
            Browser extensions can be handy, but they come with friction. A bulk url opener extension for chrome must
            be installed, updated, and trusted with your browsing data, and many people search for a bulk url opener
            download, bulk url opener app, or url bulk opener extension just to open a list of links once. This online
            bulk url opener removes that friction:
          </p>
          <ul className="space-y-2.5">
            {[
              'Nothing to install: works on shared, office, or locked-down computers where extensions are blocked',
              'Private by design: your URL list never leaves your browser and is never uploaded',
              'Works everywhere: Chrome, Firefox, Edge, and Safari need no bulk url opener firefox or chrome add-on at all',
              'Free forever: no account, no payment, no URL limits',
              'Delay control: pace the tabs so long lists do not overwhelm your machine',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-forest">
                <span className="w-1.5 h-1.5 rounded-full bg-sage mt-2 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
          <p className="text-sm text-stone leading-relaxed mt-5 max-w-3xl">
            Prefer an add-on anyway? Bulk url opener extensions exist for chrome and firefox, and Mozilla add-ons are
            available worldwide, including Mozambique. But for a one-off job, this url opener bulk tool in your browser
            is the fastest path.
          </p>
        </section>

        {/* FAQ */}
        <section className="mb-14">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest mb-6 text-center">
            Bulk URL Opener questions, answered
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
            Need rankings that open doors, not just tabs?
          </h2>
          <p className="text-sm text-stone mt-3 max-w-xl mx-auto">
            The same tooling mindset powers my SEO work: automate the boring parts, measure what matters, and grow
            organic traffic calmly.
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