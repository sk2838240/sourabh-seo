import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Wrench,
  FileText,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Search,
  Link as LinkIcon,
  ChevronDown,
  Linkedin,
  CheckCircle2,
  Clock,
  Calendar,
  Camera,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { SeoHead } from '../components/SeoHead';
import { WaveDivider } from '../components/WaveDivider';
import { livePosts } from '../lib/posts';
import { safeHtmlProps, stripHtml } from '../lib/sanitizeHtml';

const ICON_MAP = {
  search: Search,
  'map-pin': MapPin,
  sparkles: Sparkles,
  wrench: Wrench,
  'file-text': FileText,
  'shield-check': ShieldCheck,
  'trending-up': TrendingUp,
  link: LinkIcon,
};

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Calm Discovery & Audit',
    desc: 'We review your website health, Search Console data, Delhi local visibility, and impact from recent Google updates.',
  },
  {
    step: '02',
    title: 'Clear 90-Day Roadmap',
    desc: 'No jargon-filled PDFs, just a prioritized plan linking technical fixes, content gaps, and high-intent keywords.',
  },
  {
    step: '03',
    title: 'Thoughtful Execution',
    desc: 'On-page polish, schema markup, helpful content clusters, Google Business Profile care, and internal link flow.',
  },
  {
    step: '04',
    title: 'Compound & Protect',
    desc: 'Transparent monthly updates tracking leads, rankings, AI Overview impressions, and algorithm resilience.',
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
};

