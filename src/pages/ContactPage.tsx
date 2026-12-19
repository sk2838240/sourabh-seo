import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Mail,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  Linkedin,
  Send,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { SeoHead } from '../components/SeoHead';
import { submitToFormSubmit } from '../lib/formSubmit';

export function ContactPage() {
  const { data } = useSite();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    website: '',
    topic: 'SEO Strategy Inquiry',
    message: '',
  });
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    const res = await submitToFormSubmit(
      data.contact.formSubmitEmail,
      `Contact Form: ${form.name} | ${form.topic}`,
      {
        Source: 'Contact Now Page',
        Name: form.name,
        Email: form.email,
        Phone: form.phone || 'Not provided',
        Website: form.website || 'Not provided',
        Topic: form.topic,
        Message: form.message,
      }
    );
    setSending(false);
    setStatus({ ok: res.ok, msg: res.message });
    if (res.ok) {
      setForm({ name: '', email: '', phone: '', website: '', topic: 'SEO Strategy Inquiry', message: '' });
    }
  };

  return (
    <div className="pt-28 sm:pt-32 pb-20 px-4 sm:px-6 min-h-screen">
      <SeoHead
        title="Contact Now: Speak with an SEO Expert in Delhi"
        description="Get in touch with Sourabh SEO via email, phone, WhatsApp, LinkedIn, or the contact form for SEO consulting in Delhi NCR and globally."
        canonicalPath="/contact"
      />

      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <span className="inline-block px-4 py-1.5 rounded-full bg-sage-mist text-sage-deep text-xs font-semibold mb-4">
            Contact Now
          </span>
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-forest leading-tight">
            Let’s have a calm, honest chat about your SEO
          </h1>
          <p className="text-stone mt-4 text-base">
            All contact details below are editable placeholders. Update them anytime inside the Admin Panel with your real Delhi phone, email, and FormSubmit inbox.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Contact Details Cards */}
          <div className="lg:col-span-5 space-y-4">
            <a
              href={`tel:${data.contact.phoneHref}`}
              className="rounded-[2rem] clay-card p-5 flex items-center gap-4 block"
            >
              <div className="w-12 h-12 rounded-full bg-sage-mist text-sage flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-stone">Phone (Placeholder)</p>
                <p className="font-display font-bold text-base text-forest">{data.contact.phoneDisplay}</p>
              </div>
            </a>

            <a
              href={`https://wa.me/${data.contact.whatsappNumber}?text=${encodeURIComponent(
                data.contact.whatsappDefaultText
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-[2rem] clay-card p-5 flex items-center gap-4 block"
            >
              <div className="w-12 h-12 rounded-full bg-[#e6f9ed] text-[#1ea952] flex items-center justify-center shrink-0">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-stone">WhatsApp Chat</p>
                <p className="font-display font-bold text-base text-forest">{data.contact.phoneDisplay}</p>
              </div>
            </a>

            <a
              href={`mailto:${data.contact.email}`}
              className="rounded-[2rem] clay-card p-5 flex items-center gap-4 block"
            >
              <div className="w-12 h-12 rounded-full bg-terra-soft text-terra flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-stone">Email (Placeholder)</p>
                <p className="font-display font-bold text-base text-forest break-all">{data.contact.email}</p>
              </div>
            </a>

            <div className="rounded-[2rem] clay-card-static p-5 space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-sage shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-stone">Location</p>
                  <p className="text-sm font-medium text-forest">{data.contact.location}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 pt-2 border-t border-sage/10">
                <Clock className="w-5 h-5 text-terra shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-stone">Hours</p>
                  <p className="text-sm font-medium text-forest">{data.contact.availability}</p>
                </div>
              </div>
            </div>

            <a
              href={data.contact.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-[2rem] bg-[#0A66C2] text-white p-5 flex items-center justify-between shadow-[0_14px_30px_-12px_rgba(10,102,194,0.5)] hover:-translate-y-1 transition-all"
            >
              <div className="flex items-center gap-3">
                <Linkedin className="w-6 h-6" />
                <div>
                  <p className="font-display font-bold text-sm">Connect on LinkedIn</p>
                  <p className="text-xs text-white/80">linkedin.com/in/sourabh-seo</p>
                </div>
              </div>
              <ArrowUpRight className="w-5 h-5" />
            </a>
          </div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-7 rounded-[2.5rem] clay-card-static p-7 sm:p-10"
          >
            <h2 className="font-display font-bold text-2xl text-forest mb-2">Send a Message</h2>
            <p className="text-sm text-stone mb-6">
              Delivered straight to email via <span className="font-semibold text-forest">FormSubmit</span>.
            </p>

            {status && (
              <div
                className={`mb-6 rounded-[1.5rem] p-4 flex items-start gap-3 text-sm ${
                  status.ok
                    ? 'bg-sage-mist text-sage-deep border border-sage/20'
                    : 'bg-terra-soft text-[#7c3d22] border border-terra/20'
                }`}
              >
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <p>{status.msg}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-forest mb-1.5 pl-2">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your name"
                    className="w-full px-4 py-3 rounded-full text-sm clay-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-forest mb-1.5 pl-2">Email Address *</label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@company.com"
                    className="w-full px-4 py-3 rounded-full text-sm clay-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-forest mb-1.5 pl-2">Phone / WhatsApp</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full px-4 py-3 rounded-full text-sm clay-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-forest mb-1.5 pl-2">Website URL</label>
                  <input
                    type="text"
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                    placeholder="https://yourwebsite.com"
                    className="w-full px-4 py-3 rounded-full text-sm clay-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-forest mb-1.5 pl-2">How can I help?</label>
                <select
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                  className="w-full px-4 py-3 rounded-full text-sm clay-input"
                >
                  <option>SEO Strategy Inquiry</option>
                  <option>Local SEO in Delhi NCR</option>
                  <option>December 2026 Core / Spam Update Recovery</option>
                  <option>Technical SEO Audit</option>
                  <option>AI Overviews & Content Optimization</option>
                  <option>Collaboration / Speaking</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-forest mb-1.5 pl-2">Message *</label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Share a quick overview of your business, target audience, and SEO goals..."
                  className="w-full px-5 py-3.5 rounded-[1.5rem] text-sm clay-input resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full clay-btn-primary text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                {sending ? 'Sending via FormSubmit...' : 'Send Message'}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
