"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { fadeIn } from "@/lib/animations";
import { TestimonialMarquee } from "@/components/TestimonialMarquee";
import { trackCTA } from "@/lib/analytics";
import { CONTACT } from "@/data/siteContent";

import { galleryItems } from "@/data/gallery";
import { GalleryCard } from "./GalleryCard";
import { GalleryProjectModal } from "./GalleryProjectModal";


export default function GalleryClient() {
  const [selection, setSelection] = React.useState<{ index: number; photoIndex: number; trigger: HTMLElement } | null>(null);
  const closeProject = React.useCallback(() => setSelection(null), []);
  return (
    <main className="relative flex min-h-screen flex-col text-slate-50">
      <Navbar />
      
      {/* Header */}
      <section id="main-content" tabIndex={-1} className="relative overflow-hidden pt-16 pb-4 sm:pt-20 sm:pb-6 lg:pt-24 lg:pb-8">
        <div className="section-max-width px-6 lg:px-4">
          <motion.div {...fadeIn(0.05)} initial={false}>
            <h1 className="text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl lg:text-6xl text-center sm:text-left mt-8">
              The <span className="celestial-gradient-text">Gallery</span>
            </h1>
            <p className="max-w-2xl text-pretty text-base text-slate-300 text-center sm:text-left">
              Browse our portfolio of custom components and prototypes. From singular one-offs to small-batch production, every print reflects our commitment to quality.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="pb-16 sm:pb-24 pt-4">
        <div className="section-max-width px-6 lg:px-4">
          {galleryItems.length === 0 && <p className="text-slate-300">New projects will be shared here soon.</p>}
          <div 
            className="grid gap-6 sm:grid-cols-2 lg:auto-rows-[minmax(360px,max-content)] lg:grid-cols-3"
          >
            {galleryItems.map((item, idx) => (
              <GalleryCard key={item.id} item={item} index={idx} fillTabletRow={galleryItems.length % 2 === 1 && idx === galleryItems.length - 1} paused={selection !== null} onOpen={(photoIndex, trigger) => setSelection({ index: idx, photoIndex, trigger })} />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="relative border-y border-slate-800/70 bg-slate-950/70 py-16 sm:py-24">
        <div className="section-max-width px-6 lg:px-4">
          <motion.div className="text-center mb-12" {...fadeIn(0.05)}>
            <h2 className="text-sm font-semibold uppercase tracking-[0.22em] text-brand-gold/80">
              Our Professional Commitment
            </h2>
            <p className="mt-4 text-2xl font-medium text-slate-50">
              Recent projects and <span className="celestial-gradient-text">client stories</span>
            </p>
          </motion.div>
        </div>
        
        <TestimonialMarquee />
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="section-max-width px-6 text-center">
          <motion.div {...fadeIn(0.1)}>
            <h2 className="text-3xl font-semibold text-slate-50 mb-6">Ready to start your next project?</h2>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row sm:flex-wrap">
              <a
                href={`mailto:${CONTACT.email}`}
                onClick={() => trackCTA('get_quote_gallery', `mailto:${CONTACT.email}`)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-gold px-8 py-3 text-base font-semibold text-slate-950 shadow-[var(--brand-glow-gold)] transition hover:bg-brand-gold-bright hover:scale-105"
              >
                Get a Quote Now
              </a>
              <Link href="/b2b" onClick={() => trackCTA("gallery_business_cta", "/b2b")} className="inline-flex min-h-12 items-center justify-center rounded-full border border-brand-gold/60 bg-slate-900/50 px-8 py-3 text-base font-semibold text-slate-100 transition-colors hover:border-brand-gold hover:bg-slate-800/70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-gold">
                Business & event orders
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
      {selection && (
        <GalleryProjectModal
          item={galleryItems[selection.index]}
          initialPhotoIndex={selection.photoIndex}
          returnFocusTo={selection.trigger}
          onClose={closeProject}
        />
      )}
    </main>
  );
}
