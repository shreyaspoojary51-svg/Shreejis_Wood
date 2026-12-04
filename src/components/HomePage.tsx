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
import { WoodJoineryAtelier3D } from './WoodJoineryAtelier3D';
import { CraftNarrativeScroll } from './CraftNarrativeScroll';
import { BookFlipMonograph } from './BookFlipMonograph';
import { TorchlightGrainInspector } from './TorchlightGrainInspector';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { HomePackageStudio } from './HomePackageStudio';
import { RoomFitStudio } from './RoomFitStudio';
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
                  {activeHotspot.dimensions}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveHotspotId(null)}
                  aria-label="Close room specification"
                  className="text-[#ABA396] hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <p className="font-serif text-xl font-normal leading-snug">{activeHotspot.label}</p>
              <p className="text-[11px] text-[#C6BEB2] mt-1">{activeHotspot.species}</p>
              <div className="mt-3 pt-2.5 border-t border-white/12 flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-[#F4F1EA] tabular-nums">
                  {activeHotspot.priceRange}
                </span>
                <button
                  type="button"
                  onClick={() => onStartEstimate(activeHotspot.category)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#D2AF76] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Price</span>
                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Main Hero Typography & Editorial Action Zone */}
        <div
          ref={heroContentRef}
          className="relative z-10 max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-10 my-auto py-10 sm:py-16 will-change-transform flex flex-col lg:flex-row lg:items-end justify-between gap-10 pointer-events-none"
        >
          <div className="max-w-2xl pointer-events-auto">
            <div className="editorial-reveal flex items-center gap-3 font-mono text-[11px] tracking-[0.18em] uppercase text-[#D6B47C] mb-6">
              <span>Kasheli &amp; Dargah Rd, Bhiwandi</span>
              <span aria-hidden="true" className="h-[1px] w-8 bg-[#D6B47C]/50" />
              <span>Est. {BUSINESS_FACTS.justdialEstYear}</span>
            </div>

            <h1 className="editorial-reveal-delay-1 font-serif text-[clamp(3.1rem,6vw,5.65rem)] font-light text-[#F4F1EA] leading-[0.98] tracking-[-0.025em] mb-7">
              Honest solid-wood,
              <span className="block italic font-light text-[#EAE0CE] mt-1">
                crafted to your room.
              </span>
            </h1>

            <p className="editorial-reveal-delay-2 text-sm sm:text-[16px] font-light text-[#E4DDD2]/88 leading-relaxed max-w-lg mb-10">
              Factory-direct seasoned Sheesham and Burma Teak — exact timber disclosed in writing,
              transparent budgets, and a 5-year structural warranty across Bhiwandi, Thane, Kalyan,
              and Mumbai.
            </p>

            {/* Disciplined Focal Hierarchy: 1 Sculptural Primary CTA + 1 Kinetic Hairline Link */}
            <div className="editorial-reveal-delay-2 flex flex-wrap items-center gap-6 sm:gap-8">
              <button
                type="button"
                onClick={() => onStartEstimate('sofa')}
                className="inline-flex items-center gap-3 px-7 py-4 rounded-[2px] bg-[#F4F1EA] hover:bg-[#D6B47C] text-[#141210] text-xs sm:text-[13px] font-semibold tracking-[0.06em] uppercase transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Estimate Your Cost in 60s</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleJumpToAtelier}
                className="kinetic-link group inline-flex items-center gap-2 py-2 text-xs sm:text-[13px] font-medium tracking-[0.06em] uppercase text-[#F4F1EA] border-b border-white/35 hover:border-[#D6B47C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="kinetic-link-inner">
                  <span>Inspect 3D Joinery Studio</span>
                  <span className="text-[#D6B47C]">Inspect 3D Joinery Studio</span>
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#D6B47C]" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right Editorial Utility: ERA-Style Minimalist BY DAY — GOLDEN HOUR — BY NIGHT Switcher */}
          <div className="hidden lg:flex flex-col items-end gap-4 shrink-0 pb-1 pointer-events-auto">
            <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#D6CFC4]/70">
              Room Light · Tap Circles to Inspect Pieces
            </span>
            <div
              role="group"
              aria-label="Hero Living Room Ambiance"
              className="inline-flex items-center gap-5 border-b border-white/18 pb-2"
            >
              {(Object.keys(HERO_MOODS) as HeroMoodId[]).map((id) => {
                const active = heroMood === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    data-testid={`hero-mood-${id}`}
                    onClick={() => setHeroMood(id)}
                    className={`relative pb-2 -mb-[9px] border-b text-[11px] font-mono tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-[#D6B47C] text-[#F4F1EA]'
                        : 'border-transparent text-[#CFC7BA]/65 hover:text-[#F4F1EA]'
                    }`}
                  >
                    {HERO_MOODS[id].label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Flush Architectural Hairline Proof Ledger + Scroll Cue */}
        <div
          ref={proofStripRef}
          onPointerMove={handleProofStripPointerMove}
          className="relative z-10 border-t border-white/14 bg-[#0E0D0B]/72 backdrop-blur-md liquid-glass-interactive overflow-hidden"
        >
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-5 grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-5 lg:gap-0 items-center text-[#F4F1EA]">
            <div className="lg:col-span-3 lg:pr-6 lg:border-r lg:border-white/10">
              <p className="font-serif text-2xl sm:text-[28px] font-light tabular-nums leading-none">
                Est. {BUSINESS_FACTS.justdialEstYear}
              </p>
              <p className="text-[11px] text-[#BFB7AA] mt-1.5">
                Justdial record · 10+ yrs IndiaMART
              </p>
            </div>
            <div className="lg:col-span-3 lg:px-6 lg:border-r lg:border-white/10">
              <p className="font-serif text-2xl sm:text-[28px] font-light tabular-nums leading-none">
                {BUSINESS_FACTS.justdialRating}★ · ~{BUSINESS_FACTS.justdialReviewsCount}
              </p>
              <p className="text-[11px] text-[#BFB7AA] mt-1.5">
                Public Justdial customer reviews
              </p>
            </div>
            <div className="lg:col-span-3 lg:px-6 lg:border-r lg:border-white/10">
              <p className="font-serif text-2xl sm:text-[28px] font-light tabular-nums leading-none">
                {BUSINESS_FACTS.justdialPhotoCount}+ Photos
              </p>
              <p className="text-[11px] text-[#BFB7AA] mt-1.5">
                Real workshop &amp; home installations
              </p>
            </div>
            <div className="lg:col-span-2 lg:px-6">
              <p className="font-serif text-2xl sm:text-[28px] font-light tabular-nums leading-none">
                5 Years
              </p>
              <p className="text-[11px] text-[#BFB7AA] mt-1.5">
                Written warranty &amp; wood disclosure
              </p>
            </div>
            {/* Quiet Architectural Scroll Cue */}
            <div className="hidden lg:flex lg:col-span-1 justify-end items-center gap-2.5">
              <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#BFB7AA]">
                Scroll
              </span>
              <span
                aria-hidden="true"
                className="relative w-[1px] h-8 bg-white/15 overflow-hidden block"
              >
                <span className="scroll-cue-beam absolute inset-x-0 top-0 h-1/2 bg-[#D6B47C]" />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. EDITORIAL MANIFESTO & PROVENANCE MARQUEE (ERA Residence Architectural Cadence) */}
      <ArchitecturalManifestoBand
        onNavigate={onNavigate}
        onOpenBooking={onOpenBooking}
      />

      {/* 3. SCROLL-PINNED HORIZONTAL ARCHITECTURAL COLLECTION CORRIDOR */}
      <HorizontalCollectionGallery
        onNavigate={onNavigate}
        onStartEstimate={(cat) => onStartEstimate(cat)}
      />

      {/* 4. INTERACTIVE 3-PIECE 3D SOLID TIMBER, JOINERY, SCALE & X-RAY CAD STUDIO (THREE.JS WEBGL) */}
      <WoodJoineryAtelier3D
        onQuoteSelection={(wood, finish, category, dimensions) =>
          onStartEstimate(category ?? 'dining', {
            wood,
            finish,
            lengthFt: dimensions?.lengthFt,
            depthFt: dimensions?.depthFt,
          })
        }
      />

      {/* 5. SCROLL-DRIVEN 5-CHAPTER WORKSHOP CRAFT NARRATIVE (LIQUID AMBER POUR SCROLL) */}
      <CraftNarrativeScroll onOpenEstimator={() => onStartEstimate('sofa')} />

      {/* 6. INTERACTIVE 3D BOOK FLIP CRAFT MONOGRAPH */}
      <BookFlipMonograph
        onOpenBooking={onOpenBooking}
        onStartEstimate={() => onStartEstimate('dining')}
      />

      {/* 7. WORKSHOP TORCHLIGHT (FLASHLIGHT MODE) + GLASS SHATTER VENEER MYTH-BUSTER */}
      <TorchlightGrainInspector
        onOpenBooking={onOpenBooking}
        onNavigateMaterials={() => onNavigate('materials')}
      />

      {/* 8. BEFORE & AFTER FURNITURE POLISHING & RESTORATION SHOWCASE (POND RIPPLE) */}
      <section
        id="restoration-showcase"
        aria-labelledby="restoration-heading"
        className="py-24 sm:py-32 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-5 space-y-6">
            <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#8C6937] dark:text-[#D2AF76]">
              Heritage Polishing &amp; Restoration · Est. 2000
            </p>
            <h2
              id="restoration-heading"
              className="font-serif text-4xl sm:text-5xl font-light tracking-[-0.02em] text-[#141210] dark:text-[#F2EFE9] leading-[1.06]"
            >
              Don&apos;t replace heirloom timber —{' '}
              <span className="italic font-light text-[#8C6937] dark:text-[#D6B47C]">
                restore it.
              </span>
            </h2>
            <p className="text-[15px] leading-relaxed text-[#524C44] dark:text-[#BDB5A8]">
              Before expanding into full-room furniture manufacturing, Shreeji&apos;s Wood earned
              its reputation across Bhiwandi and Thane for specialist furniture polishing. We strip
              sun-damaged lacquer, tighten loose joints, and hand-rub 5 coats of satin oil or
              melamine in 3 to 5 days.
            </p>

            <dl className="grid grid-cols-2 gap-6 py-5 border-y border-[#DFD8CB] dark:border-[#26221C]">
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#736B60] dark:text-[#9F978C]">
                  Typical Restoration
                </dt>
                <dd className="font-mono text-base font-medium text-[#141210] dark:text-[#F2EFE9] tabular-nums mt-1.5">
                  ₹12,000 – ₹28,000
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#736B60] dark:text-[#9F978C]">
                  Turnaround Window
                </dt>
                <dd className="font-mono text-base font-medium text-[#141210] dark:text-[#F2EFE9] tabular-nums mt-1.5">
                  3 – 5 Days
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center gap-6 pt-1">
              <button
                type="button"
                onClick={() => onStartEstimate('polishing')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-[2px] bg-[#141210] dark:bg-[#F4F1EA] hover:bg-[#8C6937] dark:hover:bg-[#D6B47C] text-[#F4F1EA] dark:text-[#141210] text-xs font-semibold tracking-[0.06em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Estimate Polishing Cost</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onOpenBooking('Heirloom Furniture Polishing Inspection')}
                className="kinetic-link text-xs font-medium tracking-[0.06em] uppercase text-[#141210] dark:text-[#F2EFE9] border-b border-[#141210]/30 dark:border-white/30 pb-1 hover:border-[#B8925A] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="kinetic-link-inner">
                  <span>Book On-Site Inspection</span>
                  <span className="text-[#8C6937] dark:text-[#D6B47C]">Book On-Site Inspection</span>
                </span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <BeforeAfterSlider />
          </div>
        </div>
      </section>

      {/* 9. FULL-HOME SOLID-WOOD PACKAGE & HONEST VALUE COMPARISON STUDIO */}
      <HomePackageStudio onOpenBooking={onOpenBooking} />

      {/* 10. ARCHITECTURAL ROOM-FIT & APARTMENT LIFT-CLEARANCE BLUEPRINT STUDIO */}
      <RoomFitStudio
        onLoadIntoEstimator={(category, dims) =>
          onStartEstimate(category, { lengthFt: dims.lengthFt, depthFt: dims.depthFt })
        }
        onOpenBooking={onOpenBooking}
      />

      {/* 11. STUDIO ARCHIVE PHOTO TRAIL + FOLLOW-TEXT STAGE */}
      <StudioArchiveTrailStage onNavigate={onNavigate} />

      {/* 12. BUYER QUESTIONS ANSWERED OPENLY (MIRRORS SCHEMA.ORG FAQPAGE) */}
      <BuyerFaqBand onNavigate={onNavigate} onOpenBooking={onOpenBooking} />

      {/* 13. TRUST & LOCALITY ARCHITECTURE BAND */}
      <section
        aria-labelledby="trust-band-heading"
        className="py-24 sm:py-28 bg-[#0E0D0B] text-[#F4F1EA] border-t border-white/10"
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] uppercase text-[#D6B47C]">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Why Bhiwandi &amp; Thane Homeowners Trust Kasheli Direct</span>
              </div>
              <h2
                id="trust-band-heading"
                className="font-serif text-4xl sm:text-5xl font-light tracking-[-0.02em] leading-[1.06]"
              >
                Every plank disclosed.{' '}
                <span className="italic font-light text-[#D6B47C]">
                  Every range published before you call.
                </span>
              </h2>
              <p className="text-[15px] font-light text-[#CFC7BA] leading-relaxed max-w-2xl">
                Stop guessing whether a showroom sofa hides particle board beneath dark polish.
                Inspect your unsanded frame in Kasheli, track every workshop milestone on your
                phone, and receive a written 5-year structural warranty at installation.
              </p>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenBooking('Free Doorstep Measurement Visit')}
                  className="px-7 py-3.5 rounded-[2px] bg-[#F4F1EA] hover:bg-[#D6B47C] text-[#141210] text-xs font-semibold tracking-[0.06em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Book Free Measurement
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('materials')}
                  className="px-6 py-3.5 rounded-[2px] border border-white/25 hover:border-[#D6B47C] text-[#F4F1EA] text-xs font-medium tracking-[0.06em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Read Warranty &amp; Wood Guide
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('tracker')}
                  className="kinetic-link text-xs font-medium tracking-[0.06em] uppercase text-[#D6B47C] pb-0.5 border-b border-[#D6B47C]/40 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="kinetic-link-inner">
                    <span>Preview Live Order Tracker →</span>
                    <span className="text-[#F4F1EA]">Preview Live Order Tracker →</span>
                  </span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 border border-white/14 rounded-[2px] p-7 sm:p-8 bg-white/[0.02]">
              <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] uppercase text-[#D6B47C] mb-6">
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Direct Workshop Service Areas (MMR)</span>
              </div>

              <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                {LOCALITY_PROFILES.map((loc) => (
                  <button
                    key={loc.slug}
                    type="button"
                    onClick={() => onNavigate('locations')}
                    className="text-left group cursor-pointer"
                  >
                    <p className="font-serif text-xl font-light text-[#F4F1EA] group-hover:text-[#D6B47C] transition-colors">
                      {loc.name}
                    </p>
                    <p className="font-mono text-[11px] text-[#9F978C] mt-0.5">
                      {loc.driveFromWorkshop}
                    </p>
                  </button>
                ))}
              </div>

              <div className="mt-7 pt-5 border-t border-white/12 flex items-center justify-between text-xs text-[#ABA396]">
                <span>Showroom: Dargah Rd, Bhiwandi 421302</span>
                <a
                  href={`tel:${BUSINESS_FACTS.primaryPhoneRaw}`}
                  className="font-mono text-[#F4F1EA] hover:text-[#D6B47C]"
                >
                  {BUSINESS_FACTS.primaryPhone}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
