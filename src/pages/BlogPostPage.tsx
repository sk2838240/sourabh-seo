import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  ExternalLink,
  Share2,
  Check,
  Linkedin,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { SeoHead } from '../components/SeoHead';
import { safeHtmlProps, stripHtml } from '../lib/sanitizeHtml';
import { isPostLive, livePosts } from '../lib/posts';

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data } = useSite();
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  const post = useMemo(
    () => data.blogs.find((b) => b.slug === slug && isPostLive(b)),
    [data.blogs, slug]
  );

  const related = useMemo(
    () => livePosts(data.blogs).filter((b) => b.slug !== slug).slice(0, 2),
    [data.blogs, slug]
  );

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!post) {
    return (
      <div className="pt-36 pb-24 px-4 text-center max-w-xl mx-auto">
        <h1 className="font-display font-bold text-3xl text-forest mb-3">Article not found</h1>
        <p className="text-stone mb-6">
          This blog post may have been renamed, deleted, or is still a draft inside the Admin Panel.
        </p>
        <Link
          to="/blogs"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full clay-btn-primary text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to All Blogs
        </Link>
      </div>
    );
  }

  const handleCopy = () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: stripHtml(post.metaDescription),
    datePublished: post.date,
    dateModified: post.updatedDate,
    keywords: post.focusKeyword,
    author: {
      '@type': 'Person',
      name: post.author,
      jobTitle: 'Strategic SEO Manager',
      url: `${data.seo.baseUrl.replace(/\/$/, '')}/hire-me`,
      sameAs: [data.contact.linkedinUrl],
    },
    image: post.image.startsWith('http')
      ? post.image
      : `${data.seo.baseUrl.replace(/\/$/, '')}${post.image}`,
  };

  return (
    <div className="pt-28 sm:pt-32 pb-20 px-4 sm:px-6 min-h-screen">
      <SeoHead
        title={post.seoTitle || post.title}
        description={post.metaDescription}
        keywords={post.metaKeywords?.trim() || [post.focusKeyword, ...post.tags].filter(Boolean).join(', ')}
        canonicalPath={`/blogs/${post.slug}`}
        canonicalUrl={post.canonicalUrl.trim() || undefined}
        ogImage={post.image}
        ogType="article"
        jsonLd={articleSchema}
      />

      {/* Reading progress bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-transparent z-50 pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-sage to-terra transition-all duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="max-w-5xl mx-auto">
        <Link
          to="/blogs"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-oat hover:bg-sage-mist text-forest text-xs font-semibold transition-colors mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Blogs
        </Link>

        <article>
          {/* Article Hero */}
          <header className="mb-10">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="px-3.5 py-1 rounded-full bg-sage-mist text-sage-deep text-xs font-bold">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-stone">
                <Calendar className="w-3.5 h-3.5" />
                Published {post.date}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-stone">
                <Clock className="w-3.5 h-3.5" />
                {post.readTime}
              </span>
            </div>

            <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-forest leading-[1.12] mb-5">
              {post.title}
            </h1>
            <div
              className="rich-content text-lg text-stone leading-relaxed max-w-3xl mb-6"
              {...safeHtmlProps(post.excerpt)}
            />

            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-sage/12">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-sage-mist overflow-hidden border border-white shadow-sm">
                  <img
                    src={data.hero.portraitImage}
                    alt={post.author}
                    width={800}
                    height={1000}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div>
                  <p className="font-display font-bold text-sm text-forest">{post.author}</p>
                  <p className="text-xs text-stone">SEO Expert in Delhi · Updated {post.updatedDate}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full clay-btn-secondary text-xs font-semibold text-forest"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-sage" /> : <Share2 className="w-3.5 h-3.5" />}
                  {copied ? 'Link Copied' : 'Share'}
                </button>
                <a
                  href={data.contact.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0A66C2] text-white text-xs font-semibold shadow-sm hover:brightness-110 transition-all"
                >
                  <Linkedin className="w-3.5 h-3.5" />
                  Follow
                </a>
              </div>
            </div>
          </header>

          {/* Featured Image */}
          <div className="rounded-[2.5rem] overflow-hidden clay-card-static p-2.5 mb-12">
            <img
              src={post.image}
              alt={post.imageAlt}
              width={1200}
              height={750}
              className="w-full aspect-[16/9] object-cover rounded-[2rem]"
            />
          </div>

          {/* Content + TOC Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Sidebar TOC */}
            <aside className="lg:col-span-4 order-2 lg:order-1">
              <div className="lg:sticky lg:top-28 space-y-6">
                <div className="rounded-[2rem] clay-card-static p-6">
                  <h2 className="font-display font-bold text-sm text-forest mb-4">In This Guide</h2>
                  <ul className="space-y-2.5">
                    {post.sections.map((sec, idx) => (
                      <li key={idx}>
                        <a
                          href={`#sec-${idx}`}
                          className="text-xs text-stone hover:text-sage font-medium leading-snug block transition-colors"
                        >
                          {idx + 1}. {sec.heading}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-[2rem] bg-sage-mist p-6 border border-sage/15">
                  <Sparkles className="w-5 h-5 text-sage mb-2.5" />
                  <h3 className="font-display font-bold text-base text-forest mb-2">
                    {data.copy.blogSidebarCtaHeading}
                  </h3>
                  <p className="text-xs text-stone leading-relaxed mb-4">
                    {data.copy.blogSidebarCtaText}
                  </p>
                  <Link
                    to="/hire-me"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full clay-btn-primary text-white text-xs font-semibold"
                  >
                    {data.copy.blogSidebarCtaButton}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </aside>

            {/* Body */}
            <div className="lg:col-span-8 order-1 lg:order-2 space-y-10">
              {post.sections.map((sec, idx) => (
                <section key={idx} id={`sec-${idx}`} className="scroll-mt-28 space-y-4">
                  <h2 className="font-display font-bold text-2xl sm:text-[1.7rem] text-forest leading-snug">
                    {sec.heading}
                  </h2>
                  {sec.paragraphs.map((p, pIdx) => (
                    <div
                      key={pIdx}
                      className="rich-content text-[15.5px] text-forest/85 leading-[1.8]"
                      {...safeHtmlProps(p)}
                    />
                  ))}
                  {sec.bullets && sec.bullets.length > 0 && (
                    <ul className="space-y-3 rounded-[1.75rem] bg-oat/75 p-6 border border-sage/8">
                      {sec.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-3 text-sm text-forest/90 leading-relaxed">
                          <span className="w-2 h-2 rounded-full bg-sage shrink-0 mt-2" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {sec.callout && (
                    <div className="rounded-[1.75rem] bg-sage-mist border-l-4 border-sage p-5 text-sm text-sage-deep leading-relaxed font-medium shadow-sm">
                      {sec.callout}
                    </div>
                  )}
                </section>
              ))}

              {/* Sources */}
              {post.sources.length > 0 && (
                <div className="rounded-[2rem] clay-card-static p-6">
                  <h3 className="font-display font-bold text-sm text-forest mb-3">
                    Referenced Sources & Further Reading
                  </h3>
                  <ul className="space-y-2">
                    {post.sources.map((src, idx) => (
                      <li key={idx}>
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-sage hover:underline"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          {src.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Tags */}
              <div className="flex flex-wrap gap-2 pt-2">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3.5 py-1.5 rounded-full bg-oat text-stone text-xs font-semibold"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              {/* Author Box (E-E-A-T) */}
              <div className="rounded-[2rem] clay-card-static p-6 sm:p-7">
                <div className="flex flex-col sm:flex-row gap-5">
                  <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-sage-mist shadow-sm shrink-0 self-start bg-gradient-to-b from-sage-soft via-sage-mist to-oat">
                    <img
                      src={data.about.image}
                      alt={`${post.author}, SEO Expert in Delhi`}
                      width={1200}
                      height={900}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-sage mb-1">
                      Written by
                    </p>
                    <h3 className="font-display font-bold text-lg text-forest">{post.author}</h3>
                    <p className="text-xs text-stone mb-3">
                      Strategic SEO Manager · Delhi NCR · Last reviewed {post.updatedDate}
                    </p>
                    <p className="text-sm text-forest/85 leading-relaxed mb-4">
                      {data.about.paragraphs[0]?.replace(/^Welcome!\s*/, '')}
                    </p>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {data.about.credentialsPlaceholder.map((cred) => (
                        <span
                          key={cred}
                          className="px-3 py-1 rounded-full bg-sage-mist text-sage-deep text-[11px] font-semibold"
                        >
                          {cred}
                        </span>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={data.contact.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0A66C2] text-white text-xs font-semibold shadow-sm hover:brightness-110 transition-all"
                      >
                        <Linkedin className="w-3.5 h-3.5" />
                        Connect on LinkedIn
                      </a>
                      <Link
                        to="/hire-me"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full clay-btn-secondary text-forest text-xs font-semibold"
                      >
                        Work with Sourabh
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* Related Posts */}
        {related.length > 0 && (
          <div className="mt-20 pt-12 border-t border-sage/12">
            <h2 className="font-display font-bold text-2xl text-forest mb-6">Keep Reading</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {related.map((r) => (
                <Link
                  key={r.id}
                  to={`/blogs/${r.slug}`}
                  className="rounded-[2rem] clay-card p-5 flex gap-4 items-center group"
                >
                  <img
                    src={r.image}
                    alt={r.imageAlt}
                    width={1200}
                    height={750}
                    className="w-24 h-24 rounded-[1.25rem] object-cover shrink-0"
                  />
                  <div>
                    <span className="text-[11px] font-bold text-sage">{r.category}</span>
                    <h3 className="font-display font-bold text-sm sm:text-base text-forest group-hover:text-sage transition-colors leading-snug mt-0.5">
                      {r.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
