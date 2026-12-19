import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Compass, FileText, Wrench, Mail, Briefcase, Home } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

const LINKS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/blogs', label: 'Blogs & Google Updates', icon: FileText },
  { to: '/tools', label: 'Free SEO Tools', icon: Wrench },
  { to: '/contact', label: 'Contact Now', icon: Mail },
  { to: '/hire-me', label: 'Hire Me', icon: Briefcase },
];

export function NotFoundPage() {
  return (
    <div className="pt-32 sm:pt-40 pb-24 px-4 sm:px-6 min-h-screen">
      <SeoHead title="Page Not Found (404)" canonicalPath="/404" noIndex />

      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-[2.5rem] clay-card-static p-10 sm:p-14 text-center"
        >
          <p className="font-display font-extrabold text-6xl sm:text-7xl text-sage/25 leading-none mb-5">404</p>
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-terra-soft text-[#a04120] text-xs font-semibold mb-5">
            <Compass className="w-3.5 h-3.5" />
            Off the index
          </span>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-forest leading-tight mb-3">
            This page drifted out of the search results
          </h1>
          <p className="text-stone text-sm sm:text-base leading-relaxed max-w-md mx-auto mb-9">
            The URL you followed may be mistyped, moved, or removed. Even Google would need a canonical link to find
            it. Here is where to go next:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto mb-9">
            {LINKS.map((link, idx) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-5 py-3.5 rounded-full bg-oat hover:bg-sage-mist text-forest text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                    idx === LINKS.length - 1 ? 'sm:col-span-2' : ''
                  }`}
                >
                  <Icon className="w-4 h-4 text-sage" />
                  {link.label}
                </Link>
              );
            })}
          </div>

          <Link
            to="/"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full clay-btn-primary text-white text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </motion.div>
      </div>
    </div>
  );
}