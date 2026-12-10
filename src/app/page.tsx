import * as React from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HeroClient, ServiceCards, CoreValues, FAQSection } from "./HomeClient";
import Link from "next/link";
import Image from "next/image";
import { HeroTransformation } from "./HeroTransformation";

export default function HomePage() {
  return (
    <main className="relative flex min-h-screen flex-col selection:bg-brand-gold/20">
      <Navbar />

      {/* Hero Section - Optimized for LCP */}
      <section id="main-content" tabIndex={-1} className="relative flex min-h-[calc(100dvh-4rem)] flex-col justify-center overflow-hidden py-20 lg:min-h-[calc(100dvh-5rem)]">
        <div className="section-max-width relative px-4 sm:px-6 lg:px-4">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.9fr)] lg:gap-x-6 lg:gap-y-0">
          <HeroClient>
            <div className="flex items-center gap-3 mb-6 group justify-center sm:justify-start">
              <span className="h-px w-12 bg-brand-gold/50" />
              <span className="text-sm sm:text-base font-bold uppercase tracking-[0.4em] text-brand-gold">
                3D Printing Studio
              </span>
              <span className="h-px w-12 bg-brand-gold/50" />
            </div>

            <h1 className="mt-5 text-balance text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl lg:text-6xl text-center sm:text-left">
              Your best ideas.{" "}
              <span className="celestial-gradient-text">Tangible and tough.</span>
            </h1>

            <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-slate-300 lg:text-lg">
              From precision-engineered parts to unique custom creations... almost any idea, finished to perfection, delivered into your hands.
              <span className="block mt-4 text-slate-100 italic">
                <span className="text-brand-gold font-medium not-italic">TaraForge3D.</span> Wish on a star, watch it come to life.
              </span>
            </p>

            <div className="mt-6 flex flex-col gap-4 text-sm sm:flex-row sm:items-center sm:gap-6">
              <Link
                href="/quote"
                data-track="hero_primary_cta"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-gold px-5 py-2.5 text-sm font-semibold text-slate-950 shadow-[var(--brand-glow-gold)] transition hover:bg-brand-gold-bright hover:scale-105"
              >
                <span>Get a quote</span>
                <span className="text-xs font-medium text-slate-900/80">
                  <span aria-hidden="true">· </span>Files or ideas welcome
                </span>
              </Link>
              <Link
                href="/gallery"
                data-track="hero_secondary_cta"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-brand-gold/60 bg-slate-900/75 px-5 py-2.5 text-sm font-semibold text-slate-50 shadow-[0_6px_24px_rgba(217,174,84,0.14)] transition-all hover:border-brand-gold hover:bg-slate-800/90 hover:shadow-[0_8px_28px_rgba(217,174,84,0.22)] hover:scale-105"
                aria-label="Explore our custom 3D print gallery and portfolio"
              >
                Explore Custom Print Gallery
                <span className="h-1.5 w-1.5 rounded-full bg-brand-gold shadow-[0_0_8px_rgba(217,174,84,0.7)]" />
              </Link>
            </div>

          </HeroClient>
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <HeroTransformation />
          </div>
            <div className="flex flex-wrap gap-4 justify-center sm:justify-start lg:col-start-1 lg:row-start-2 lg:mt-8">
              {[
                { label: "Quote First", sub: "Timing confirmed with you" },
                { label: "Small Run Support", sub: "Creative-Focused" },
                { label: "Local Artisan Studio", sub: "Hand-finished with care" }
              ].map((badge, idx) => (
                <div key={idx} className="flex flex-col items-center sm:items-start gap-1 rounded-2xl border border-slate-800/60 bg-slate-900/40 px-4 py-3 backdrop-blur-sm transition hover:border-brand-gold/30 hover:bg-slate-900/60 group/badge">
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-gold/70 group-hover/badge:bg-brand-gold transition-colors" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 group-hover/badge:text-slate-200 transition-colors">{badge.label}</span>
                  </div>
                  <span className="text-xs font-medium text-slate-100 pl-3.5">{badge.sub}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <ServiceCards />
      <section id="business-printing" aria-labelledby="business-printing-heading" className="border-b border-slate-800/40 px-6 py-12 lg:px-4 lg:py-16">
        <div className="section-max-width grid items-center gap-8 overflow-hidden rounded-3xl border border-brand-gold/25 bg-gradient-to-br from-blue-500/10 via-slate-900/60 to-purple-500/10 p-7 sm:p-10 md:grid-cols-[minmax(0,1fr)_240px] lg:gap-12">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">For businesses, teams & communities</p>
            <h2 id="business-printing-heading" className="mt-5 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              Custom prints for your <span className="celestial-gradient-text">next business project.</span>
            </h2>
            <p className="mt-5 max-w-xl leading-relaxed text-slate-300">
              Custom gifts, event pieces and branded batches, made in Bangalore and shipped across India.
            </p>
            <Link href="/b2b" data-track="home_business_cta" className="mt-7 inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-brand-gold px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-brand-gold-bright focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-gold">
              Explore business printing<span aria-hidden="true">↗</span>
            </Link>
          </div>
          <figure className="min-w-0 text-center">
            <picture>
              <source
                type="image/webp"
                srcSet="/images/performance/bcc-bag-tag-256.webp 256w, /images/performance/bcc-bag-tag-384.webp 384w, /images/b2b/bcc-bag-tag-cutout.webp 688w"
                sizes="(min-width: 640px) 147px, 129px"
              />
              <Image src="/images/b2b/bcc-bag-tag-cutout.webp" alt="White Bangalore Chess Club event bag tag with a black knight emblem" width={688} height={1200} sizes="240px" className="mx-auto h-56 w-auto object-contain drop-shadow-[0_18px_20px_rgba(0,0,0,0.35)] sm:h-64" />
            </picture>
            <figcaption className="mt-4 text-xs leading-relaxed text-slate-400">Bangalore Chess Club · Custom event bag tags</figcaption>
          </figure>
        </div>
      </section>
      <CoreValues />
      <section id="about" className="relative border-b border-slate-800/40 bg-slate-950/30 px-6 py-12 lg:px-4 lg:py-20">
        <div className="section-max-width">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            {/* Left Content */}
            <div>
              <h2 className="text-3xl font-semibold text-slate-50 sm:text-4xl">Why <span className="celestial-gradient-text">TaraForge3D?</span></h2>
              <p className="mt-6 text-pretty text-base leading-relaxed text-slate-400 font-light">
                High-precision 3D printing services, from industrial prototypes to custom artisan creations — just for you.
              </p>
              
              <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
                {[
                  { title: "Precision Focus", desc: "Tight tolerances for mechanical parts." },
                  { title: "Material Mastery", desc: "Optimized for PETG durability and PLA aesthetics." },
                  { title: "Engineering Advisory", desc: "Professional design review for every submission." },
                  { title: "Scalable Batching", desc: "Reliable consistency for small-run manufacturing." },
                  { title: "Unbeatable Pricing", desc: "Professional-tier printing at rates that challenge the market." }
                ].map((point, idx) => (
                  <div key={idx} className="flex gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-900 border border-slate-800">
                      <span className="text-brand-gold">✶</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-brand-gold">{point.title}</h3>
                      <p className="mt-1 text-sm text-slate-500">{point.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Content - Visual */}
            <div className="flex flex-col items-center group">
              <div className="relative aspect-[4/3] w-[90%] overflow-hidden">
                <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-105">
                  <Image
                    src="/images/jet-engine.webp"
                    alt="3D Printed Jet Engine Model"
                    fill
                    sizes="(max-width: 1024px) 90vw, 550px"
                    className="h-full w-full object-contain"
                    style={{
                      maskImage: 'linear-gradient(to top, black 80%, transparent 100%)',
                      WebkitMaskImage: 'linear-gradient(to top, black 80%, transparent 100%)',
                    }}
                  />
                </div>
              </div>

              <div className="mt-2 flex flex-col items-center gap-2 text-center">
                <div className="flex items-center gap-3 rounded-xl border border-slate-700/50 bg-slate-950/40 px-4 py-2 backdrop-blur-sm">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-gold shadow-[0_0_8px_var(--brand-gold)]" />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-200 leading-tight">Jet Engine Model</span>
                    <span className="text-[8px] font-bold uppercase tracking-widest text-brand-gold/70 leading-tight">Complex Assembly</span>
                  </div>
                </div>
                <p className="text-[10px] text-slate-500 font-light italic">*Featured model printed for personal use</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FAQSection />

      <Footer />
    </main>
  );
}
