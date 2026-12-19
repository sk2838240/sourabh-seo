import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, Mail, MessageCircle, Sparkles, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { ChatbotWidget } from './ChatbotWidget';

export function FloatingActions() {
  const { data } = useSite();
  const [chatOpen, setChatOpen] = useState(false);

  const whatsappHref = `https://wa.me/${data.contact.whatsappNumber}?text=${encodeURIComponent(
    data.contact.whatsappDefaultText
  )}`;

  return (
    <div className="fixed bottom-5 right-4 sm:right-6 z-40 flex flex-col items-end gap-3 pointer-events-none">
      {/* Chatbot panel positioned right above the action stack */}
      <div className="pointer-events-auto">
        <ChatbotWidget open={chatOpen} onClose={() => setChatOpen(false)} />
      </div>

      {/* Right-corner stacked vertical buttons: Call, WhatsApp, Email, then Chatbot below */}
      <div className="pointer-events-auto flex flex-col items-end gap-2.5">
        {/* Call */}
        <motion.a
          whileHover={{ scale: 1.08, x: -3 }}
          whileTap={{ scale: 0.95 }}
          href={`tel:${data.contact.phoneHref}`}
          aria-label={`Call ${data.contact.phoneDisplay}`}
          title={`Call ${data.contact.phoneDisplay}`}
          className="group relative flex items-center justify-center w-12 h-12 rounded-full bg-sage text-white floating-action-shadow"
        >
          <Phone className="w-5 h-5" />
          <span className="pointer-events-none absolute right-14 px-3 py-1 rounded-full bg-forest text-white text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
            Call {data.contact.phoneDisplay}
          </span>
        </motion.a>

        {/* WhatsApp */}
        <motion.a
          whileHover={{ scale: 1.08, x: -3 }}
          whileTap={{ scale: 0.95 }}
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          title="Chat on WhatsApp"
          className="group relative flex items-center justify-center w-12 h-12 rounded-full bg-[#25D366] text-white floating-action-shadow"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="pointer-events-none absolute right-14 px-3 py-1 rounded-full bg-forest text-white text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
            WhatsApp
          </span>
        </motion.a>

        {/* Email */}
        <motion.a
          whileHover={{ scale: 1.08, x: -3 }}
          whileTap={{ scale: 0.95 }}
          href={`mailto:${data.contact.email}`}
          aria-label={`Email ${data.contact.email}`}
          title={`Email ${data.contact.email}`}
          className="group relative flex items-center justify-center w-12 h-12 rounded-full bg-forest text-white floating-action-shadow"
        >
          <Mail className="w-5 h-5" />
          <span className="pointer-events-none absolute right-14 px-3 py-1 rounded-full bg-forest text-white text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
            Email Sourabh
          </span>
        </motion.a>

        {/* Chatbot toggle button BELOW Call / WhatsApp / Email */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.07, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setChatOpen((v) => !v)}
          aria-label="Open SEO Assistant Chatbot"
          className="group relative flex items-center justify-center gap-2 rounded-full bg-gradient-to-br from-terra to-[#be633f] text-white h-12 w-12 sm:w-auto sm:px-4 floating-action-shadow"
        >
          {chatOpen ? (
            <>
              <X className="w-5 h-5" />
              <span className="text-xs font-semibold hidden sm:inline">Close Chat</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 sm:w-4 sm:h-4" />
              <span className="text-xs font-semibold hidden sm:inline">Ask SEO Bot</span>
              <span className="absolute top-1.5 right-1.5 sm:static w-2 h-2 rounded-full bg-white animate-pulse" />
            </>
          )}
        </motion.button>
      </div>
    </div>
  );
}
