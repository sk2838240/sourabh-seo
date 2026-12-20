import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { X, Linkedin, Send, CheckCircle2, ArrowUpRight, Sparkles } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { submitToFormSubmit } from '../lib/formSubmit';

const POPUP_DISMISSED_KEY = 'sourabh_seo_popup_dismissed_session';

export function ScrollPopup() {
  const { data, isPopupResetTick } = useSite();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const timerRef = useRef<number | null>(null);
  const triggeredRef = useRef(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);

  // Reset trigger on explicit admin reset or route change if not dismissed
  useEffect(() => {
    triggeredRef.current = false;
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, [location.pathname, isPopupResetTick]);

  useEffect(() => {
    if (!data.popup.enabled) return;
    // Don't interrupt inside Admin panel
    if (location.pathname.startsWith('/admin')) return;
    if (sessionStorage.getItem(POPUP_DISMISSED_KEY) === '1') return;

    const handleScroll = () => {
      if (triggeredRef.current) return;
      if (sessionStorage.getItem(POPUP_DISMISSED_KEY) === '1') return;

      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 100) return;
      const pct = (window.scrollY / docHeight) * 100;

      if (pct >= data.popup.scrollPercent) {
        triggeredRef.current = true;
        timerRef.current = window.setTimeout(() => {
          if (sessionStorage.getItem(POPUP_DISMISSED_KEY) !== '1') {
            setOpen(true);
          }
        }, Math.max(0, data.popup.delaySeconds) * 1000);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [data.popup.enabled, data.popup.scrollPercent, data.popup.delaySeconds, location.pathname, isPopupResetTick]);

  const handleClose = () => {
    setOpen(false);
    sessionStorage.setItem(POPUP_DISMISSED_KEY, '1');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSending(true);
    const res = await submitToFormSubmit(
      data.contact.formSubmitEmail,
      `Scroll Popup Connect Request: ${name}`,
      {
        Source: `Scroll Popup (${location.pathname})`,
        Name: name,
        Email: email,
        Phone: phone || 'Not provided',
        Message: note || 'Interested in connecting / hiring Sourabh SEO',
      }
    );
    setSending(false);
    setResultMsg(res.message);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest/35 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="relative w-full max-w-md rounded-[2.25rem] clay-card-static p-6 sm:p-8 shadow-[0_32px_80px_-20px_rgba(27,38,33,0.38)]"
            role="dialog"
            aria-modal="true"
            aria-label="Connect or hire Sourabh SEO"
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close popup"
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-oat hover:bg-sage-mist text-forest flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sage-mist text-sage-deep text-xs font-semibold mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              Quick Hello
            </div>

            <h3 className="font-display font-bold text-2xl text-forest leading-snug mb-2">
              {data.popup.message}
            </h3>
            <p className="text-sm text-stone mb-5">{data.popup.subMessage}</p>

            <a
              href={data.contact.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 rounded-full bg-[#0A66C2] hover:bg-[#0854a0] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_12px_24px_-10px_rgba(10,102,194,0.6)] transition-all hover:-translate-y-0.5 mb-4"
            >
              <Linkedin className="w-4 h-4" />
              Visit Sourabh’s LinkedIn
              <ArrowUpRight className="w-4 h-4" />
            </a>

            <div className="flex items-center gap-3 mb-4">
              <div className="h-px flex-1 bg-sage/15" />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-stone">
                or fill your details
              </span>
              <div className="h-px flex-1 bg-sage/15" />
            </div>

            {resultMsg ? (
              <div className="rounded-[1.5rem] bg-sage-mist p-4 border border-sage/20 text-sm text-sage-deep space-y-2">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-5 h-5 text-sage shrink-0 mt-0.5" />
                  <p>{resultMsg}</p>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  className="text-xs font-semibold text-sage hover:underline"
                >
                  Back to browsing →
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                  />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                  />
                </div>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone / WhatsApp (optional)"
                  className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                />
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Your website or SEO goal (optional)"
                  className="w-full px-4 py-2.5 rounded-full text-sm clay-input"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full py-3 rounded-full clay-btn-primary text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  {sending ? 'Sending...' : data.popup.buttonLabel}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
