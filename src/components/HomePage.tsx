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
      'radial-gradient(66% 58% at 76% 24%, rgba(226, 178, 114, 0.42) 0%, rgba(184, 116, 47, 0.12) 44%, rgba(7, 6, 5, 0) 72%)',
    baseSunOpacity: 0.7,
  },
  'golden-sunset': {
    label: 'Sunset',
    imgFilter: 'sepia(0.14) saturate(1.14) contrast(1.05) brightness(0.92)',
    sunGradient:
      'radial-gradient(75% 64% at 79% 20%, rgba(228, 142, 61, 0.62) 0%, rgba(163, 69, 28, 0.22) 46%, rgba(13, 8, 5, 0) 75%)',
    baseSunOpacity: 0.95,
  },
  'smoked-evening': {
    label: 'After Dark',
    imgFilter: 'saturate(0.72) brightness(0.58) contrast(1.12) sepia(0.08)',
    sunGradient:
      'radial-gradient(68% 58% at 64% 44%, rgba(204, 128, 53, 0.22) 0%, rgba(22, 14, 8, 0.2) 46%, rgba(4, 4, 4, 0.35) 82%)',
    baseSunOpacity: 0.82,
  },
};

interface HomePageProps {
  onNavigate: (page: PageRoute) => void;
  onOpenBooking: (context?: string) => void;
  onConfigureEstimate: (
    wood: WoodSpeciesId,
    finish: FinishId,
    category?: EstimatorCategoryId,
    dimensions?: { lengthFt: number; depthFt: number }
  ) => void;
}