export function HomePage() {
  const { data } = useSite();
  const [openFaq, setOpenFaq] = useState<string | null>(data.faqs[0]?.id ?? null);

  const featuredBlogs = useMemo(() => {
    const live = livePosts(data.blogs);
    const picked = live.filter((b) => b.featured);
    return (picked.length >= 3 ? picked : live).slice(0, 3);
  }, [data.blogs]);

  const faqSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: data.faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: stripHtml(f.answer) },
      })),
    }),
    [data.faqs]
  );

  return (
    <div className="overflow-x-clip">
      <SeoHead canonicalPath="/" jsonLd={faqSchema} />

      {/* HERO SECTION */}
      <section className="relative pt-28 sm:pt-32 pb-16 sm:pb-24 px-4 sm:px-6 overflow-hidden">
        {/* Soft background organic blobs */}
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 w-[460px] h-[460px] blob-shape bg-sage-mist/90 blur-3xl -z-10"
        />
        <div
          aria-hidden="true"
          className="absolute top-40 -left-32 w-[380px] h-[380px] blob-shape bg-terra-soft/75 blur-3xl -z-10"
        />

        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Copy */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sage-mist border border-sage/15 text-sage-deep text-xs font-semibold shadow-sm">
              <span className="w-2 h-2 rounded-full bg-terra animate-pulse" />
              <span>{data.hero.badge}</span>
            </div>

            <h1 className="font-display font-extrabold text-[2.6rem] sm:text-5xl lg:text-[3.7rem] text-forest leading-[1.08] tracking-tight">
              {data.hero.headlineLine1}{' '}
              <span
                className="font-serif italic font-medium text-sage inline-block"
                style={{ fontFamily: '"Fraunces", Georgia, serif' }}
              >
                {data.hero.headlineAccent}
              </span>{' '}
              {data.hero.headlineLine2}
            </h1>

            <div
              className="rich-content text-base sm:text-lg text-stone leading-relaxed max-w-xl"
              {...safeHtmlProps(data.hero.subheadline)}
            />

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/hire-me"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full clay-btn-primary text-white text-sm font-semibold"
              >
                {data.hero.primaryCta}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/blogs"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full clay-btn-secondary text-forest text-sm font-semibold"
              >
                {data.hero.secondaryCta}
              </Link>
              <a
                href={data.contact.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-full text-sm font-semibold text-sage-deep hover:text-sage transition-colors"
              >
                <Linkedin className="w-4 h-4" />
                LinkedIn
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-3 text-xs text-stone">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-sage" />
                SEO Expert in Delhi NCR
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-sage" />
                White-Hat & Update-Safe
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-terra" />
                Demo cutout sized for easy swap (1024×1024 PNG)
              </span>
            </div>
          </motion.div>

          {/* Right Cutout Portrait Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 relative flex justify-center"
          >
            <div className="relative w-full max-w-[390px]">
              {/* Soft organic arched backdrop for background-free PNG */}
              <div className="relative rounded-t-[11rem] rounded-b-[2.75rem] bg-gradient-to-b from-sage-soft via-sage-mist to-oat pt-8 px-4 pb-0 overflow-hidden shadow-[0_28px_60px_-20px_rgba(47,102,82,0.28),inset_0_2px_0_rgba(255,255,255,0.85)] border border-white/70">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-6 top-6 h-56 rounded-full bg-white/45 blur-2xl"
                />
                <img
                  src={data.hero.portraitImage}
                  alt={data.hero.portraitAlt}
                  className="relative z-10 w-full h-auto object-contain drop-shadow-[0_20px_28px_rgba(27,38,33,0.18)]"
                />
              </div>

              {/* Floating Top Badge */}
              <motion.div
                className="animate-soft-float absolute left-2 sm:-left-12 top-8 sm:top-14 z-20 px-3.5 py-2 rounded-full clay-card-static flex items-center gap-2 text-xs font-bold text-forest"
              >
                <span className="w-6 h-6 rounded-full bg-terra-soft text-terra flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5" />
                </span>
                <span>{data.hero.floatingBadgeTop}</span>
              </motion.div>

              {/* Floating Bottom Badge */}
              <motion.div
                className="animate-soft-float-delayed absolute right-2 sm:-right-6 bottom-6 z-20 px-3.5 py-2 rounded-full clay-card-static flex items-center gap-2 text-xs font-bold text-forest"
              >
                <span className="w-6 h-6 rounded-full bg-sage-mist text-sage flex items-center justify-center">
                  <MapPin className="w-3.5 h-3.5" />
                </span>
                <span>{data.hero.floatingBadgeBottom}</span>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* STATS STRIP */}
      <section className="px-4 sm:px-6 pb-16 sm:pb-24">
        <div className="max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {data.stats.map((stat, idx) => (
            <motion.div
              key={stat.id}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.3 }}
              transition={{ delay: idx * 0.06 }}
              className="rounded-[2rem] clay-card p-6 text-center"
            >
              <p className="font-display font-extrabold text-3xl sm:text-4xl text-sage tracking-tight">
                {stat.value}
              </p>
              <p className="font-display font-semibold text-sm text-forest mt-1.5">{stat.label}</p>
              <p className="text-[11px] text-stone mt-1">{stat.note}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ABOUT SECTION (SAGE MIST BAND) */}
      <WaveDivider fill="#e8f0ea" />
      <section className="bg-sage-mist py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* B&W Editorial Photo */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="lg:col-span-5"
          >
            <div className="relative rounded-[2.5rem] p-3 bg-white shadow-[0_24px_54px_-18px_rgba(47,102,82,0.22)]">
              <div className="overflow-hidden rounded-[2rem]">
                <img
                  src={data.about.image}
                  alt={data.about.imageAlt}
                  className="w-full aspect-[4/3] object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="mt-3 px-3 pb-1 flex items-center justify-between text-[11px] text-stone">
                <span className="font-semibold text-forest">Black & White Demo Photo</span>
                <span>4:3 · Replace in Admin</span>
              </div>
            </div>
          </motion.div>

          {/* Bio Copy */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="lg:col-span-7 space-y-5"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-white text-sage-deep text-xs font-semibold shadow-sm">
              {data.about.badge}
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-forest leading-tight">
              {data.about.heading}
            </h2>
            <div className="space-y-4 text-[15px] text-stone leading-relaxed">
              {data.about.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {data.about.credentialsPlaceholder.map((cred, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 px-4 py-3 rounded-[1.25rem] bg-white/80 border border-sage/10 text-xs font-medium text-forest shadow-sm"
                >
                  <CheckCircle2 className="w-4 h-4 text-sage shrink-0 mt-0.5" />
                  <span>{cred}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>
      <WaveDivider fill="#e8f0ea" flip />

      {/* SERVICES SECTION */}
      <section className="py-20 sm:py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className="inline-block px-4 py-1.5 rounded-full bg-sage-mist text-sage-deep text-xs font-semibold mb-4">
              SEO Services
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-forest">
              Thoughtful SEO services tailored for Delhi NCR & growing brands
            </h2>
            <p className="text-stone mt-3 text-base">
              Clean technical foundations, human-first content, local authority, and calm protection across every Google update.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.services.map((srv, idx) => {
              const Icon = ICON_MAP[srv.icon] || Search;
              return (
                <motion.div
                  key={srv.id}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: idx * 0.05 }}
                  className="rounded-[2.25rem] clay-card p-7 flex flex-col"
                >
                  <div className="w-13 h-13 rounded-[1.25rem] bg-gradient-to-br from-sage-mist to-sage-soft text-sage flex items-center justify-center shadow-[0_8px_18px_-8px_rgba(47,102,82,0.35),inset_0_1px_0_rgba(255,255,255,0.9)] mb-5">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-display font-bold text-xl text-forest mb-2.5">{srv.title}</h3>
                  <div
                    className="rich-content text-sm text-stone leading-relaxed mb-5"
                    {...safeHtmlProps(srv.shortDesc)}
                  />
                  <ul className="space-y-2 mt-auto pt-4 border-t border-sage/10">
                    {srv.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-forest/85 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-sage shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PROCESS SECTION (WARM OAT BAND) */}
      <WaveDivider fill="#f3efe7" />
      <section className="bg-oat py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-xl">
              <span className="inline-block px-4 py-1.5 rounded-full bg-white text-terra text-xs font-semibold mb-4 shadow-sm">
                How We Work
              </span>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-forest">
                A calm, transparent 4-step SEO rhythm
              </h2>
            </div>
            <Link
              to="/hire-me"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full clay-btn-secondary text-forest text-sm font-semibold self-start md:self-auto"
            >
              Explore Packages
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PROCESS_STEPS.map((s, idx) => (
              <motion.div
                key={s.step}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.25 }}
                transition={{ delay: idx * 0.08 }}
                className="rounded-[2rem] bg-white p-6 shadow-[0_16px_34px_-18px_rgba(27,38,33,0.16)] border border-sage/8 relative"
              >
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-sage-mist text-sage font-display font-extrabold text-sm mb-4">
                  {s.step}
                </span>
                <h3 className="font-display font-bold text-lg text-forest mb-2">{s.title}</h3>
                <p className="text-sm text-stone leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      <WaveDivider fill="#f3efe7" flip />

      {/* FEATURED BLOGS */}
      <section className="py-20 sm:py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="inline-block px-4 py-1.5 rounded-full bg-terra-soft text-terra text-xs font-semibold mb-4">
                Fresh Google Updates & Insights
              </span>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-forest">
                Latest SEO guides & December 2026 analysis
              </h2>
            </div>
            <Link
              to="/blogs"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full clay-btn-primary text-white text-sm font-semibold self-start md:self-auto"
            >
              View All {livePosts(data.blogs).length} Blogs
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredBlogs.map((blog, idx) => (
              <motion.article
                key={blog.id}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.06 }}
                className="rounded-[2.25rem] clay-card overflow-hidden flex flex-col group"
              >
                <Link to={`/blogs/${blog.slug}`} className="block overflow-hidden relative">
                  <img
                    src={blog.image}
                    alt={blog.imageAlt}
                    className="w-full aspect-[16/10] object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm text-sage-deep text-[11px] font-bold shadow-sm">
                    {blog.category}
                  </span>
                </Link>
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-3 text-[11px] text-stone mb-3">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {blog.date}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {blog.readTime}
                    </span>
                  </div>
                  <Link to={`/blogs/${blog.slug}`}>
                    <h3 className="font-display font-bold text-lg text-forest leading-snug group-hover:text-sage transition-colors mb-2.5">
                      {blog.title}
                    </h3>
                  </Link>
                  <div
                    className="rich-content text-sm text-stone leading-relaxed line-clamp-3 mb-5"
                    {...safeHtmlProps(blog.excerpt)}
                  />
                  <Link
                    to={`/blogs/${blog.slug}`}
                    className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-sage group-hover:gap-2.5 transition-all"
                  >
                    Read article
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS (Placeholders clearly marked) */}
      <section className="py-12 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="inline-block px-4 py-1.5 rounded-full bg-sage-mist text-sage-deep text-xs font-semibold mb-3">
              Client Notes (Editable Placeholders)
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-forest">
              Built for long-term partnerships
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.testimonials.map((t, idx) => (
              <motion.div
                key={t.id}
                variants={fadeUp}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.25 }}
                transition={{ delay: idx * 0.06 }}
                className="rounded-[2rem] clay-card p-7 flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-sage-mist text-sage text-xs font-bold mb-4">
                    {t.metric}
                  </span>
                  <div
                    className="rich-content text-sm text-forest/90 leading-relaxed italic"
                    {...safeHtmlProps(t.quote)}
                  />
                </div>
                <div className="pt-5 mt-5 border-t border-sage/10">
                  <p className="font-display font-bold text-sm text-forest">{t.name}</p>
                  <p className="text-xs text-stone">
                    {t.role} · {t.company}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <span className="inline-block px-4 py-1.5 rounded-full bg-oat text-sage-deep text-xs font-semibold mb-3">
              FAQs
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-forest">
              Questions clients ask before we begin
            </h2>
          </div>

          <div className="space-y-3.5">
            {data.faqs.map((faq) => {
              const isOpen = openFaq === faq.id;
              return (
                <div key={faq.id} className="rounded-[1.75rem] clay-card-static overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                    className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className="font-display font-bold text-[15px] sm:text-base text-forest">
                      {faq.question}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-full bg-sage-mist text-sage flex items-center justify-center shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180 bg-sage text-white' : ''
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div
                          className="rich-content px-6 pb-6 text-sm text-stone leading-relaxed"
                          {...safeHtmlProps(faq.answer)}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* WARM CTA BANNER */}
      <section className="px-4 sm:px-6 pb-8">
        <div className="max-w-5xl mx-auto rounded-[2.75rem] bg-gradient-to-br from-sage to-sage-deep text-white p-8 sm:p-14 text-center relative overflow-hidden shadow-[0_30px_60px_-20px_rgba(34,76,61,0.45)]">
          <div
            aria-hidden="true"
            className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/10 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-terra/25 blur-2xl"
          />
          <div className="relative z-10 max-w-2xl mx-auto space-y-5">
            <h2 className="font-display font-bold text-3xl sm:text-4xl leading-tight">
              Ready to build calm, compounding rankings in Delhi & beyond?
            </h2>
            <p className="text-cream/85 text-base leading-relaxed">
              Let’s talk about your website, recent Google update impact, or long-term SEO roadmap. No pressure, just honest advice.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
              <Link
                to="/hire-me"
                className="px-7 py-3.5 rounded-full bg-white text-sage-deep font-semibold text-sm shadow-lg hover:-translate-y-0.5 transition-all inline-flex items-center gap-2"
              >
                Hire Sourabh SEO
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="px-7 py-3.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white font-semibold text-sm transition-all"
              >
                Contact Now
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
