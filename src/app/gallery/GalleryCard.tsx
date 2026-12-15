"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Expand } from "lucide-react";
import { fadeIn } from "@/lib/animations";
import { trackEvent } from "@/lib/analytics";
import type { GalleryItem } from "@/data/gallery";
import { galleryPhotosFor } from "@/lib/galleryPhotos";
import galleryPreviews from "@/data/gallery-performance-images.json";

const widthClasses = { 1: "", 2: "lg:col-span-2", 3: "lg:col-span-3" };
const heightClasses = { 1: "", 2: "lg:row-span-2", 3: "lg:row-span-3" };

export function GalleryCard({ item, index, fillTabletRow = false, paused = false, onOpen }: {
  item: GalleryItem;
  index: number;
  fillTabletRow?: boolean;
  paused?: boolean;
  onOpen: (photoIndex: number, trigger: HTMLElement) => void;
}) {
  const photos = galleryPhotosFor(item);
  const [active, setActive] = React.useState(0);
  const [hovered, setHovered] = React.useState(false);
  const [focusWithin, setFocusWithin] = React.useState(false);
  const [inView, setInView] = React.useState(false);
  const [pageVisible, setPageVisible] = React.useState(true);
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const cardRef = React.useRef<HTMLElement | null>(null);
  const imageButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const titleButtonRef = React.useRef<HTMLButtonElement | null>(null);

  React.useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(media.matches);
    updateMotion(); media.addEventListener("change", updateMotion);
    return () => media.removeEventListener("change", updateMotion);
  }, []);
  React.useEffect(() => {
    const updateVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);
  React.useEffect(() => {
    const node = cardRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  React.useEffect(() => {
    if (paused || !item.presentation?.autoplay || photos.length < 2 || hovered || focusWithin || !inView || !pageVisible || reducedMotion) return;
    const timer = window.setInterval(() => setActive(value => (value + 1) % photos.length), 5000);
    return () => window.clearInterval(timer);
  }, [paused, item.presentation?.autoplay, photos.length, hovered, focusWithin, inView, pageVisible, reducedMotion]);

  const current = photos[Math.min(active, photos.length - 1)];
  // Only known immutable assets have variants. New managed photos keep their
  // original source until variants are added; the full-size dialog is unchanged.
  const preview = galleryPreviews.find(photo => photo.source === current?.src);
  const mobilePaintWidth = current?.fit === "contain" ? Math.ceil(210 * current.width / current.height * current.zoom) : null;
  const mobileSizes = mobilePaintWidth ? `min(calc(100vw - 98px), ${mobilePaintWidth}px)` : "calc(100vw - 98px)";
  const width = item.presentation?.widthSpan ?? 1;
  const height = item.presentation?.heightSpan ?? 1;
  const horizontalAtTablet = fillTabletRow && width > 1;
  const entrance = fadeIn(index * 0.08);
  const move = (direction: number) => setActive(value => (value + direction + photos.length) % photos.length);

  return (
    <motion.article
      ref={cardRef}
      data-gallery-entry={item.id}
      {...entrance}
      initial={index === 0 ? false : entrance.initial}
      onViewportEnter={() => trackEvent("gallery_item_view", "engagement", item.title, undefined, { category: item.category })}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocusWithin(true)}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false); }}
      onClick={event => {
        if ((event.target as Element).closest("button, a")) return;
        const trigger = imageButtonRef.current ?? titleButtonRef.current;
        if (trigger) onOpen(Math.min(active, Math.max(0, photos.length - 1)), trigger);
      }}
      className={`group relative flex min-h-[390px] min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-800/80 bg-gradient-to-br ${item.gradient} p-6 shadow-[0_20px_90px_rgba(15,23,42,0.95)] ${horizontalAtTablet ? "sm:flex-row sm:items-stretch sm:gap-6" : width > 1 ? "lg:flex-row lg:items-stretch lg:gap-6" : ""} ${fillTabletRow ? `sm:col-span-2 ${width === 1 ? "lg:col-span-1" : ""}` : ""} ${widthClasses[width]} ${heightClasses[height]}`}
    >
      <div className="pointer-events-none absolute inset-0 opacity-80 transition-opacity group-hover:opacity-100" style={{ background: `radial-gradient(circle at center, ${item.accent}, transparent 70%)` }} />
      {current && (
        <div className={`relative mb-5 min-h-[210px] w-full flex-1 ${horizontalAtTablet ? "sm:mb-0 sm:min-h-0 sm:w-[55%] sm:flex-none" : width > 1 ? "lg:mb-0 lg:min-h-0 lg:w-[55%] lg:flex-none" : ""} ${current.framed ? "overflow-hidden rounded-lg border border-white/10 bg-slate-950/50" : "overflow-visible"}`}>
          <button
            ref={imageButtonRef}
            type="button"
            aria-label={`View project: ${item.title} — photos and details`}
            aria-haspopup="dialog"
            onClick={event => onOpen(Math.min(active, photos.length - 1), event.currentTarget)}
            className={`absolute inset-0 cursor-zoom-in rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-gold ${current.framed ? "overflow-hidden" : "overflow-visible"}`}
          >
            <picture>
              {preview && (
                <source type="image/webp" srcSet={[...preview.widths.map(width => `/images/performance/${preview.name}-${width}.webp ${width}w`), `${preview.source} ${preview.originalWidth}w`].join(", ")} sizes={width === 1 ? `(max-width: 639px) ${mobileSizes}, (max-width: 1024px) 40vw, 360px` : `(max-width: 639px) ${mobileSizes}, 60vw`} />
              )}
              <Image
              key={current.src}
              src={current.src}
              alt={current.alt}
              fill
              loading={index === 0 && active === 0 ? "eager" : "lazy"}
              fetchPriority={index === 0 && active === 0 ? "high" : "auto"}
              sizes={width === 3 ? "(max-width: 1024px) 100vw, 90vw" : width === 2 ? "(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 60vw" : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"}
              className={current.fit === "cover" ? "object-cover" : "object-contain"}
              style={{ objectPosition: `${current.focusX}% ${current.focusY}%`, transform: `scale(${current.zoom})`, transformOrigin: `${current.focusX}% ${current.focusY}%`, maskImage: current.edgeFade ? "radial-gradient(ellipse 74% 76% at center, black 58%, transparent 100%), linear-gradient(to bottom, black 75%, transparent 100%)" : undefined, maskComposite: current.edgeFade ? "intersect" : undefined }}
              />
            </picture>
            <span className="pointer-events-none absolute right-2 top-2 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/85 px-3 py-2 text-[10px] font-semibold text-slate-100 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 motion-reduce:transition-none">
              <Expand className="size-3.5" aria-hidden="true" /> View project
            </span>
          </button>
          {photos.length > 1 && (
            <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-2" aria-label={`Photos of ${item.title}`}>
              <button type="button" aria-label={`Previous photo of ${item.title}`} onClick={() => move(-1)} className="grid size-9 place-items-center rounded-full border border-white/20 bg-slate-950/80 text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold">‹</button>
              <div className="flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full bg-slate-950/80 px-2 py-2" aria-label={`${active + 1} of ${photos.length} photos`}>
                {photos.map((photo, slideIndex) => (
                  <button key={`${photo.src}-${slideIndex}`} type="button" aria-label={`Show photo ${slideIndex + 1} of ${item.title}`} aria-pressed={slideIndex === active} onClick={() => setActive(slideIndex)} className={`size-6 shrink-0 rounded-full border border-white/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold ${slideIndex === active ? "bg-brand-gold" : "bg-white/30 hover:bg-white/70"}`} />
                ))}
              </div>
              <button type="button" aria-label={`Next photo of ${item.title}`} onClick={() => move(1)} className="grid size-9 place-items-center rounded-full border border-white/20 bg-slate-950/80 text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold">›</button>
            </div>
          )}
        </div>
      )}
      <div className={`relative flex flex-col gap-5 justify-between ${horizontalAtTablet ? "sm:min-w-0 sm:flex-1 sm:py-3" : width > 1 ? "lg:min-w-0 lg:flex-1 lg:py-3" : ""}`}>
        <div>
          <span className="mb-2 block break-words text-[10px] font-bold uppercase tracking-widest text-slate-400">{item.category}</span>
          <h2 className="break-words text-lg font-semibold text-slate-100 transition-colors group-hover:text-white">
            <button ref={titleButtonRef} type="button" aria-haspopup="dialog" onClick={event => onOpen(Math.min(active, Math.max(0, photos.length - 1)), event.currentTarget)} className="cursor-zoom-in rounded text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-gold">{item.title}</button>
          </h2>
          <p className="mt-2 break-words text-xs font-normal leading-relaxed text-slate-200">{item.description}</p>
        </div>
        <div className="flex flex-wrap gap-2">{item.tags.map(tag => <span key={tag} className="max-w-full break-words rounded-full border border-slate-700/50 bg-slate-900/60 px-2 py-0.5 text-[10px] text-slate-300">{tag}</span>)}</div>
      </div>
    </motion.article>
  );
}
