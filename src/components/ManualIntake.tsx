"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Zap, MessageSquare, Copy, Check } from "lucide-react";
import { QUOTE_EMAIL, quoteMailtoHref } from "@/lib/contact";
import { CONTACT, QUOTE_RESPONSE_TIME } from "@/data/siteContent";
import { trackContactIntent } from "@/lib/analytics";

export function ManualIntake() {
  const [copyStatus, setCopyStatus] = React.useState<"idle" | "copied" | "failed">("idle");
  const copied = copyStatus === "copied";

  React.useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopyStatus("idle"), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copyEmail = async () => {
    if (!navigator.clipboard?.writeText) {
      setCopyStatus("failed");
      return;
    }
    try {
      await navigator.clipboard.writeText(QUOTE_EMAIL);
      setCopyStatus("copied");
      trackContactIntent("email", "copy", "quote");
    } catch {
      setCopyStatus("failed");
    }
  };

  return (
    <motion.div 
      initial={false}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-0 flex items-start justify-center p-4 pt-4 sm:pt-12 lg:items-center lg:pt-0"
    >
      <div className="w-full max-w-md p-8 rounded-[2.5rem] border border-white/10 bg-slate-950/80 backdrop-blur-xl shadow-2xl text-center">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-gold/10 border border-brand-gold/20 mb-6">
          <Clock className="w-6 h-6 text-brand-gold motion-safe:animate-pulse" />
        </div>
        
        <h2 className="text-2xl font-semibold text-slate-50 mb-3">Request a <span className="text-brand-gold">Quote</span></h2>
        <p className="text-slate-400 text-sm leading-relaxed mb-8">
          Email your design file and project details, or message us on WhatsApp.
          No 3D file yet? Tell us about your idea and we&apos;ll discuss what&apos;s possible.
        </p>

        <div className="space-y-4">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-gold/60">Send your project details</p>
          <div className="flex flex-col gap-3">
            <div className="flex gap-2">
              <a 
                href={quoteMailtoHref()}
                className="flex-[3] inline-flex items-center justify-center gap-2 rounded-xl bg-brand-gold px-4 py-3 text-sm font-semibold text-slate-950 shadow-[var(--brand-glow-gold)] transition hover:bg-brand-gold-bright active:scale-95"
              >
                Send Email
                <Zap className="w-3.5 h-3.5 fill-current" />
              </a>
              <button 
                onClick={copyEmail}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:border-brand-gold/50 hover:bg-slate-800 active:scale-95 group"
                title="Copy email address"
                aria-label={copied ? "Email address copied" : "Copy email address"}
              >
                <AnimatePresence mode="wait">
                  {copied ? (
                    <motion.div
                      key="check"
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.5, opacity: 0 }}
                    >
                      <Check className="w-4 h-4 text-emerald-400" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="copy"
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.5, opacity: 0 }}
                    >
                      <Copy className="w-4 h-4 text-slate-400 group-hover:text-brand-gold transition-colors" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>
            </div>
            <p className="text-xs text-slate-400" role="status">
              {copyStatus === "failed" ? "Copy unavailable. Select the address below instead." : copied ? "Email address copied." : "Email address:"}
            </p>
            <p className="select-all text-sm text-slate-200">{QUOTE_EMAIL}</p>

            <a 
              href={`https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent("Hi TaraForge3D, I'd like to get a quote for a 3D printing project!")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm font-semibold text-slate-100 transition hover:border-brand-gold/50 hover:bg-slate-800 active:scale-[0.98]"
            >
              WhatsApp Us
              <MessageSquare className="w-3.5 h-3.5" />
            </a>
          </div>
          <p className="text-[10px] text-slate-500 italic">{QUOTE_RESPONSE_TIME}</p>
        </div>
      </div>
    </motion.div>
  );
}
