import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SITE_NAME } from "@/lib/siteMetadata";

const title = "Page not found";
const description = "This page does not exist or has moved.";

// Next adds noindex to not-found pages; clear the inherited homepage signals.
export const metadata: Metadata = {
  title,
  description,
  robots: null,
  alternates: { canonical: null },
  openGraph: { title: `${title} | ${SITE_NAME}`, description },
  twitter: { title: `${title} | ${SITE_NAME}`, description },
};

const secondaryClass = "inline-flex min-h-12 items-center justify-center rounded-full border border-brand-gold/60 bg-slate-900/50 px-6 py-3 text-sm font-semibold text-slate-100 transition-colors hover:border-brand-gold hover:bg-slate-800/70";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col text-slate-50">
      <Navbar />
      <section id="main-content" tabIndex={-1} className="flex flex-1 items-center px-6 py-24 lg:px-4">
        <div className="section-max-width text-center">
          <p className="text-sm font-bold uppercase tracking-[0.4em] text-brand-gold">404</p>
          <h1 className="mt-5 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            Page <span className="celestial-gradient-text">not found</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl leading-relaxed text-slate-300">
            The link may be old or mistyped. You can head home, browse our prints or ask us for a quote.
          </p>
          <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
            <Link href="/quote" className="inline-flex min-h-12 items-center justify-center rounded-full bg-brand-gold px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-brand-gold-bright">Get a quote</Link>
            <Link href="/" className={secondaryClass}>Home</Link>
            <Link href="/gallery" className={secondaryClass}>Gallery</Link>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
