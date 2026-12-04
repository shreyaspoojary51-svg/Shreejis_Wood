import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Box, MapPin, ShieldCheck } from 'lucide-react';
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
    label: 'Sunlit Teak',
    imgFilter: 'contrast(1.02) saturate(1.04)',
    sunGradient:
      'radial-gradient(68% 60% at 78% 22%, rgba(236, 154, 72, 0.52) 0%, rgba(200, 121, 42, 0.22) 45%, transparent 76%)',
    baseSunOpacity: 0.16,
  },
  'golden-sunset': {
    label: 'Golden Sunset',
    imgFilter: 'sepia(0.18) saturate(1.22) contrast(1.06) brightness(0.98)',
    sunGradient:
      'radial-gradient(74% 66% at 82% 28%, rgba(246, 146, 56, 0.72) 0%, rgba(200, 102, 28, 0.32) 46%, transparent 78%)',
    baseSunOpacity: 0.36,
  },
  'smoked-evening': {
    label: 'Evening Walnut',
    imgFilter: 'contrast(1.12) brightness(0.82) saturate(0.92)',
    sunGradient:
      'radial-gradient(62% 58% at 74% 34%, rgba(224, 156, 86, 0.44) 0%, rgba(154, 86, 22, 0.16) 45%, transparent 74%)',
    baseSunOpacity: 0.22,
  },
};