export function HomePage({ onNavigate, onOpenBooking, onConfigureEstimate }: HomePageProps) {
  const [heroMood, setHeroMood] = useState<HeroMoodId>('sunlit');
  const [materialTransparencyOpen, setMaterialTransparencyOpen] = useState(false);
  const [heroScrollProgress, setHeroScrollProgress] = useState(0);
  const heroRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let frame = 0;
    const updateHeroProgress = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const hero = heroRef.current;
        if (!hero) return;
        const rect = hero.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, -rect.top / Math.max(rect.height, 1)));
        setHeroScrollProgress(progress);
      });
    };

    updateHeroProgress();
    window.addEventListener('scroll', updateHeroProgress, { passive: true });
    window.addEventListener('resize', updateHeroProgress);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', updateHeroProgress);
      window.removeEventListener('resize', updateHeroProgress);
    };
  }, []);

  const activeMood = HERO_MOODS[heroMood];
  const heroTransforms = computeHeroScrollTransforms(heroScrollProgress);
  const sunsetState = computeSunsetScrollState(heroScrollProgress);

  return (
    <>
      <section
        ref={heroRef}
        className="relative min-h-[760px] overflow-hidden bg-[#0E0D0B] text-[#F4F1EA] sm:min-h-[840px] lg:min-h-screen"
      >
        <img
          src={IMAGES.hero}
          alt="Warm solid-wood living room by Shreeji's Wood in Bhiwandi"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          style={{
            filter: activeMood.imgFilter,
            transform: `scale(${heroTransforms.imageScale}) translate3d(0, ${heroTransforms.imageY}px, 0)`,
            transition: 'filter 700ms ease',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-black/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0E0D0B] via-transparent to-black/25" />
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            background: activeMood.sunGradient,
            opacity: Math.min(1, activeMood.baseSunOpacity + sunsetState.overlayOpacity * 0.25),
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto flex min-h-[760px] max-w-[1320px] flex-col justify-between px-4 pb-10 pt-28 sm:min-h-[840px] sm:px-6 sm:pb-14 sm:pt-32 lg:min-h-screen lg:px-10">
          <div className="grid flex-1 items-center gap-12 py-12 lg:grid-cols-12 lg:py-20">
            <div
              className="max-w-4xl lg:col-span-8"
              style={{
                opacity: heroTransforms.contentOpacity,
                transform: `translate3d(0, ${heroTransforms.contentY}px, 0)`,
              }}
            >
              <div className="mb-6 inline-flex items-center gap-3 border border-[#D6B47C]/35 bg-black/30 px-3.5 py-2 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D6B47C]" />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#E7D3B1]">
                  Bhiwandi Workshop · Custom Furniture &amp; Fitted Interiors
                </span>
              </div>

              <h1 className="max-w-[980px] font-serif text-[clamp(3.45rem,8.2vw,8.6rem)] font-light leading-[0.88] tracking-[-0.045em] text-[#F7F1E8]">
                Furniture shaped for{' '}
                <span className="italic text-[#D6B47C]">the room you actually live in.</span>
              </h1>

              <p className="mt-7 max-w-2xl text-base leading-relaxed text-[#D2CBC0] sm:text-lg">
                Solid timber, fitted storage and careful restoration, measured at your home and built
                in our Bhiwandi workshop with the material specification written into your estimate.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <button
                  type="button"
                  onClick={() => onOpenBooking('Homepage Hero · Measurement Visit')}
                  className="inline-flex min-h-12 items-center justify-center gap-2 bg-[#F4F1EA] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.09em] text-[#141210] transition-colors hover:bg-[#D6B47C]"
                >
                  Book a measurement visit
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('portfolio')}
                  className="inline-flex min-h-12 items-center justify-center gap-2 border border-white/25 bg-white/[0.04] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.09em] text-white backdrop-blur transition-colors hover:border-[#D6B47C]/70 hover:bg-[#D6B47C]/10"
                >
                  View documented projects
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9C0B4]">
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[#D6B47C]" />
                  Bhiwandi · Thane · Kalyan · Mumbai
                </span>
                <button
                  type="button"
                  onClick={() => setMaterialTransparencyOpen(true)}
                  className="inline-flex items-center gap-2 underline decoration-[#D6B47C]/45 underline-offset-4 transition-colors hover:text-white"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#D6B47C]" />
                  See our material disclosure promise
                </button>
              </div>
            </div>

            <div className="self-end lg:col-span-4 lg:justify-self-end">
              <div className="w-full max-w-sm border border-white/15 bg-[#11100E]/75 p-5 backdrop-blur-xl sm:p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D6B47C]">
                  See the room in three moods
                </p>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {(Object.keys(HERO_MOODS) as HeroMoodId[]).map((mood) => (
                    <button
                      key={mood}
                      type="button"
                      onClick={() => setHeroMood(mood)}
                      aria-pressed={heroMood === mood}
                      className={`border px-2 py-3 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors ${
                        heroMood === mood
                          ? 'border-[#D6B47C] bg-[#D6B47C]/15 text-[#F7E4C4]'
                          : 'border-white/10 text-[#AFA79B] hover:border-white/30 hover:text-white'
                      }`}
                    >
                      {HERO_MOODS[mood].label}
                    </button>
                  ))}
                </div>
                <p className="mt-4 text-xs leading-relaxed text-[#AFA79B]">
                  Finish and grain behave differently in daylight, sunset warmth and evening light.
                  We approve final polish against the light in your actual room.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-3 border-t border-white/15 pt-5 sm:grid-cols-3">
            {[
              ['Direct workshop', 'Kasheli & Dargah Road, Bhiwandi'],
              ['Named materials', 'Species, board grade, hardware and finish'],
              ['Measured before build', 'Room, access, clearances and services'],
            ].map(([label, value]) => (
              <div key={label} className="border-l border-[#D6B47C]/40 pl-3">
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#D6B47C]">{label}</p>
                <p className="mt-1 text-xs text-[#D2CBC0]">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ArchitecturalManifestoBand />
      <HorizontalCollectionGallery onNavigate={onNavigate} />
      <ViewportAtelier3D onQuoteSelection={onConfigureEstimate} />
      <BookFlipMonograph onOpenBooking={onOpenBooking} />
      <TorchlightGrainInspector />
      <BeforeAfterSlider imageSrc={IMAGES.restoration} />
      <BespokePlanningAtelier onConfigureEstimate={onConfigureEstimate} />
      <StudioArchiveTrailStage onNavigate={onNavigate} />
      <BuyerFaqBand onOpenBooking={onOpenBooking} />

      <section className="bg-[#17130F] px-4 py-16 text-[#F4F1EA] sm:px-6 lg:px-10 lg:py-20">
        <div className="mx-auto grid max-w-[1320px] gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D6B47C]">
              Visit the workshop or start at home
            </p>
            <h2 className="mt-3 max-w-3xl font-serif text-4xl font-light leading-[1.02] sm:text-6xl">
              Bring a room measurement, a reference image, or simply the problem to solve.
            </h2>
          </div>
          <div className="lg:col-span-5 lg:pl-8">
            <p className="text-sm leading-relaxed text-[#BDB5A8]">
              We serve {LOCALITY_PROFILES.slice(0, 5).map((item) => item.name).join(', ')} and nearby
              localities. Start with an indicative estimate, then confirm material and dimensions in
              writing after the site visit.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('estimator')}
                className="bg-[#F4F1EA] px-5 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-[#141210] hover:bg-[#D6B47C]"
              >
                Build my estimate
              </button>
              <button
                type="button"
                onClick={() => onOpenBooking('Homepage Closing · Measurement Visit')}
                className="border border-white/20 px-5 py-3 text-xs font-semibold uppercase tracking-[0.08em] hover:border-[#D6B47C] hover:text-[#D6B47C]"
              >
                Request measurement
              </button>
            </div>
          </div>
        </div>
      </section>

      {materialTransparencyOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="material-promise-title"
          className="fixed inset-0 z-[120] grid place-items-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget) setMaterialTransparencyOpen(false);
          }}
        >
          <div className="relative w-full max-w-2xl border border-[#D6B47C]/30 bg-[#F4F1EA] p-6 text-[#141210] shadow-2xl sm:p-9 dark:bg-[#141210] dark:text-[#F4F1EA]">
            <button
              type="button"
              onClick={() => setMaterialTransparencyOpen(false)}
              aria-label="Close material disclosure"
              className="absolute right-4 top-4 grid h-9 w-9 place-items-center border border-[#D8D0C2] dark:border-white/15"
            >
              <X className="h-4 w-4" />
            </button>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8C6937] dark:text-[#D6B47C]">
              Buyer protection
            </p>
            <h2 id="material-promise-title" className="mt-3 pr-12 font-serif text-4xl font-light">
              What the written specification should name.
            </h2>
            <div className="mt-6 grid gap-3 text-sm text-[#524C44] dark:text-[#C4BCB0] sm:grid-cols-2">
              {[
                'Visible timber species and whether sections are solid, veneered or engineered',
                'Plywood grade, thickness and application where board material is used',
                'Hardware brand or performance grade for hinges, channels and fittings',
                'Finish system, sheen and sample approval before final polish',
                'Dimensions, internal layout and access constraints measured on site',
                'Quoted inclusions, exclusions, delivery conditions and payment stages',
              ].map((item) => (
                <div key={item} className="border border-[#DDD5C7] p-4 dark:border-white/10">
                  <ShieldCheck className="mb-3 h-5 w-5 text-[#8C6937] dark:text-[#D6B47C]" />
                  <p className="leading-relaxed">{item}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 border-l-2 border-[#8C6937] pl-4 text-xs leading-relaxed text-[#6A635A] dark:border-[#D6B47C] dark:text-[#AFA79B]">
              Commercial claims, warranty coverage and timelines must be confirmed in the signed order
              for the specific project. This demo does not replace the final workshop quotation.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
