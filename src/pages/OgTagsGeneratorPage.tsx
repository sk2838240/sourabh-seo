import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Sparkles, Wrench } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { OgTagsGenerator } from '../components/tools/OgTagsGenerator';

const FAQS: { q: string; a: string }[] = [
  {
    q: 'What is an OG tags generator?',
    a: 'An OG tags generator builds Open Graph meta tags (og:title, og:description, og:image, og:url) plus matching Twitter card tags for you, so every platform that previews your link — Google, WhatsApp, Facebook, LinkedIn, and X — shows a rich card instead of a bare URL.',
  },
  {
    q: 'What image size should I use for og:image?',
    a: 'Use 1200×630 pixels (roughly 1.91:1). That ratio renders fully on Facebook, LinkedIn, and most chat apps. Keep the file under 300 KB with a JPG or PNG, and put the key message in the image itself: many previews crop the edges on mobile.',
  },
  {
    q: 'Is this OG tag generator free?',
    a: 'Yes, completely free with no signup. Everything runs locally in your browser, nothing is uploaded or stored, and you can generate as many tag sets as you need.',
  },
  {
    q: 'What is the difference between Open Graph and Twitter card tags?',
    a: 'Open Graph tags (og:*) were popularized by Facebook and are now used by most platforms including WhatsApp, LinkedIn, and Slack. Twitter card tags (twitter:*) are X\'s older, more specific format. This generator outputs both from one form so a single link looks right everywhere.',
  },
  {
    q: 'Do I need this tool if my CMS or SEO plugin already adds OG tags?',
    a: 'If your plugin works, keep it. This generator is useful when a plugin is missing, when you need exact control over og:image dimensions and titles, or when you want a live preview of the share card before publishing. Paste the output into your theme head or page settings.',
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
    title: 'Fill in your page details',
    body: 'Add the page URL, title, description, share image, and optional X handle. Character hints keep every field inside platform limits.',
  },
  {
    title: 'Check the live social preview',
    body: 'See roughly how Google, WhatsApp, Facebook, LinkedIn, and X will render your link card before you publish anything.',
  },
  {
    title: 'Copy and paste into your head',
    body: 'One click copies the complete meta tag block. Paste it inside the <head> of your page (or your SEO plugin\'s custom fields).',
  },
];

export function OgTagsGeneratorPage() {
  return (
    <div className="pt-28 sm:pt-32 pb-20 px-4 sm:px-6 min-h-screen">
      <SeoHead
        title="OG Tag Generator: Free Open Graph & Twitter Card Tags"
        description="Free OG tags generator: build Open Graph, og:image, and Twitter card meta tags with a live social preview. Runs in your browser, no signup needed."
        keywords="og tag generator, open graph tags generator, og image generator, meta tag generator, twitter card generator, social media preview generator, free og tags"
        canonicalPath="/tool/og-tags-generator"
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
            OG Tags Generator
          </h1>
          <p className="text-stone mt-4 text-base leading-relaxed">
            Build complete Open Graph and Twitter card meta tags with a live social preview, then copy them straight
            into your site. This free OG tags generator makes sure every shared link shows a rich card on Google,
            WhatsApp, Facebook, LinkedIn, and X — no signup, no upload, everything runs in your browser.
          </p>
        </div>

        {/* Tool */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-[2.25rem] clay-card-static p-6 sm:p-8 mb-14"
        >
          <OgTagsGenerator />
        </motion.div>

        {/* How to use */}
        <section className="mb-14">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest mb-6 text-center">
            How to use the OG tags generator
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

        {/* What are OG tags */}
        <section className="mb-14 rounded-[2.25rem] clay-card-static p-6 sm:p-8">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest mb-4">
            What are Open Graph (OG) tags and why do they matter?
          </h2>
          <p className="text-sm text-stone leading-relaxed mb-4 max-w-3xl">
            Open Graph tags are meta lines in your page head that tell social platforms and messengers exactly how to
            render your link: the title (og:title), the description (og:description), the preview image (og:image), and
            the canonical URL (og:url). Without them, platforms guess — and guesses produce broken images, cut-off
            titles, and boring gray link bars that earn far fewer clicks.
          </p>
          <ul className="space-y-2.5">
            {[
              'A 1200×630 og:image is the single biggest factor in how professional your shared link looks',
              'Titles around 60 characters and descriptions around 160 characters avoid truncation everywhere',
              'Twitter card tags (summary_large_image) give X and other Twitter-card platforms the same rich treatment',
              'og:url tells platforms which URL is canonical when the same page exists on several domains or with parameters',
              'Correct tags improve click-through from social and chat referrals, which indirectly supports SEO through engagement signals',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-forest">
                <span className="w-1.5 h-1.5 rounded-full bg-sage mt-2 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
          <p className="text-sm text-stone leading-relaxed mt-5 max-w-3xl">
            Paste the generated meta tag generator output inside your page head and re-share the URL (using each
            platform's debug tool if caching hides the change) to confirm the card renders perfectly.
          </p>
        </section>

        {/* FAQ */}
        <section className="mb-14">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest mb-6 text-center">
            OG tags generator questions, answered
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
            Want your whole site's social previews perfected?
          </h2>
          <p className="text-sm text-stone mt-3 max-w-xl mx-auto">
            I audit meta tags, schema, and share cards as part of every technical SEO engagement. Tell me where your
            clicks are leaking and I will show you the fix.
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