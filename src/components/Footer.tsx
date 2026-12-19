import React from 'react';
import { Link } from 'react-router-dom';
import { Linkedin, Mail, Phone, MapPin, SlidersHorizontal, ArrowUpRight } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { WaveDivider } from './WaveDivider';

export function Footer() {
  const { data } = useSite();
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-16">
      <WaveDivider fill="#1b2621" />
      <div className="bg-forest text-cream/90 pt-10 pb-24 sm:pb-12 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            {/* Brand column */}
            <div className="md:col-span-5">
              <Link to="/" className="inline-flex items-center gap-3 mb-4 group">
                <div className="w-11 h-11 rounded-full bg-sage flex items-center justify-center shadow-lg">
                  <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none">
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
                <div>
                  <span className="font-display font-bold text-xl text-white block leading-none">
                    {data.seo.siteName}
                  </span>
                  <span className="text-xs text-sage-soft/80">SEO Expert in Delhi</span>
                </div>
              </Link>
              <p className="text-sm text-cream/70 leading-relaxed max-w-sm">
                Calm, durable organic growth strategy for Delhi NCR businesses and modern digital brands, grounded in clean technical SEO, local trust, and official Google guidance.
              </p>
              <div className="flex items-center gap-3 mt-6">
                <a
                  href={data.contact.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-sage text-white text-xs font-semibold transition-all hover:-translate-y-0.5"
                >
                  <Linkedin className="w-4 h-4" />
                  Connect on LinkedIn
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-terra text-white text-xs font-semibold transition-all hover:-translate-y-0.5"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Admin Panel
                </Link>
              </div>
            </div>

            {/* Navigation */}
            <div className="md:col-span-3">
              <h3 className="font-display font-semibold text-white text-sm mb-4">Navigation</h3>
              <ul className="space-y-2.5 text-sm text-cream/70">
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/blogs" className="hover:text-white transition-colors">
                    Blogs & Google Updates
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contact Now
                  </Link>
                </li>
                <li>
                  <Link to="/hire-me" className="hover:text-white transition-colors">
                    Hire Me
                  </Link>
                </li>
                <li>
                  <Link to="/tools" className="hover:text-white transition-colors">
                    Tools I Use
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="hover:text-white transition-colors">
                    Admin & SEO Studio
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact Placeholders */}
            <div className="md:col-span-4">
              <h3 className="font-display font-semibold text-white text-sm mb-4">Contact Details</h3>
              <ul className="space-y-3 text-sm text-cream/75">
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-terra shrink-0 mt-0.5" />
                  <span>{data.contact.location}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-sage-soft shrink-0" />
                  <a href={`tel:${data.contact.phoneHref}`} className="hover:text-white transition-colors">
                    {data.contact.phoneDisplay}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-sage-soft shrink-0" />
                  <a href={`mailto:${data.contact.email}`} className="hover:text-white transition-colors">
                    {data.contact.email}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-cream/55">
            <p>© {year} {data.seo.siteName}. All rights reserved.</p>
            <p>Demo portraits & placeholder metrics are easy to update inside the Admin Panel.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
