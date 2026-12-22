import * as React from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { QuoteBackdrop } from "@/components/QuoteBackdrop";
import { ManualIntake } from "@/components/ManualIntake";
import { ShieldCheck, Clock, Zap } from "lucide-react";
import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/siteMetadata";
import { CUSTOMER_JOURNEY, PAYMENT_TERMS, PRODUCTION_TIMING, QUOTE_RESPONSE_TIME } from "@/data/siteContent";

export const metadata: Metadata = createPageMetadata(
  "3D Print Quotes Bangalore & Across India",
  "Request a custom 3D print quote from our Bangalore studio. Email your design for a response within 24 hours, with shipping available across India.",
  "/quote"
);

export default function QuotePage() {
  return (
    <main className="relative flex min-h-screen flex-col selection:bg-brand-gold/20">
      <Navbar />

      <section id="main-content" tabIndex={-1} className="relative flex flex-col items-center justify-center overflow-hidden py-24 lg:py-32">
        <div className="section-max-width relative px-6 lg:px-4">
          <aside aria-label="Business enquiries" className="mb-10 rounded-2xl border border-brand-gold/25 bg-brand-gold/5 p-5 sm:p-6">
            <Link href="/b2b" data-track="quote_business_cta" className="inline-flex min-h-11 items-center gap-3 text-sm font-semibold text-brand-gold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-gold">
              Business, club or event order?<span aria-hidden="true">↗</span>
            </Link>
            <p className="mt-1 text-sm leading-relaxed text-slate-300">Explore business printing for project-specific quotes, payment milestones and production schedules.</p>
          </aside>
          <div className="grid gap-16 lg:grid-cols-2 lg:items-start">
            
            <div className="relative order-1 lg:order-2">
              <div aria-hidden="true" inert className="opacity-50 pointer-events-none filter blur-[1px] grayscale">
                <QuoteBackdrop />
              </div>
              <ManualIntake />
            </div>

            {/* Context & Trust (Second on mobile) */}
            <div className="order-2 lg:order-1">
              <div className="flex items-center gap-3 mb-6 group justify-start">
                <span className="h-px w-10 bg-brand-gold/50" />
                <span className="text-sm font-bold uppercase tracking-[0.4em] text-brand-gold">
                  Precision Printing for Everyone
                </span>
                <span className="h-px w-10 bg-brand-gold/50" />
              </div>
              
              <h1 className="text-balance text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl lg:text-6xl">
                Bring your <span className="celestial-gradient-text">ideas to life</span>
              </h1>
              
              <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-slate-400 font-light">
                Whether it&apos;s a personal project, a community gift, or a custom component, we&apos;re here to help. Share your designs and we&apos;ll handle the rest.
              </p>

              <section aria-labelledby="next-steps-heading" className="mt-10 rounded-3xl border border-slate-800/80 bg-slate-900/30 p-6 sm:p-8">
                <h2 id="next-steps-heading" className="text-2xl font-semibold text-slate-50">What happens next?</h2>
                <ol className="mt-6 space-y-5">
                  {CUSTOMER_JOURNEY.map((step) => (
                    <li key={step.number} className="flex gap-4">
                      <span className="shrink-0 font-semibold text-brand-gold">{step.number}</span>
                      <div>
                        <h3 className="font-semibold text-slate-100">{step.title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-slate-400">{step.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <p className="mt-6 border-t border-slate-800 pt-4 text-sm leading-relaxed text-slate-300">{PRODUCTION_TIMING}</p>
              </section>

              <div className="mt-12 space-y-8">
                <div className="flex gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-900 border border-slate-800">
                    <Clock className="w-5 h-5 text-brand-gold" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-100">Personalized Support</h3>
                    <p className="mt-1 text-sm text-slate-400 leading-relaxed">{QUOTE_RESPONSE_TIME} We&apos;ll confirm what is needed to finalise your quote.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-900 border border-slate-800">
                    <ShieldCheck className="w-5 h-5 text-brand-gold" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-100">Design Confidentiality</h3>
                    <p className="mt-1 text-sm text-slate-400 leading-relaxed">Your files are for production review only and never shared with external parties.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-900 border border-slate-800">
                    <Zap className="w-5 h-5 text-brand-gold" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-100">Attention to Detail</h3>
                    <p className="mt-1 text-sm text-slate-400 leading-relaxed">We optimize your design for the best finish and strength based on how you plan to use it.</p>
                  </div>
                </div>
              </div>

              <div className="mt-12 rounded-2xl border border-brand-gold/30 bg-brand-gold/5 p-6">
                <h2 className="text-lg font-semibold text-slate-100">Payment terms</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{PAYMENT_TERMS}</p>
                <Link href="/shipping-returns" className="mt-3 inline-block text-sm text-brand-gold underline underline-offset-4 hover:text-brand-gold-bright">Shipping, returns and refunds</Link>
              </div>
              
              <div className="mt-12 rounded-3xl border border-slate-800/40 bg-slate-900/20 p-6 backdrop-blur-sm">
                <h2 className="font-semibold text-slate-100">Still preparing your file?</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">Send what you have and describe the part you need. We&apos;ll discuss printability before you confirm the project.</p>
              </div>
            </div>
            
          </div>
        </div>

        {/* Background Visual Components */}
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-[800px] h-[800px] bg-brand-gold/5 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-blue-500/5 blur-[120px] rounded-full pointer-events-none" />
      </section>

      <Footer />
    </main>
  );
}
