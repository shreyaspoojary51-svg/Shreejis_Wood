import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { BUSINESS_FACTS, IMAGES, PageRoute } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface ArchitecturalManifestoBandProps {
  onNavigate: (page: PageRoute) => void;
  onOpenBooking: (context?: string) => void;
}

const MANIFESTO_SEGMENTS: { text: string; italic?: boolean }[] = [
  { text: 'Instead of hidden particle board beneath dark showroom lacquer, ' },
  { text: 'every frame at our Kasheli bench ', italic: true },
  { text: 'begins as seasoned Burma Teak or Sheesham heartwood — ' },
  { text: 'inspected raw in daylight, ', italic: true },
  { text: 'locked with mortise-and-tenon joinery, and backed in writing for five years.' },
];

const PROVENANCE_RIBBON_ITEMS = [
  'Kiln-Seasoned Burma & CP Teak',
  'North Indian Solid Sheesham',
  'Drawbore Mortise & Tenon Joinery',
  'Raw Unpolished Frame Inspection',
  'Written 5-Year Structural Warranty',
  'Free MMR Doorstep Measurement',
  'Kasheli & Dargah Rd Workshop Since 2000',
];

export function ArchitecturalManifestoBand({
  onNavigate,
  onOpenBooking,
}: ArchitecturalManifestoBandProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [litSegments, setLitSegments] = useState<number>(MANIFESTO_SEGMENTS.length);

  // Subtle scroll-illuminated editorial text reveal (reduced-motion safe, zero layout thrash)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setLitSegments(MANIFESTO_SEGMENTS.length);
      return;
    }

    let rafId = 0;
    const syncReveal = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // Start illuminating once top enters 88% viewport, finish by 22% viewport
      const progress = Math.max(0, Math.min(1, (vh * 0.88 - rect.top) / (vh * 0.68)));
      const nextCount = Math.max(1, Math.min(MANIFESTO_SEGMENTS.length, Math.ceil(progress * MANIFESTO_SEGMENTS.length)));
      setLitSegments((prev) => (prev === nextCount ? prev : nextCount));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(syncReveal);
    };

    syncReveal();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <>
      <section
        ref={sectionRef}
        id="atelier-manifesto"
        aria-labelledby="manifesto-heading"
        className="py-24 sm:py-36 bg-[#F4F1EA] dark:bg-[#0E0D0B] text-[#141210] dark:text-[#F2EFE9] border-t border-[#E4DDD1] dark:border-[#24201B]"
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left 7 Cols: Monumental Light-Weight Architectural Statement */}
            <div className="lg:col-span-7 space-y-10">
              <div className="flex items-center gap-4 text-[11px] font-mono tracking-[0.18em] text-[#8C6937] dark:text-[#D2AF76]">
                <span>THE KASHELI ETHOS</span>
                <span aria-hidden="true" className="h-[1px] w-10 bg-[#B8925A]/50" />
                <span>EST. {BUSINESS_FACTS.justdialEstYear}</span>
              </div>

              <h2
                id="manifesto-heading"
                className="font-serif text-[clamp(2rem,3.6vw,3.45rem)] font-light leading-[1.16] tracking-[-0.015em]"
              >
                {MANIFESTO_SEGMENTS.map((seg, idx) => {
                  const isLit = idx < litSegments;
                  return (
                    <span
                      key={idx}
                      className={`transition-opacity duration-500 ${
                        seg.italic ? 'italic font-light text-[#7E5D30] dark:text-[#D6B47C]' : ''
                      } ${isLit ? 'opacity-100' : 'opacity-28'}`}
                    >
                      {seg.text}
                    </span>
                  );
                })}
              </h2>

              <div className="pt-8 border-t border-[#DFD8CB] dark:border-[#26221C] flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                <div>
                  <p className="font-serif text-xl font-normal text-[#141210] dark:text-[#F2EFE9]">
                    {BUSINESS_FACTS.contactPerson}
                  </p>
                  <p className="text-xs text-[#6A635A] dark:text-[#9F978C] mt-0.5">
                    Founder &amp; Master Woodworker · Shreeji&apos;s Wood, Bhiwandi
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-7">
                  <button
                    type="button"
                    onClick={() => onNavigate('materials')}
                    className="kinetic-link group inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.06em] uppercase text-[#141210] dark:text-[#F2EFE9] border-b border-[#141210]/30 dark:border-[#F2EFE9]/30 pb-1 hover:border-[#B8925A] transition-colors cursor-pointer"
                  >
                    <span className="kinetic-link-inner">
                      <span>Read Wood Charter</span>
                      <span className="text-[#8C6937] dark:text-[#D2AF76]">Read Wood Charter</span>
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#8C6937] dark:text-[#D2AF76]" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenBooking('Raw Timber Kasheli Bench Visit')}
                    className="kinetic-link group inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.06em] uppercase text-[#6A635A] dark:text-[#ABA396] hover:text-[#141210] dark:hover:text-[#F2EFE9] pb-1 transition-colors cursor-pointer"
                  >
                    <span className="kinetic-link-inner">
                      <span>Visit Kasheli Bench</span>
                      <span className="text-[#8C6937] dark:text-[#D2AF76]">Visit Kasheli Bench</span>
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Tall Museum-Framed Workshop Detail Plate */}
            <div className="lg:col-span-5">
              <figure className="space-y-4">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-[#1C1915]">
                  <ResilientImage
                    src={IMAGES.workshopJoinery}
                    alt="Master carpenter inspecting raw seasoned solid wood planks and joinery chisels at the Kasheli workbench"
                    className="w-full h-full transition-transform duration-1000 ease-out hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 border border-black/5 dark:border-white/10"
                  />
                </div>
                <figcaption className="flex items-center justify-between gap-4 text-[11px] font-mono text-[#6A635A] dark:text-[#9F978C] pt-1">
                  <span>PLATE 00 · RAW PLANKS BEFORE POLISH</span>
                  <span className="tabular-nums">&lt; 12% MC</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Architectural Obsidian Provenance Marquee Ribbon */}
      <div
        aria-label="Workshop Craft Standards"
        className="overflow-hidden bg-[#141210] text-[#E6E0D6] border-y border-white/10 py-4 select-none"
      >
        <div className="atelier-marquee-track items-center">
          {[0, 1].map((dup) => (
            <div key={dup} aria-hidden={dup === 1} className="flex items-center shrink-0">
              {PROVENANCE_RIBBON_ITEMS.map((item) => (
                <span key={`${dup}-${item}`} className="inline-flex items-center">
                  <span className="font-serif italic text-lg sm:text-xl font-light tracking-wide px-6 text-[#EAE4DA]/90 whitespace-nowrap">
                    {item}
                  </span>
                  <span
                    aria-hidden="true"
                    className="w-1 h-1 rounded-full bg-[#B8925A]"
                  />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
