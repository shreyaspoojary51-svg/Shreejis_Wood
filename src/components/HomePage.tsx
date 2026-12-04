import React, { useEffect, useRef } from 'react';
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
import { StudioArchiveTrailStage } from './StudioArchiveTrailStage';

interface HomePageProps {
  onNavigate: (page: PageRoute) => void;
  onStartEstimate: (
    category?: EstimatorCategoryId,
    preset?: { wood?: WoodSpeciesId; finish?: FinishId }
  ) => void;
  onOpenBooking: (context?: string) => void;
}

export function HomePage({
  onNavigate,
  onStartEstimate,
  onOpenBooking,
}: HomePageProps) {
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroMediaRef = useRef<HTMLDivElement | null>(null);
  const heroSunsetRef = useRef<HTMLDivElement | null>(null);
  const heroContentRef = useRef<HTMLDivElement | null>(null);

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
        heroSunsetRef.current.style.opacity = String(sunset.warmOverlayOpacity);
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
  }, []);

  const handleJumpToAtelier = () => {
    const el = document.getElementById('timber-atelier-3d');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="bg-[#FAF8F3] dark:bg-[#161411]">
      {/* 1. SCROLL-SCRUBBED FULL-BLEED ARCHITECTURAL HERO */}
      <section
        ref={heroSectionRef}
        className="relative min-h-[88svh] flex flex-col justify-between overflow-hidden bg-[#181512] pt-20 sm:pt-28"
      >
        <div
          ref={heroMediaRef}
          className="absolute inset-0 will-change-transform origin-center"
        >
          <img
            src={IMAGES.heroLiving}
            alt="Handcrafted solid Burma teak sofa and center table in a sunlit Indian living room"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#161411]/94 via-[#161411]/48 to-[#161411]/35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#161411]/82 via-[#161411]/42 to-transparent"
          />
          {/* Golden-Hour Sunset Scroll Architectural Light Sweep */}
          <div
            ref={heroSunsetRef}
            aria-hidden="true"
            style={{
              opacity: 0.14,
              background:
                'radial-gradient(68% 60% at 78% 22%, rgba(236, 154, 72, 0.52) 0%, rgba(200, 121, 42, 0.22) 45%, transparent 76%)',
            }}
            className="absolute inset-0 will-change-transform mix-blend-screen pointer-events-none"
          />
        </div>

        <div
          ref={heroContentRef}
          className="relative z-10 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 my-auto py-10 sm:py-16 will-change-transform"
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
        </div>

        {/* Full-Width 4-Column Liquid Glass Architectural Proof Strip (Verified Public Facts Only) */}
        <div className="relative z-10 border-t border-white/18 liquid-glass">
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

      {/* 3. INTERACTIVE 3D SOLID TIMBER & MORTISE-AND-TENON ATELIER (THREE.JS WEBGL) */}
      <WoodJoineryAtelier3D
        onQuoteSelection={(wood, finish) =>
          onStartEstimate('dining', { wood, finish })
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

      {/* 8. STUDIO ARCHIVE PHOTO TRAIL + FOLLOW-TEXT STAGE */}
      <StudioArchiveTrailStage onNavigate={onNavigate} />

      {/* 9. TRUST & LOCALITY ARCHITECTURE BAND */}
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
