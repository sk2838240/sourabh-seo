import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Sparkles, Send, ShieldCheck, Clock, Users } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { SeoHead } from '../components/SeoHead';
import { submitToFormSubmit } from '../lib/formSubmit';
import { safeHtmlProps } from '../lib/sanitizeHtml';

export function HireMePage() {
  const { data } = useSite();
  const [selectedPkg, setSelectedPkg] = useState(
    data.packages.find((p) => p.popular)?.name || data.packages[0]?.name || ''
  );
  const [brief, setBrief] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    website: '',
    goal: 'Local SEO in Delhi NCR',
    timeline: 'Within 2 weeks',
    details: '',
  });
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    const res = await submitToFormSubmit(
      data.contact.formSubmitEmail,
      `Hire Me Brief: ${brief.name} | ${selectedPkg}`,
      {
        Source: 'Hire Me Page',
        Selected_Package: selectedPkg,
        Name: brief.name,
        Company: brief.company,
        Website: brief.website || 'Not provided',
        Email: brief.email,
        Phone_WhatsApp: brief.phone || 'Not provided',
        Primary_Goal: brief.goal,
        Timeline: brief.timeline,
        Project_Details: brief.details,
      }
    );
    setSending(false);
    setFeedback({ ok: res.ok, msg: res.message });
    if (res.ok) {
      setBrief({
        name: '',
        email: '',
        phone: '',
        company: '',
        website: '',
        goal: 'Local SEO in Delhi NCR',
        timeline: 'Within 2 weeks',
        details: '',
      });
    }
  };

  return (
    <div className="pt-28 sm:pt-32 pb-20 px-4 sm:px-6 min-h-screen">
      <SeoHead
        title="Hire Sourabh SEO: SEO Packages & Consulting in Delhi"
        description="Hire Sourabh SEO, your SEO Expert in Delhi, for technical audits, local Delhi NCR growth retainers, algorithm update recovery, and custom SEO advisory."
        canonicalPath="/hire-me"
      />

      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-terra-soft text-terra text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            Work Together
          </span>
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl text-forest leading-tight">
            Hire an SEO Expert in Delhi who treats your site like their own
          </h1>
          <p className="text-stone mt-4 text-base">
            Simple, flexible engagement options. Pricing below uses editable placeholders. Customize rates and deliverables inside the Admin Panel anytime.
          </p>
        </div>

        {/* Packages */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {data.packages.map((pkg) => {
            const isSelected = selectedPkg === pkg.name;
            return (
              <motion.div
                key={pkg.id}
                whileHover={{ y: -6 }}
                className={`rounded-[2.25rem] p-7 flex flex-col relative transition-all cursor-pointer ${
                  pkg.popular
                    ? 'bg-gradient-to-br from-sage to-sage-deep text-white shadow-[0_26px_54px_-18px_rgba(34,76,61,0.45)]'
                    : 'clay-card text-forest'
                } ${isSelected ? 'ring-4 ring-terra/45' : ''}`}
                onClick={() => setSelectedPkg(pkg.name)}
              >
                {pkg.popular && (
                  <span className="absolute -top-3 left-7 px-3.5 py-1 rounded-full bg-terra text-white text-[11px] font-bold shadow-md">
                    Most Popular
                  </span>
                )}
                <h2 className="font-display font-bold text-xl mb-1">{pkg.name}</h2>
                <div className="flex items-baseline gap-1.5 my-3">
                  <span className="font-display font-extrabold text-3xl">{pkg.price}</span>
                  <span className={`text-xs ${pkg.popular ? 'text-white/75' : 'text-stone'}`}>
                    / {pkg.cadence}
                  </span>
                </div>
                <div
                  className={`rich-content text-sm leading-relaxed mb-6 ${pkg.popular ? 'text-white/85' : 'text-stone'}`}
                  {...safeHtmlProps(pkg.tagline)}
                />

                <ul className="space-y-2.5 mb-7 flex-1">
                  {pkg.features.map((f, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${pkg.popular ? 'text-sage-soft' : 'text-sage'}`}
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedPkg(pkg.name);
                    document.getElementById('hire-brief-form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`w-full py-3 rounded-full text-sm font-semibold transition-all ${
                    pkg.popular
                      ? 'bg-white text-sage-deep hover:bg-cream shadow-md'
                      : 'clay-btn-primary text-white'
                  }`}
                >
                  {isSelected ? 'Selected: Fill Brief Below' : 'Choose This Option'}
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* Why strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-14">
          {[
            {
              icon: ShieldCheck,
              title: 'Zero Black-Hat Risk',
              desc: '100% aligned with official Google Search Central & spam guidelines.',
            },
            {
              icon: Users,
              title: 'Direct Senior Attention',
              desc: 'Work directly with Sourabh. No disappearing account managers.',
            },
            {
              icon: Clock,
              title: 'Calm Monthly Clarity',
              desc: 'Readable updates focused on revenue, calls, and qualified rankings.',
            },
          ].map((item) => (
            <div key={item.title} className="rounded-[1.75rem] bg-sage-mist p-5 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-white text-sage flex items-center justify-center shrink-0 shadow-sm">
                <item.icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-forest">{item.title}</h3>
                <p className="text-xs text-stone mt-1 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Hire Brief Form */}
        <div
          id="hire-brief-form"
          className="scroll-mt-28 rounded-[2.5rem] clay-card-static p-7 sm:p-11 max-w-4xl mx-auto"
        >
          <div className="mb-6">
            <span className="inline-block px-3.5 py-1 rounded-full bg-sage-mist text-sage-deep text-xs font-bold mb-2">
              Selected: {selectedPkg}
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest">
              Tell me about your website & goals
            </h2>
            <p className="text-sm text-stone mt-1">
              Submits directly to email using FormSubmit. I’ll review your site and reply thoughtfully.
            </p>
          </div>

          {feedback && (
            <div
              className={`mb-6 rounded-[1.5rem] p-4 flex items-start gap-3 text-sm ${
                feedback.ok
                  ? 'bg-sage-mist text-sage-deep border border-sage/20'
                  : 'bg-terra-soft text-[#7c3d22] border border-terra/20'
              }`}
            >
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <p>{feedback.msg}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                required
                type="text"
                value={brief.name}
                onChange={(e) => setBrief({ ...brief, name: e.target.value })}
                placeholder="Your full name *"
                className="w-full px-4 py-3 rounded-full text-sm clay-input"
              />
              <input
                required
                type="email"
                value={brief.email}
                onChange={(e) => setBrief({ ...brief, email: e.target.value })}
                placeholder="Work email address *"
                className="w-full px-4 py-3 rounded-full text-sm clay-input"
              />
              <input
                type="tel"
                value={brief.phone}
                onChange={(e) => setBrief({ ...brief, phone: e.target.value })}
                placeholder="Phone / WhatsApp number"
                className="w-full px-4 py-3 rounded-full text-sm clay-input"
              />
              <input
                type="text"
                value={brief.company}
                onChange={(e) => setBrief({ ...brief, company: e.target.value })}
                placeholder="Business / Brand name"
                className="w-full px-4 py-3 rounded-full text-sm clay-input"
              />
              <input
                type="text"
                value={brief.website}
                onChange={(e) => setBrief({ ...brief, website: e.target.value })}
                placeholder="Website URL (if live)"
                className="w-full px-4 py-3 rounded-full text-sm clay-input"
              />
              <select
                value={brief.timeline}
                onChange={(e) => setBrief({ ...brief, timeline: e.target.value })}
                className="w-full px-4 py-3 rounded-full text-sm clay-input"
              >
                <option>Start ASAP</option>
                <option>Within 2 weeks</option>
                <option>Next month</option>
                <option>Just exploring options</option>
              </select>
            </div>

            <textarea
              required
              rows={5}
              value={brief.details}
              onChange={(e) => setBrief({ ...brief, details: e.target.value })}
              placeholder="What are your biggest SEO challenges or growth targets right now? (e.g., local Delhi rankings, recovery after Dec 2026 update, organic leads) *"
              className="w-full px-5 py-3.5 rounded-[1.5rem] text-sm clay-input resize-none"
            />

            <button
              type="submit"
              disabled={sending}
              className="px-8 py-3.5 rounded-full clay-btn-primary text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              {sending ? 'Sending Project Brief...' : 'Submit Hire Me Brief'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
