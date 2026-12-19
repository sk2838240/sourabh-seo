import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Blogs', to: '/blogs' },
  { label: 'Tools', to: '/tools' },
  { label: 'Contact Now', to: '/contact' },
  { label: 'Hire Me', to: '/hire-me' },
];

export function Navbar() {
  const { data } = useSite();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <header className="fixed top-0 left-0 right-0 z-40 px-4 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        <div
          className={`pointer-events-auto w-full flex items-center justify-between rounded-full px-3 sm:px-4 py-2.5 transition-all duration-300 ${
            scrolled ? 'clay-nav shadow-lg' : 'clay-nav'
          }`}
        >
          {/* Brand */}
          <Link
            to="/"
            className="flex items-center gap-2.5 pl-1.5 group focus:outline-none"
            aria-label={`${data.seo.siteName} Home`}
          >
            <div className="w-9 h-9 rounded-full bg-sage flex items-center justify-center shadow-[0_8px_18px_-6px_rgba(47,102,82,0.55),inset_0_1px_1px_rgba(255,255,255,0.3)] group-hover:scale-105 transition-transform">
              <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none">
                <path
                  d="M9 21C9 21 11 12 22 10C22 10 21 21 12 22"
                  stroke="#FBF9F5"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path d="M9 21L17 14" stroke="#D47A53" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            </div>
            <div className="leading-tight">
              <span className="font-display font-bold text-[15px] sm:text-base text-forest block tracking-tight">
                {data.seo.siteName}
              </span>
              <span className="text-[11px] text-stone hidden sm:block leading-none mt-0.5">
                Delhi · Organic Growth
              </span>
            </div>
          </Link>

          {/* Desktop Links */}
          <nav className="hidden md:flex items-center gap-1 bg-oat/70 rounded-full p-1" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    active ? 'text-white' : 'text-forest/80 hover:text-forest'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-sage shadow-[0_8px_18px_-8px_rgba(47,102,82,0.7),inset_0_1px_1px_rgba(255,255,255,0.28)]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Mobile Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden w-10 h-10 rounded-full bg-sage-mist text-forest flex items-center justify-center hover:bg-sage-soft transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto md:hidden max-w-md mx-auto mt-3 rounded-[2rem] clay-card-static p-4"
          >
            <nav className="flex flex-col gap-1.5" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`px-4 py-3 rounded-full text-sm font-semibold transition-all ${
                      active
                        ? 'bg-sage text-white shadow-md'
                        : 'text-forest hover:bg-sage-mist'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
