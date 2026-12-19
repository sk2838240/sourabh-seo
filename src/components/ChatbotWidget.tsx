import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, RotateCcw, Sparkles, CheckCircle2, MessageCircle } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { submitToFormSubmit } from '../lib/formSubmit';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
}

type StepKey = 'name' | 'business' | 'location' | 'goal' | 'budget' | 'contactEmail' | 'contactPhone' | 'confirm' | 'done';

interface LeadData {
  name: string;
  business: string;
  website: string;
  location: string;
  goal: string;
  budget: string;
  contactEmail: string;
  contactPhone: string;
}

const INITIAL_LEAD: LeadData = {
  name: '',
  business: '',
  website: '',
  location: '',
  goal: '',
  budget: '',
  contactEmail: '',
  contactPhone: '',
};

const GOAL_OPTIONS = [
  'Local SEO in Delhi NCR',
  'Traffic & Lead Growth',
  'Dec 2026 Core/Spam Recovery',
  'Technical SEO Audit',
  'AI Overviews Visibility',
];

const BUDGET_OPTIONS = [
  'Exploring / Just Need Audit',
  '₹20k – ₹40k / month',
  '₹40k – ₹75k / month',
  '₹75k+ / Custom Scope',
];

const LOCATION_OPTIONS = ['Delhi NCR', 'Rest of India', 'International'];

interface ChatbotWidgetProps {
  open: boolean;
  onClose: () => void;
}