const SUNBEAM_MOTES = [
  { left: '62%', top: '28%', size: 3, dur: '9.5s', delay: '0s' },
  { left: '74%', top: '42%', size: 2.5, dur: '11s', delay: '1.8s' },
  { left: '81%', top: '24%', size: 3.5, dur: '8.5s', delay: '3.2s' },
  { left: '68%', top: '54%', size: 2, dur: '10.5s', delay: '4.6s' },
  { left: '86%', top: '48%', size: 3, dur: '12s', delay: '2.4s' },
  { left: '56%', top: '38%', size: 2, dur: '9s', delay: '5.5s' },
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
          Math.min(0.75, moodBase + sunset.warmOverlayOpacity * 0.65)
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

  return (
    <div className="bg-[#FAF8F3] dark:bg-[#161411]">
      {/* 1. SCROLL-SCRUBBED FULL-BLEED ARCHITECTURAL HERO */}
      <section
        ref={heroSectionRef}
        className="relative min-h-[88svh] flex flex-col justify-between overflow-hidden bg-[#181512] pt-20 sm:pt-24"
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
            className="w-full h-full object-cover object-center transition-[filter] duration-500"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#161411]/94 via-[#161411]/46 to-[#161411]/35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#161411]/84 via-[#161411]/42 to-transparent"
          />
          {/* Golden-Hour Sunset Scroll Architectural Light Sweep */}
          <div
            ref={heroSunsetRef}
            aria-hidden="true"
            style={{
              opacity: activeMood.baseSunOpacity,
              background: activeMood.sunGradient,
            }}
            className="absolute inset-0 will-change-transform mix-blend-screen pointer-events-none transition-[background] duration-500"
          />
          {/* Subtle Floating Golden Timber-Dust Motes in Sunbeam */}
          <div aria-hidden="true" className="hidden sm:block pointer-events-none absolute inset-0 overflow-hidden">
            {SUNBEAM_MOTES.map((mote, i) => (
              <span
                key={i}
                className="sunbeam-mote absolute rounded-full bg-[#F5CFA0]/75 blur-[0.5px]"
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

        <div
          ref={heroContentRef}
          className="relative z-10 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 my-auto py-8 sm:py-14 will-change-transform flex flex-col lg:flex-row lg:items-end justify-between gap-8"
        >
          <div className="max-w-3xl">
            <p className="editorial-reveal text-xs sm:text-sm font-medium text-[#E8B178] mb-4">
              Kasheli &amp; Dargah Rd, Bhiwandi · Solid Timber Craftsmanship Since 2000
            </p>

            <h1 className="editorial-reveal-delay-1 font-serif text-[clamp(2.65rem,5.2vw,4.65rem)] font-semibold text-[#FAF8F3] leading-[1.04] tracking-tight mb-6">
              Honest solid-wood furniture, crafted to your room.
            </h1>

            <p className="editorial-reveal-delay-2 text-base sm:text-lg text-[#EAE4DA]/90 leading-relaxed max-w-2xl mb-9">
              Factory-direct seasoned Sheesham and Burma Teak furniture—with exact timber
              disclosed in writing, transparent budget ranges, and a 5-year structural warranty
              across Bhiwandi, Thane, Kalyan, and Mumbai.
            </p>

            <div className="editorial-reveal-delay-2 flex flex-wrap items-center gap-4 sm:gap-6">
              <button
                type="button"
                onClick={() => onStartEstimate('sofa')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-md bg-[#C8792A] hover:bg-[#A9621F] text-white text-sm sm:text-[15px] font-semibold transition-transform duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Estimate Your Cost in 60s</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleJumpToAtelier}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-md border border-white/28 hover:border-[#E8B178] text-sm sm:text-[15px] font-medium text-[#FAF8F3] hover:text-[#E8B178] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Box className="w-4 h-4" aria-hidden="true" />
                <span>Inspect 3D Joinery Studio</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('portfolio')}
                className="inline-flex items-center gap-2 py-3 text-sm sm:text-[15px] font-medium text-[#FAF8F3]/90 hover:text-[#E8B178] border-b border-white/35 hover:border-[#E8B178] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Real Projects</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Unobtrusive Architectural Ambiance Light Switcher (Desktop Bottom-Right of Hero) */}
          <div className="hidden lg:flex flex-col items-end gap-2 shrink-0 pb-1">
            <span className="font-mono text-[10px] tracking-wider text-[#D4CCC0]/80">
              19.2813° N, 73.0483° E · LIVE ROOM LIGHT
            </span>
            <div
              role="group"
              aria-label="Hero Living Room Ambiance"
              className="inline-flex items-center gap-1 p-1 rounded-md liquid-glass border border-white/15"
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
                    className={`px-3 py-1.5 rounded text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#C8792A] text-white'
                        : 'text-[#EAE4DA]/80 hover:text-white'
                    }`}
                  >
                    {HERO_MOODS[id].label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Interactive Specular Liquid Glass Proof Strip (Verified Public Facts Only) */}
        <div
          ref={proofStripRef}
          onPointerMove={handleProofStripPointerMove}
          className="relative z-10 border-t border-white/18 liquid-glass liquid-glass-interactive overflow-hidden"
        >
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 text-[#FAF8F3]">
            <div>
              <p className="font-serif text-2xl sm:text-3xl font-semibold tabular-nums">
                Est. {BUSINESS_FACTS.justdialEstYear}
              </p>
              <p className="text-xs text-[#D1C9BC] mt-0.5">
                Justdial record · 10+ yrs IndiaMART
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl sm:text-3xl font-semibold tabular-nums">
                {BUSINESS_FACTS.justdialRating}★ · ~{BUSINESS_FACTS.justdialReviewsCount}
              </p>
              <p className="text-xs text-[#D1C9BC] mt-0.5">
                Public Justdial customer reviews
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl sm:text-3xl font-semibold tabular-nums">
                {BUSINESS_FACTS.justdialPhotoCount}+ Photos
              </p>
              <p className="text-xs text-[#D1C9BC] mt-0.5">
                Real workshop &amp; home installations
              </p>
            </div>
            <div>
              <p className="font-serif text-2xl sm:text-3xl font-semibold tabular-nums">
                5 Years
              </p>
              <p className="text-xs text-[#D1C9BC] mt-0.5">
                Written frame warranty &amp; wood disclosure
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SCROLL-PINNED HORIZONTAL ARCHITECTURAL COLLECTION CORRIDOR */}
      <HorizontalCollectionGallery
        onNavigate={onNavigate}
        onStartEstimate={(cat) => onStartEstimate(cat)}
      />

      {/* 3. INTERACTIVE 3-PIECE 3D SOLID TIMBER, JOINERY, SCALE & X-RAY CAD STUDIO (THREE.JS WEBGL) */}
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

      {/* 4. SCROLL-DRIVEN 5-CHAPTER WORKSHOP CRAFT NARRATIVE (LIQUID AMBER POUR SCROLL) */}
      <CraftNarrativeScroll onOpenEstimator={() => onStartEstimate('sofa')} />

      {/* 5. INTERACTIVE 3D BOOK FLIP CRAFT MONOGRAPH */}
      <BookFlipMonograph
        onOpenBooking={onOpenBooking}
        onStartEstimate={() => onStartEstimate('dining')}
      />

      {/* 6. WORKSHOP TORCHLIGHT (FLASHLIGHT MODE) + GLASS SHATTER VENEER MYTH-BUSTER */}
      <TorchlightGrainInspector
        onOpenBooking={onOpenBooking}
        onNavigateMaterials={() => onNavigate('materials')}
      />

      {/* 7. BEFORE & AFTER FURNITURE POLISHING & RESTORATION SHOWCASE (POND RIPPLE) */}
      <section
        id="restoration-showcase"
        aria-labelledby="restoration-heading"
        className="py-20 sm:py-28 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-medium text-[#9A5616] dark:text-[#E29A52]">
              Heritage Polishing &amp; Restoration · Est. 2000
            </p>
            <h2
              id="restoration-heading"
              className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#1F1C18] dark:text-[#F0ECE4] leading-[1.1]"
            >
              Don&apos;t replace real heirloom timber—restore it.
            </h2>
            <p className="text-[15px] leading-relaxed text-[#4E4840] dark:text-[#C4BCB0]">
              Before expanding into full-room furniture manufacturing, Shreeji&apos;s Wood earned
              its reputation across Bhiwandi and Thane for specialist furniture polishing. We strip
              sun-damaged lacquer, tighten loose joints, and hand-rub 5 coats of satin oil or
              melamine in 3 to 5 days.
            </p>

            <dl className="grid grid-cols-2 gap-6 py-5 border-y border-[#E5DDD0] dark:border-[#2E2A24]">
              <div>
                <dt className="text-xs text-[#6B6257] dark:text-[#ABA396]">Typical Restoration</dt>
                <dd className="font-mono text-base font-medium text-[#1F1C18] dark:text-[#F0ECE4] tabular-nums mt-1">
                  ₹12,000 – ₹28,000
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#6B6257] dark:text-[#ABA396]">Turnaround Window</dt>
                <dd className="font-mono text-base font-medium text-[#1F1C18] dark:text-[#F0ECE4] tabular-nums mt-1">
                  3 – 5 Days
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => onStartEstimate('polishing')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#C8792A] hover:bg-[#A9621F] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Estimate Polishing Cost</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onOpenBooking('Heirloom Furniture Polishing Inspection')}
                className="text-sm font-medium text-[#1F1C18] dark:text-[#F0ECE4] hover:text-[#9A5616] dark:hover:text-[#E29A52] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Book on-site inspection
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <BeforeAfterSlider />
          </div>
        </div>
      </section>

      {/* 8. FULL-HOME SOLID-WOOD PACKAGE & HONEST VALUE COMPARISON STUDIO */}
      <HomePackageStudio onOpenBooking={onOpenBooking} />

      {/* 9. ARCHITECTURAL ROOM-FIT & APARTMENT LIFT-CLEARANCE BLUEPRINT STUDIO */}
      <RoomFitStudio
        onLoadIntoEstimator={(category, dims) =>
          onStartEstimate(category, { lengthFt: dims.lengthFt, depthFt: dims.depthFt })
        }
        onOpenBooking={onOpenBooking}
      />

      {/* 10. STUDIO ARCHIVE PHOTO TRAIL + FOLLOW-TEXT STAGE */}
      <StudioArchiveTrailStage onNavigate={onNavigate} />

      {/* 11. BUYER QUESTIONS ANSWERED OPENLY (MIRRORS SCHEMA.ORG FAQPAGE) */}
      <BuyerFaqBand onNavigate={onNavigate} onOpenBooking={onOpenBooking} />

      {/* 12. TRUST & LOCALITY ARCHITECTURE BAND */}
      <section
        aria-labelledby="trust-band-heading"
        className="py-20 bg-[#1F1C18] text-[#FAF8F3] border-t border-[#2E2A24]"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#E8B178]">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Why Bhiwandi &amp; Thane Homeowners Trust Our Kasheli Workshop</span>
              </div>
              <h2
                id="trust-band-heading"
                className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.1]"
              >
                Every plank disclosed. Every price range published before you call.
              </h2>
              <p className="text-[15px] text-[#D4CCC0] leading-relaxed max-w-2xl">
                Stop guessing whether a showroom sofa hides particle board beneath dark polish.
                Inspect your unsanded frame in Kasheli, track every workshop milestone on your
                phone, and receive a written 5-year structural warranty at installation.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenBooking('Free Doorstep Measurement Visit')}
                  className="px-6 py-3.5 rounded-md bg-[#C8792A] hover:bg-[#A9621F] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Book Free Measurement
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('materials')}
                  className="px-5 py-3.5 rounded-md border border-white/25 hover:border-[#E8B178] text-[#FAF8F3] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Read Warranty &amp; Wood Guide
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('tracker')}
                  className="text-sm font-medium text-[#E8B178] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Preview Live Order Tracker →
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 border border-white/15 rounded-md p-6 sm:p-7 bg-white/[0.03]">
              <div className="flex items-center gap-2 text-xs font-medium text-[#E8B178] mb-4">
                <MapPin className="w-4 h-4" aria-hidden="true" />
                <span>Direct Workshop Service Areas (MMR)</span>
              </div>

              <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                {LOCALITY_PROFILES.map((loc) => (
                  <button
                    key={loc.slug}
                    type="button"
                    onClick={() => onNavigate('locations')}
                    className="text-left group cursor-pointer"
                  >
                    <p className="font-serif text-xl text-[#FAF8F3] group-hover:text-[#E8B178] transition-colors">
                      {loc.name}
                    </p>
                    <p className="text-xs text-[#BDB4A7]">{loc.driveFromWorkshop}</p>
                  </button>
                ))}
              </div>

              <div className="mt-6 pt-5 border-t border-white/12 flex items-center justify-between text-xs text-[#BDB4A7]">
                <span>Showroom: Dargah Rd, Bhiwandi 421302</span>
                <a
                  href={`tel:${BUSINESS_FACTS.primaryPhoneRaw}`}
                  className="font-mono text-[#FAF8F3] hover:text-[#E8B178]"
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
