import { Send, Upload } from "lucide-react";

/**
 * Artwork behind the contact card on the quote page. It only looks like a form:
 * it collects and sends nothing, and the page keeps it inert and hidden from
 * assistive technology. Real uploads belong to a separate quote service.
 */
export function QuoteBackdrop() {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-800/80 bg-slate-900/40 p-1px shadow-2xl">
      <div className="relative rounded-[23px] bg-slate-950/80 p-8 md:p-10 backdrop-blur-xl">
        <header className="mb-8">
          <div className="flex items-center gap-3 mb-8 group justify-center md:justify-start">
            <span className="h-px w-10 bg-brand-gold/50" />
            <span className="text-sm font-bold uppercase tracking-[0.4em] text-brand-gold text-center">
              Project Intake
            </span>
            <span className="h-px w-10 bg-brand-gold/50" />
          </div>
          <h2 className="text-3xl font-semibold text-slate-50">Share Your <span className="celestial-gradient-text">Concept</span></h2>
          <p className="mt-2 text-sm text-slate-400">Provide the details, we&apos;ll handle the crafting.</p>
        </header>

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Full Name <span className="text-brand-gold">*</span>
            </label>
            <input
              type="text"
              placeholder="Cyrus Vesper"
              className="w-full rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 text-slate-100 placeholder:text-slate-600 font-light"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Email Address <span className="text-brand-gold">*</span>
            </label>
            <input
              type="email"
              placeholder="cyrus@nebula.com"
              className="w-full rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 text-slate-100 placeholder:text-slate-600 font-light"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Service Type <span className="text-brand-gold">*</span>
            </label>
            <select
              className="w-full appearance-none rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 text-slate-100 font-light"
            >
              <option>Select Service Type</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Preferred Material <span className="text-brand-gold">*</span>
            </label>
            <select
              className="w-full appearance-none rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 text-slate-100 font-light"
            >
              <option>Select Preferred Material</option>
            </select>
          </div>

          <div className="col-span-full space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Upload Your Design (STL, STEP, STP, 3MF)</label>
            <div className="relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-800 bg-slate-900/30 p-8">
              <div className="relative z-10 text-center">
                <Upload className="mx-auto h-8 w-8 text-slate-600 mb-3" />
                <p className="text-sm text-slate-300">
                  <span className="text-brand-gold font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="mt-1 text-xs text-slate-500">Max file size: 25MB</p>
              </div>
            </div>
          </div>

          <div className="col-span-full space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Project Description <span className="text-brand-gold">*</span>
            </label>
            <textarea
              rows={4}
              placeholder="Tell us about the dimensions, usage, and any specific tolerances required..."
              className="w-full resize-none rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 text-slate-100 placeholder:text-slate-600 font-light"
            />
          </div>

          <div className="col-span-full pt-4">
            <div className="relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-brand-gold px-8 py-4 text-sm font-bold text-slate-950">
              <Send className="h-4 w-4" />
              Send to the Forge
            </div>
            <p className="mt-4 text-center text-[10px] text-slate-500 uppercase tracking-widest leading-relaxed">
              Your designs are safe with us. <br />
              Secure and private project handling.
            </p>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute -left-12 -top-12 h-40 w-40 rounded-full bg-brand-gold/5 blur-[60px] pointer-events-none" />
        <div className="absolute -right-12 -bottom-12 h-40 w-40 rounded-full bg-blue-500/5 blur-[60px] pointer-events-none" />
      </div>
    </div>
  );
}