export function ChatbotWidget({ open, onClose }: ChatbotWidgetProps) {
  const { data } = useSite();
  const [step, setStep] = useState<StepKey>('name');
  const [lead, setLead] = useState<LeadData>(INITIAL_LEAD);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [sending, setSending] = useState(false);
  const [submitNote, setSubmitNote] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'bot',
      text: "Hi there! 👋 I'm Sourabh's SEO Assistant. I'll ask a few quick, comfy questions about your business so Sourabh can reply with tailored ideas.",
    },
    {
      id: 'welcome-2',
      sender: 'bot',
      text: 'First up, what is your name?',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, typing, open]);

  const pushBot = (text: string, nextStep: StepKey) => {
    setTyping(true);
    setTimeout(() => {
      setMessages((prev) => [...prev, { id: `b-${Date.now()}-${Math.random()}`, sender: 'bot', text }]);
      setTyping(false);
      setStep(nextStep);
    }, 520);
  };

  const handleRestart = () => {
    setLead(INITIAL_LEAD);
    setInput('');
    setSubmitNote(null);
    setStep('name');
    setMessages([
      {
        id: `w1-${Date.now()}`,
        sender: 'bot',
        text: "Fresh start! 👋 Let's gather a few quick details about you and your business.",
      },
      {
        id: `w2-${Date.now()}`,
        sender: 'bot',
        text: 'What is your name?',
      },
    ]);
  };

  const sendLeadToEmail = async (finalLead: LeadData) => {
    setSending(true);
    const res = await submitToFormSubmit(
      data.contact.formSubmitEmail,
      `New SEO Chatbot Lead: ${finalLead.name} (${finalLead.business})`,
      {
        Source: 'Floating SEO Chatbot Widget',
        Name: finalLead.name,
        Business_and_Website: finalLead.business,
        Location: finalLead.location,
        Primary_SEO_Goal: finalLead.goal,
        Budget_Range: finalLead.budget,
        Visitor_Email: finalLead.contactEmail,
        Visitor_Phone_WhatsApp: finalLead.contactPhone,
      }
    );
    setSending(false);
    setSubmitNote(res.message);
    setMessages((prev) => [
      ...prev,
      {
        id: `done-${Date.now()}`,
        sender: 'bot',
        text: res.ok
          ? `Thank you, ${finalLead.name}! 🎉 Your business & contact summary has been prepared and sent via FormSubmit.`
          : `Oops! ${res.message}`,
      },
    ]);
    setStep('done');
  };

  const advance = (rawValue: string) => {
    const value = rawValue.trim();
    if (!value || typing || sending) return;

    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, sender: 'user', text: value }]);
    setInput('');

    if (step === 'name') {
      setLead((p) => ({ ...p, name: value }));
      pushBot(
        `Nice to meet you, ${value}! What's your business name and website URL (or type "No website yet")?`,
        'business'
      );
    } else if (step === 'business') {
      setLead((p) => ({ ...p, business: value }));
      pushBot('Where is your business mainly based or targeting customers?', 'location');
    } else if (step === 'location') {
      setLead((p) => ({ ...p, location: value }));
      pushBot('What is your #1 SEO goal right now? Tap an option or type your own:', 'goal');
    } else if (step === 'goal') {
      setLead((p) => ({ ...p, goal: value }));
      pushBot('Roughly what investment range feels comfortable for your project?', 'budget');
    } else if (step === 'budget') {
      setLead((p) => ({ ...p, budget: value }));
      pushBot("Awesome! Almost done. What's the best email address for Sourabh to reach you?", 'contactEmail');
    } else if (step === 'contactEmail') {
      setLead((p) => ({ ...p, contactEmail: value }));
      pushBot('And your phone or WhatsApp number? (Or type "Skip")', 'contactPhone');
    } else if (step === 'contactPhone') {
      const updated = { ...lead, contactPhone: value };
      setLead(updated);
      setTyping(true);
      setTimeout(() => {
        setTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: `summary-${Date.now()}`,
            sender: 'bot',
            text: `Perfect! Ready to send your details to ${data.seo.siteName} by email? Review below and hit "Send to Sourabh".`,
          },
        ]);
        setStep('confirm');
      }, 450);
    }
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    advance(input);
  };

  const whatsappSummary = encodeURIComponent(
    `Hi Sourabh! I chatted with your website assistant.\nName: ${lead.name}\nBusiness: ${lead.business}\nLocation: ${lead.location}\nGoal: ${lead.goal}\nBudget: ${lead.budget}\nEmail: ${lead.contactEmail}\nPhone: ${lead.contactPhone}`
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          className="w-[min(370px,calc(100vw-2rem))] max-h-[calc(100vh-22rem)] rounded-[2rem] overflow-hidden clay-card-static flex flex-col shadow-[0_28px_70px_-18px_rgba(27,38,33,0.34)] border border-sage/15"
          role="dialog"
          aria-label="SEO Discovery Chatbot"
        >
          {/* Header */}
          <div className="bg-gradient-to-br from-sage to-sage-deep text-white px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-full bg-white/15 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-cream" />
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#4ADE80] border-2 border-sage-deep" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm leading-tight">Sourabh’s SEO Assistant</h3>
                <p className="text-[11px] text-white/75">Quick business intake · Sends via FormSubmit</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleRestart}
                title="Restart chat"
                className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close chat"
                className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="h-[310px] min-h-0 overflow-y-auto px-4 py-4 space-y-3 bg-cream/70"
          >
            {messages.map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] px-4 py-2.5 text-[13px] leading-relaxed shadow-sm ${
                    m.sender === 'user'
                      ? 'bg-sage text-white rounded-[1.4rem] rounded-br-md'
                      : 'bg-white text-forest border border-sage/10 rounded-[1.4rem] rounded-bl-md'
                  }`}
                >
                  {m.text}
                </div>
              </motion.div>
            ))}

            {typing && (
              <div className="flex justify-start">
                <div className="bg-white border border-sage/10 rounded-[1.4rem] rounded-bl-md px-4 py-3 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-sage/50 animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-sage/50 animate-bounce [animation-delay:0.15s]" />
                  <span className="w-2 h-2 rounded-full bg-sage/50 animate-bounce [animation-delay:0.3s]" />
                </div>
              </div>
            )}

            {/* Quick reply pills */}
            {!typing && step === 'location' && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {LOCATION_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => advance(opt)}
                    className="px-3 py-1.5 rounded-full bg-sage-mist hover:bg-sage hover:text-white text-sage-deep text-xs font-semibold transition-all shadow-sm"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {!typing && step === 'goal' && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {GOAL_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => advance(opt)}
                    className="px-3 py-1.5 rounded-full bg-sage-mist hover:bg-sage hover:text-white text-sage-deep text-xs font-semibold transition-all shadow-sm"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {!typing && step === 'budget' && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {BUDGET_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => advance(opt)}
                    className="px-3 py-1.5 rounded-full bg-sage-mist hover:bg-sage hover:text-white text-sage-deep text-xs font-semibold transition-all shadow-sm"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {/* Summary confirm card */}
            {step === 'confirm' && (
              <div className="bg-white rounded-[1.5rem] p-3.5 border border-sage/15 shadow-sm text-xs space-y-1.5">
                <p><span className="font-semibold text-forest">Name:</span> {lead.name}</p>
                <p><span className="font-semibold text-forest">Business:</span> {lead.business}</p>
                <p><span className="font-semibold text-forest">Location:</span> {lead.location}</p>
                <p><span className="font-semibold text-forest">Goal:</span> {lead.goal}</p>
                <p><span className="font-semibold text-forest">Budget:</span> {lead.budget}</p>
                <p><span className="font-semibold text-forest">Email:</span> {lead.contactEmail}</p>
                <p><span className="font-semibold text-forest">Phone:</span> {lead.contactPhone}</p>
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => sendLeadToEmail(lead)}
                  className="mt-2 w-full py-2.5 rounded-full clay-btn-primary text-white text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" />
                  {sending ? 'Sending via FormSubmit...' : 'Send to Sourabh by Email'}
                </button>
              </div>
            )}

            {/* Done card */}
            {step === 'done' && (
              <div className="bg-sage-mist rounded-[1.5rem] p-3.5 border border-sage/20 space-y-2.5">
                <div className="flex items-start gap-2 text-xs text-sage-deep">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-sage" />
                  <span>{submitNote}</span>
                </div>
                <div className="flex gap-2">
                  <a
                    href={`https://wa.me/${data.contact.whatsappNumber}?text=${whatsappSummary}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2 rounded-full bg-[#25D366] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm hover:brightness-105"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Also send on WhatsApp
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Input Bar */}
          {step !== 'confirm' && step !== 'done' ? (
            <form
              onSubmit={handleSubmitForm}
              className="p-3 bg-white border-t border-sage/10 flex items-center gap-2"
            >
              <input
                type={step === 'contactEmail' ? 'email' : 'text'}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  step === 'name'
                    ? 'Type your name...'
                    : step === 'business'
                    ? 'Business name & URL...'
                    : step === 'contactEmail'
                    ? 'you@company.com'
                    : step === 'contactPhone'
                    ? '+91 98XXX XXXXX or Skip'
                    : 'Type your reply...'
                }
                className="flex-1 px-4 py-2.5 rounded-full text-xs clay-input"
              />
              <button
                type="submit"
                disabled={!input.trim() || typing}
                aria-label="Send message"
                className="w-10 h-10 rounded-full clay-btn-primary text-white flex items-center justify-center shrink-0 disabled:opacity-45"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <div className="p-3 bg-white border-t border-sage/10 flex items-center justify-between text-[11px] text-stone">
              <span>Want to share more details?</span>
              <button
                type="button"
                onClick={handleRestart}
                className="font-semibold text-sage hover:underline"
              >
                Start new chat
              </button>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
