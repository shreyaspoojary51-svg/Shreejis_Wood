import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, MapPin, ShieldCheck, X } from 'lucide-react';
import {
  BUSINESS_FACTS,
  IMAGES,
  LOCALITY_PROFILES,
  PageRoute,
  WoodSpeciesId,
} from '../data/catalog';
import { EstimatorCategoryId, FinishId } from '../utils/estimator';
import { computeHeroScrollTransforms } from '../utils/woodAtelier';
import { computeSunsetScrollState } from '../utils/sensoryEffects';
import { ArchitecturalManifestoBand } from './ArchitecturalManifestoBand';
import { HorizontalCollectionGallery } from './HorizontalCollectionGallery';
import { ViewportAtelier3D } from './ViewportAtelier3D';
import { BookFlipMonograph } from './BookFlipMonograph';
import { TorchlightGrainInspector } from './TorchlightGrainInspector';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { BespokePlanningAtelier } from './BespokePlanningAtelier';
import { StudioArchiveTrailStage } from './StudioArchiveTrailStage';
import { BuyerFaqBand } from './BuyerFaqBand';

type HeroMoodId = 'sunlit' | 'golden-sunset' | 'smoked-evening';

const HERO_MOODS: Record<
  HeroMoodId,
  { label: string; imgFilter: string; sunGradient: string; baseSunOpacity: number }
> = {
  sunlit: {
    label: 'By Day',
    imgFilter: 'contrast(1.03) saturate(1.03)',
    sunGradient:
      'radial-gradient(66% 58% at 76% 24%, rgba(226, 178, 114, 0.42) 0%, rgba(184, 146, 90, 0.16) 46%, transparent 76%)',
    baseSunOpacity: 0.15,
  },
  'golden-sunset': {
    label: 'Golden Hour',
    imgFilter: 'sepia(0.16) saturate(1.18) contrast(1.06) brightness(0.96)',
    sunGradient:
      'radial-gradient(72% 64% at 80% 30%, rgba(238, 152, 72, 0.64) 0%, rgba(184, 112, 42, 0.26) 46%, transparent 78%)',
    baseSunOpacity: 0.34,
  },
  'smoked-evening': {
    label: 'By Night',
    imgFilter: 'contrast(1.12) brightness(0.76) saturate(0.88)',
    sunGradient:
      'radial-gradient(58% 54% at 72% 38%, rgba(210, 165, 102, 0.36) 0%, rgba(132, 86, 36, 0.14) 46%, transparent 74%)',
    baseSunOpacity: 0.22,
  },
};

interface HeroRoomHotspot {
  id: string;
  label: string;
  species: string;
  priceRange: string;
  dimensions: string;
  category: EstimatorCategoryId;
  leftPct: string;
  topPct: string;
}

const HERO_ROOM_HOTSPOTS: HeroRoomHotspot[] = [
  {
    id: 'hero-sofa',
    label: 'Kasheli 3-Seater Sofa',
    species: 'Solid Burma Teak · Unbleached Linen',
    priceRange: '₹58,000 – ₹78,000',
    dimensions: '7.0 × 3.0 ft',
    category: 'sofa',
    leftPct: '59%',
    topPct: '56%',
  },
  {
    id: 'hero-table',
    label: 'Solid Plank Center Table',
    species: '1.5" Kiln-Seasoned Heartwood',
    priceRange: '₹26,000 – ₹38,000',
    dimensions: '4.0 × 2.5 ft',
    category: 'dining',
    leftPct: '53%',
    topPct: '72%',
  },
  {
    id: 'hero-console',
    label: 'Bespoke Side Console',
    species: 'Hand-Rubbed Satin Teak Finish',
    priceRange: '₹32,000 – ₹46,000',
    dimensions: '4.5 × 1.5 ft',
    category: 'tv-unit',
    leftPct: '77%',
    topPct: '50%',
  },
];

const SUNBEAM_MOTES = [
  { left: '62%', top: '26%', size: 2.5, dur: '10.5s', delay: '0s' },
  { left: '74%', top: '40%', size: 2, dur: '12s', delay: '1.8s' },
  { left: '82%', top: '22%', size: 3, dur: '9.5s', delay: '3.2s' },
  { left: '68%', top: '52%', size: 2, dur: '11.5s', delay: '4.6s' },
  { left: '86%', top: '46%', size: 2.5, dur: '13s', delay: '2.4s' },
];

