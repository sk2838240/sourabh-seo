import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Calendar, Clock, ArrowRight, BookOpen } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { SeoHead } from '../components/SeoHead';
import { safeHtmlProps } from '../lib/sanitizeHtml';
import { livePosts } from '../lib/posts';

export function BlogsPage() {
  const { data } = useSite();
  const categories = ['All', ...data.copy.blogCategories];
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return livePosts(data.blogs).filter((b) => {
      const catOk = category === 'All' || b.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.excerpt.toLowerCase().includes(q) ||
        b.focusKeyword.toLowerCase().includes(q) ||
        b.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [data.blogs, query, category]);

  return (
    <div className="pt-28 sm:pt-32 pb-20 px-4 sm:px-6 min-h-screen">
      <SeoHead
        title="SEO Blogs & Google Algorithm Updates (2026)"
        description="Read SEO-optimized insights from Sourabh SEO, including Google’s December 2026 core update, December 8–9 spam update, Search Central docs, AI Overviews, and Delhi local SEO."
        keywords="seo blog india, google algorithm updates, google core update news, seo guides, local seo delhi blog, ai overviews seo"
        canonicalPath="/blogs"
      />

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="max-w-2xl mx-auto text-center mb-12">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sage-mist text-sage-deep text-xs font-semibold mb-4">
            <BookOpen className="w-3.5 h-3.5" />
            SEO Journal & Algorithm Briefings
          </span>
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-forest leading-tight">
            {data.copy.blogsPageHeading}
          </h1>
          <p className="text-stone mt-4 text-base leading-relaxed">
            Practical, research-backed guides covering December 2026’s core & spam updates, official Google Search Central docs, AI Overviews, and Delhi NCR local SEO.
          </p>
        </div>

        {/* Search & Filter */}
        <div className="rounded-[2rem] clay-card-static p-4 sm:p-5 mb-10 flex flex-col lg:flex-row items-stretch lg:items-center gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search topics, e.g. December 2026 core update, Delhi SEO..."
              className="w-full pl-11 pr-4 py-3 rounded-full text-sm clay-input"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                  category === cat
                    ? 'bg-sage text-white shadow-md'
                    : 'bg-oat text-forest hover:bg-sage-mist'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-[2.25rem] clay-card-static p-12 text-center">
            <p className="font-display font-bold text-lg text-forest mb-2">No articles matched your filter</p>
            <p className="text-sm text-stone mb-5">Try clearing your search term or switching categories.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('All');
              }}
              className="px-6 py-2.5 rounded-full clay-btn-primary text-white text-sm font-semibold"
            >
              Show All Blogs
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((blog, idx) => (
              <motion.article
                key={blog.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="rounded-[2.25rem] clay-card overflow-hidden flex flex-col group"
              >
                <Link to={`/blogs/${blog.slug}`} className="relative block overflow-hidden">
                  <img
                    src={blog.image}
                    alt={blog.imageAlt}
                    width={1200}
                    height={750}
                    className="w-full aspect-[16/10] object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/92 backdrop-blur-sm text-sage-deep text-[11px] font-bold shadow-sm">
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
                    <h2 className="font-display font-bold text-xl text-forest leading-snug group-hover:text-sage transition-colors mb-3">
                      {blog.title}
                    </h2>
                  </Link>
                  <div
                    className="rich-content text-sm text-stone leading-relaxed mb-4 flex-1"
                    {...safeHtmlProps(blog.excerpt)}
                  />

                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {blog.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-full bg-oat text-stone text-[11px] font-medium"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <Link
                    to={`/blogs/${blog.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-sage group-hover:gap-2.5 transition-all"
                  >
                    Read Full Guide
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