interface HomePageProps {
  onNavigate: (page: PageRoute) => void;
  onStartEstimate: (
    category?: EstimatorCategoryId,
    preset?: {
      wood?: WoodSpeciesId;
      finish?: FinishId;
      lengthFt?: number;
      depthFt?: number;
    }
  ) => void;
  onOpenBooking: (context?: string) => void;
}

export function HomePage({
  onNavigate,
  onStartEstimate,
  onOpenBooking,
}: HomePageProps) {
  const [heroMood, setHeroMood] = useState<HeroMoodId>('sunlit');
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroMediaRef = useRef<HTMLDivElement | null>(null);
  const heroSunsetRef = useRef<HTMLDivElement | null>(null);
  const heroContentRef = useRef<HTMLDivElement | null>(null);
  const proofStripRef = useRef<HTMLDivElement | null>(null);

  // Scroll-scrubbed architectural hero aperture zoom, parallax & Golden-Hour Sunset sweep (GPU compositor only)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;

    const updateHero = () => {
      rafId = 0;
      const section = heroSectionRef.current;
      const media = heroMediaRef.current;
      const content = heroContentRef.current;
      if (!section || !media || !content) return;

      const rect = section.getBoundingClientRect();
      const total = Math.max(1, section.offsetHeight * 0.85);
      const progress = Math.max(0, Math.min(1, -rect.top / total));
      const { imageScale, imageTranslateY, contentOpacity, contentTranslateY } =
        computeHeroScrollTransforms(progress);
      const sunset = computeSunsetScrollState(progress);

      media.style.transform = `translate3d(0, ${imageTranslateY}px, 0) scale(${imageScale})`;
      content.style.transform = `translate3d(0, ${contentTranslateY}px, 0)`;
      content.style.opacity = String(contentOpacity);

      if (heroSunsetRef.current) {
        const moodBase = HERO_MOODS[heroMood].baseSunOpacity;
        heroSunsetRef.current.style.opacity = String(
          Math.min(0.7, moodBase + sunset.warmOverlayOpacity * 0.55)
        );
        heroSunsetRef.current.style.transform = `translate3d(0, ${sunset.sunGlowTranslateY}px, 0) scale(${sunset.sunGlowScale})`;
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateHero);
    };

    updateHero();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [heroMood]);

  const handleProofStripPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = proofStripRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--glass-x', `${Math.round(e.clientX - rect.left)}px`);
    el.style.setProperty('--glass-y', `${Math.round(e.clientY - rect.top)}px`);
  };

  const handleJumpToAtelier = () => {
    const el = document.getElementById('timber-atelier-3d');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const activeMood = HERO_MOODS[heroMood];
  const activeHotspot = HERO_ROOM_HOTSPOTS.find((h) => h.id === activeHotspotId) ?? null;

  return (
    <div className="bg-[#F4F1EA] dark:bg-[#0E0D0B]">
      {/* 1. CINEMA-FIRST ARCHITECTURAL HERO (ERA Residence × Oryzo.ai Framing) */}
      <section
        ref={heroSectionRef}
        className="relative min-h-[100svh] flex flex-col justify-between overflow-hidden bg-[#0E0D0B] pt-20 sm:pt-24"
      >
        <div
          ref={heroMediaRef}
          className="absolute inset-0 will-change-transform origin-center"
        >
          <img
            src={IMAGES.heroLiving}
            alt="Handcrafted solid Burma teak sofa and center table in a sunlit Indian living room"
            referrerPolicy="no-referrer"
            style={{ filter: activeMood.imgFilter }}
            className="w-full h-full object-cover object-center transition-[filter] duration-700"
          />
          {/* Measured Architectural Scrims — Keeps Right Living Room Luminous While Guaranteeing Left Contrast */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0E0D0B]/92 via-[#0E0D0B]/28 to-[#0E0D0B]/40"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0E0D0B]/84 via-[#0E0D0B]/38 to-transparent"
          />
          {/* Golden-Hour Sunset Scroll Architectural Light Sweep */}
          <div
            ref={heroSunsetRef}
            aria-hidden="true"
            style={{
              opacity: activeMood.baseSunOpacity,
              background: activeMood.sunGradient,
            }}
            className="absolute inset-0 will-change-transform mix-blend-screen pointer-events-none transition-[background] duration-700"
          />
          {/* Whisper-Subtle Sunbeam Dust Motes */}
          <div aria-hidden="true" className="hidden sm:block pointer-events-none absolute inset-0 overflow-hidden">
            {SUNBEAM_MOTES.map((mote, i) => (
              <span
                key={i}
                className="sunbeam-mote absolute rounded-full bg-[#EFE0C6]/65 blur-[0.5px]"
                style={
                  {
                    left: mote.left,
                    top: mote.top,
                    width: `${mote.size}px`,
                    height: `${mote.size}px`,
                    '--mote-dur': mote.dur,
                    '--mote-delay': mote.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </div>

        {/* Desktop Concentric Spatial Room Hotspots (Inspired by ERA Residence) */}
        <div className="hidden lg:block absolute inset-0 z-20 pointer-events-none">
          {HERO_ROOM_HOTSPOTS.map((spot) => {
            const isSelected = activeHotspotId === spot.id;
            return (
              <div
                key={spot.id}
                style={{ left: spot.leftPct, top: spot.topPct }}
                className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto"
              >
                <button
                  type="button"
                  data-testid={`hero-hotspot-${spot.id}`}
                  data-cursor="INSPECT"
                  aria-expanded={isSelected}
                  aria-label={`Inspect ${spot.label}: ${spot.priceRange}`}
                  onClick={() => setActiveHotspotId(isSelected ? null : spot.id)}
                  className="relative w-9 h-9 flex items-center justify-center cursor-pointer group focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D2AF76] rounded-full"
                >
                  <span
                    aria-hidden="true"
                    className="hotspot-halo absolute inset-0 rounded-full border border-[#F4F1EA]/55"
                  />
                  <span
                    aria-hidden="true"
                    className={`relative w-6 h-6 rounded-full border transition-all duration-300 flex items-center justify-center ${
                      isSelected
                        ? 'border-[#D2AF76] bg-[#0E0D0B]/90 scale-110'
                        : 'border-[#F4F1EA]/85 bg-[#0E0D0B]/40 group-hover:border-[#D2AF76] group-hover:scale-110'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-[#D2AF76]' : 'bg-[#F4F1EA]'
                      }`}
                    />
                  </span>
                </button>
              </div>
            );
          })}

          {/* Editorial Specimen Popover for Selected Room Hotspot */}
          {activeHotspot && (
            <div
              data-testid="hero-hotspot-popover"
              style={{
                left: `min(74%, ${activeHotspot.leftPct})`,
                top: activeHotspot.topPct,
              }}
              className="absolute translate-x-7 -translate-y-1/2 pointer-events-auto w-64 bg-[#0E0D0B]/94 border border-[#D2AF76]/45 rounded-[2px] p-4 text-[#F4F1EA] shadow-2xl"
            >
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#D2AF76]">
                  Room Specimen
                </p>
                <button
                  type="button"
                  onClick={() => setActiveHotspotId(null)}
                  aria-label="Close material details"
                  className="p-0.5 text-[#9F978C] hover:text-[#F4F1EA] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="font-serif text-[19px] font-light leading-tight mb-1">
                {activeHotspot.label}
              </p>
              <p className="text-[11px] leading-relaxed text-[#BDB5A8] mb-3">
                {activeHotspot.species}
              </p>
              <div className="border-t border-white/12 pt-2.5 flex items-end justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] text-[#D2AF76] tabular-nums">
                    {activeHotspot.priceRange}
                  </p>
                  <p className="font-mono text-[9px] text-[#847C71] mt-0.5">
                    {activeHotspot.dimensions}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onStartEstimate(activeHotspot.category)}
                  className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#F4F1EA] border-b border-[#D2AF76] pb-0.5 cursor-pointer hover:text-[#D2AF76]"
                >
                  Estimate
                </button>
              </div>
            </div>
          )}
        </div>

        <div
          ref={heroContentRef}
          className="relative z-10 max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-10 pt-10 sm:pt-14 pb-8 flex-1 flex flex-col justify-center will-change-transform"
        >
          <div className="max-w-3xl">
            <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#D2AF76] mb-5 flex items-center gap-2">
              <span className="w-5 h-px bg-[#D2AF76]" />
              Direct from our Bhiwandi workshop
            </p>

            <h1 className="font-serif font-light text-[#F4F1EA] text-[clamp(3rem,8vw,7rem)] leading-[0.88] tracking-[-0.035em] mb-6">
              Furniture shaped by hand,
              <span className="block italic text-[#D2AF76] mt-1">built around your home.</span>
            </h1>

            <p className="max-w-xl text-[15px] sm:text-[17px] leading-relaxed text-[#CFC7BB] mb-8">
              Solid Sheesham and Teak furniture, fitted interiors and careful restoration. Clear
              material specifications, indicative pricing and free doorstep measurement across
              Thane and MMR.
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => onStartEstimate('sofa')}
                className="group inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#F4F1EA] hover:bg-[#D2AF76] text-[#141210] text-xs font-semibold uppercase tracking-[0.1em] rounded-[2px] transition-colors cursor-pointer"
              >
                Start 60-Second Estimate
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </button>
              <button
                type="button"
                onClick={() => onOpenBooking('Free Doorstep Measurement Visit')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-[#F4F1EA]/30 hover:border-[#D2AF76] text-[#F4F1EA] text-xs font-medium uppercase tracking-[0.1em] rounded-[2px] transition-colors cursor-pointer"
              >
                Book Free Measurement
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-[#BDB5A8]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#D2AF76]" />
                Disclosed wood species
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#D2AF76]" />
                Bhiwandi · Thane · MMR
              </span>
            </div>
          </div>
        </div>

        <div className="relative z-20 max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-10 pb-5 sm:pb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-1 p-1 rounded-[2px] border border-white/15 bg-[#0E0D0B]/45 backdrop-blur-md">
              {(Object.entries(HERO_MOODS) as [HeroMoodId, (typeof HERO_MOODS)[HeroMoodId]][]).map(
                ([id, mood]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setHeroMood(id)}
                    aria-pressed={heroMood === id}
                    className={`px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] rounded-[1px] transition-colors cursor-pointer ${
                      heroMood === id
                        ? 'bg-[#F4F1EA] text-[#141210]'
                        : 'text-[#C7BFB3] hover:text-[#F4F1EA]'
                    }`}
                  >
                    {mood.label}
                  </button>
                )
              )}
            </div>
            <button
              type="button"
              onClick={handleJumpToAtelier}
              className="hidden sm:inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#C7BFB3] hover:text-[#D2AF76] transition-colors cursor-pointer"
            >
              Explore the interactive joinery atelier
              <span aria-hidden="true">↓</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. GLASS PROOF LEDGER */}
      <section className="relative z-20 -mt-px bg-[#0E0D0B] px-4 sm:px-6 lg:px-10 pb-12 sm:pb-16">
        <div
          ref={proofStripRef}
          onPointerMove={handleProofStripPointerMove}
          className="liquid-glass relative max-w-[1320px] mx-auto rounded-[2px] overflow-hidden border border-[#D2AF76]/22 bg-[#171410]/82"
        >
          <div className="liquid-glass-glow" aria-hidden="true" />
          <div className="relative grid grid-cols-2 lg:grid-cols-4">
            <div className="p-5 sm:p-6 border-b lg:border-b-0 border-r border-white/10">
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#8F867B] mb-2">
                Workshop Base
              </p>
              <p className="font-serif text-xl sm:text-2xl text-[#F4F1EA] font-light">Bhiwandi</p>
              <p className="text-[11px] text-[#9F978C] mt-1">Direct fabrication desk</p>
            </div>
            <div className="p-5 sm:p-6 border-b lg:border-b-0 lg:border-r border-white/10">
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#8F867B] mb-2">
                Material Standard
              </p>
              <p className="font-serif text-xl sm:text-2xl text-[#F4F1EA] font-light">Species disclosed</p>
              <p className="text-[11px] text-[#9F978C] mt-1">Timber and ply grades stated</p>
            </div>
            <div className="p-5 sm:p-6 border-r border-white/10">
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#8F867B] mb-2">
                Project Entry
              </p>
              <p className="font-serif text-xl sm:text-2xl text-[#F4F1EA] font-light">Indicative estimate</p>
              <p className="text-[11px] text-[#9F978C] mt-1">Before the workshop call</p>
            </div>
            <div className="p-5 sm:p-6">
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#8F867B] mb-2">
                Service Radius
              </p>
              <p className="font-serif text-xl sm:text-2xl text-[#F4F1EA] font-light">Thane &amp; MMR</p>
              <p className="text-[11px] text-[#9F978C] mt-1">Measurement by appointment</p>
            </div>
          </div>
        </div>
      </section>

      <ArchitecturalManifestoBand onStartEstimate={onStartEstimate} />
      <HorizontalCollectionGallery onStartEstimate={onStartEstimate} />

      <section id="timber-atelier-3d" className="scroll-mt-20">
        <ViewportAtelier3D
          onQuoteSelection={(wood, finish, category, dimensions) =>
            onStartEstimate(category, {
              wood,
              finish,
              lengthFt: dimensions?.lengthFt,
              depthFt: dimensions?.depthFt,
            })
          }
        />
      </section>

      <BookFlipMonograph onStartEstimate={onStartEstimate} />
      <TorchlightGrainInspector onStartEstimate={onStartEstimate} />
      <BeforeAfterSlider />
      <BespokePlanningAtelier
        onNavigate={onNavigate}
        onOpenBooking={onOpenBooking}
      />
      <StudioArchiveTrailStage onNavigate={onNavigate} />
      <BuyerFaqBand onOpenBooking={onOpenBooking} />

      {/* Local service reach */}
      <section className="border-t border-[#DDD5C8] dark:border-white/10 px-4 sm:px-6 lg:px-10 py-14 sm:py-18">
        <div className="max-w-[1320px] mx-auto grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8C6937] dark:text-[#D6B47C] mb-3">
              Workshop service map
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-light leading-[1.02] text-[#141210] dark:text-[#F4F1EA]">
              Measured locally. Built in Bhiwandi.
            </h2>
          </div>
          <div>
            <p className="text-sm leading-relaxed text-[#5C554C] dark:text-[#BDB5A8] mb-5 max-w-2xl">
              Measurement appointments are planned across our listed Thane and Mumbai Metropolitan
              Region service areas. Final access, timing and delivery charges are confirmed before
              fabrication.
            </p>
            <div className="flex flex-wrap gap-2">
              {LOCALITY_PROFILES.map((locality) => (
                <button
                  key={locality.slug}
                  type="button"
                  onClick={() => onNavigate('locations')}
                  className="px-3 py-2 border border-[#D8D0C2] dark:border-white/14 rounded-[2px] font-mono text-[10px] uppercase tracking-[0.1em] text-[#5C554C] dark:text-[#ABA396] hover:border-[#8C6937] dark:hover:border-[#D6B47C] hover:text-[#141210] dark:hover:text-[#F4F1EA] transition-colors cursor-pointer"
                >
                  {locality.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#141210] text-[#F4F1EA] px-4 sm:px-6 lg:px-10 py-16 sm:py-20">
        <div className="max-w-[1320px] mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-3xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D2AF76] mb-4">
              Start with one clear brief
            </p>
            <h2 className="font-serif text-4xl sm:text-6xl font-light leading-[0.98] tracking-[-0.025em]">
              Bring the room dimensions. We will bring the material clarity.
            </h2>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onStartEstimate('sofa')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#F4F1EA] hover:bg-[#D2AF76] text-[#141210] text-xs font-semibold uppercase tracking-[0.1em] rounded-[2px] transition-colors cursor-pointer"
            >
              Build an Estimate
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={`tel:${BUSINESS_FACTS.primaryPhoneE164}`}
              data-analytics-placement="homepage-final-cta"
              className="inline-flex items-center justify-center px-6 py-3.5 border border-[#F4F1EA]/25 hover:border-[#D2AF76] text-xs font-medium uppercase tracking-[0.1em] rounded-[2px] transition-colors"
            >
              Call the Workshop
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
