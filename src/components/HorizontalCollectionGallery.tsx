import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { IMAGES, PageRoute, SIGNATURE_PIECES, SignaturePiece } from '../data/catalog';
import { EstimatorCategoryId } from '../utils/estimator';
import { computeHorizontalTrackState } from '../utils/woodAtelier';
import { ResilientImage } from './ResilientImage';

interface HorizontalCollectionGalleryProps {
  onNavigate: (page: PageRoute) => void;
  onStartEstimate: (category?: EstimatorCategoryId) => void;
}

const EXTRA_ARCHITECTURAL_PLATES: SignaturePiece[] = [
  {
    id: 'fluted-tv-wardrobe',
    title: 'Fluted Teak Media Wall & Louvered Wardrobe',
    category: 'TV & Wall Units',
    estimatorCategoryId: 'tv-unit',
    dimensions: '10 ft × 8 ft · Concealed cable raceways',
    image: IMAGES.tvWardrobe,
    alt: 'Custom fluted teak wood TV console wall unit and louvered wardrobe in an Indian apartment',
    materialNote:
      'IS:710 marine-grade BWR ply core clad in book-matched natural teak veneer with solid-wood louvers.',
    swatches: [
      {
        id: 'natural-teak-flute',
        label: 'Natural Fluted Teak',
        species: 'Solid Teak Trim + BWR Veneer',
        hex: '#A16838',
        grainHex: '#6F421D',
        priceRange: '₹54,000 – ₹86,000',
        leadTime: '18 – 24 days',
        filterCss: 'contrast(1.03) saturate(1.04)',
      },
      {
        id: 'honey-sheesham-trim',
        label: 'Honey Sheesham Accent',
        species: 'Solid Sheesham + Matte Oil',
        hex: '#B7783D',
        grainHex: '#804D1F',
        priceRange: '₹48,000 – ₹76,000',
        leadTime: '18 – 22 days',
        filterCss: 'sepia(0.14) saturate(1.12) brightness(1.02)',
      },
      {
        id: 'walnut-architectural',
        label: 'Smoked Walnut Matte',
        species: 'Teak Veneer · Dark Walnut PU',
        hex: '#4E3424',
        grainHex: '#2E1D13',
        priceRange: '₹60,000 – ₹94,000',
        leadTime: '20 – 26 days',
        filterCss: 'contrast(1.12) brightness(0.86) saturate(0.9)',
      },
    ],
  },
  {
    id: 'heirloom-restoration-console',
    title: 'Hand-Rubbed Heirloom Console & Restoration',
    category: 'Polishing & Restoration',
    estimatorCategoryId: 'polishing',
    dimensions: 'Custom existing pieces · 5-coat hand finish',
    image: IMAGES.polishingTable,
    alt: 'Restored heirloom teak wood table with warm hand-rubbed satin sheen in a Bhiwandi home',
    materialNote:
      'Full old-lacquer stripping, loose tenon regluing, grain filling, and 5-coat hand-rubbed satin polish.',
    swatches: [
      {
        id: 'satin-revival',
        label: 'Warm Satin Oil Revival',
        species: 'Existing Solid Teak / Sheesham',
        hex: '#A56A36',
        grainHex: '#71431B',
        priceRange: '₹12,000 – ₹24,000',
        leadTime: '3 – 5 days',
        filterCss: 'contrast(1.04) saturate(1.06)',
      },
      {
        id: 'heritage-amber',
        label: 'Heritage Amber Melamine',
        species: 'Moisture-Sealed 5-Coat Finish',
        hex: '#B87532',
        grainHex: '#7F4A17',
        priceRange: '₹15,000 – ₹28,000',
        leadTime: '4 – 6 days',
        filterCss: 'sepia(0.16) saturate(1.16) brightness(1.02)',
      },
      {
        id: 'deep-rosewood-stain',
        label: 'Deep Rosewood Gloss PU',
        species: 'Heat & Ring-Proof Polyurethane',
        hex: '#592E1C',
        grainHex: '#35180C',
        priceRange: '₹18,000 – ₹34,000',
        leadTime: '5 – 7 days',
        filterCss: 'contrast(1.14) brightness(0.87) saturate(0.96)',
      },
    ],
  },
];

const GALLERY_PLATES: SignaturePiece[] = [...SIGNATURE_PIECES, ...EXTRA_ARCHITECTURAL_PLATES];

export function HorizontalCollectionGallery({
  onNavigate,
  onStartEstimate,
}: HorizontalCollectionGalleryProps) {
  const outerTrackRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const mobileRailRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const [activeSlide, setActiveSlide] = useState<number>(0);
  const [selectedSwatches, setSelectedSwatches] = useState<Record<string, number>>(() =>
    Object.fromEntries(GALLERY_PLATES.map((p) => [p.id, 0]))
  );

  // Desktop scroll-pinned horizontal glide (GPU-composited translate3d, zero layout thrash)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;

    const syncTrack = () => {
      rafId = 0;
      const outer = outerTrackRef.current;
      const rail = railRef.current;
      if (!outer || !rail) return;
      if (window.innerWidth < 1024) {
        rail.style.transform = 'none';
        return;
      }

      const rect = outer.getBoundingClientRect();
      const scrollable = Math.max(1, outer.offsetHeight - window.innerHeight);
      const rawProgress = -rect.top / scrollable;
      const { clampedProgress, activeSlideIndex } = computeHorizontalTrackState(
        rawProgress,
        GALLERY_PLATES.length
      );

      const maxTranslatePx = Math.max(0, rail.scrollWidth - window.innerWidth + 96);
      rail.style.transform = `translate3d(${-(clampedProgress * maxTranslatePx).toFixed(1)}px, 0, 0)`;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.06, clampedProgress).toFixed(4)})`;
      }

      setActiveSlide((prev) => (prev === activeSlideIndex ? prev : activeSlideIndex));
    };

    const onScrollOrResize = () => {
      if (!rafId) rafId = requestAnimationFrame(syncTrack);
    };

    syncTrack();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, []);

  const stepToSlide = (targetIdx: number) => {
    const clamped = Math.max(0, Math.min(GALLERY_PLATES.length - 1, targetIdx));
    setActiveSlide(clamped);

    if (typeof window !== 'undefined' && window.innerWidth >= 1024 && outerTrackRef.current) {
      const outer = outerTrackRef.current;
      const outerTop = outer.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(1, outer.offsetHeight - window.innerHeight);
      const targetScroll = outerTop + (clamped / (GALLERY_PLATES.length - 1)) * scrollable;
      window.scrollTo({ top: targetScroll, behavior: 'smooth' });
      return;
    }

    if (mobileRailRef.current) {
      const card = mobileRailRef.current.children[clamped] as HTMLElement | undefined;
      card?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
    }
  };

  const renderCard = (piece: SignaturePiece, index: number) => {
    const swatchIdx = selectedSwatches[piece.id] ?? 0;
    const activeSwatch = piece.swatches[swatchIdx];

    return (
      <article
        key={piece.id}
        className="w-[84vw] sm:w-[420px] lg:w-[445px] shrink-0 snap-start flex flex-col bg-white dark:bg-[#201D19] border border-[#E5DDD0] dark:border-[#2E2A24] rounded-md overflow-hidden transition-transform duration-300 hover:-translate-y-0.5"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EDE7DE] dark:bg-[#26221C]">
          <ResilientImage
            src={piece.image}
            alt={`${piece.alt} shown in ${activeSwatch.label}`}
            className="w-full h-full transition-transform duration-700 ease-out hover:scale-[1.03]"
            style={{ filter: activeSwatch.filterCss }}
          />
          <div className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded bg-[#161411]/82 text-[#FAF8F3] font-mono text-[11px] tabular-nums">
            0{index + 1} / 0{GALLERY_PLATES.length}
          </div>
        </div>

        <div className="p-5 flex flex-col flex-1">
          <div className="flex items-center gap-2 text-xs text-[#6B6257] dark:text-[#ABA396] mb-1.5">
            <span>{piece.category}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{piece.dimensions}</span>
          </div>

          <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#1F1C18] dark:text-[#F0ECE4] leading-snug mb-1.5">
            {piece.title}
          </h3>

          <p className="text-xs sm:text-[13px] text-[#5A534A] dark:text-[#BDB5A8] leading-relaxed mb-4 line-clamp-2">
            {piece.materialNote}
          </p>

          {/* Interactive Wood-Finish Swatches */}
          <div className="pt-3.5 mt-auto border-t border-[#ECE4D8] dark:border-[#2E2A24] space-y-3">
            <div>
              <div className="flex items-center justify-between text-xs mb-2 gap-2">
                <span className="font-medium text-[#1F1C18] dark:text-[#F0ECE4]">
                  {activeSwatch.label}
                </span>
                <span className="text-[#6B6257] dark:text-[#ABA396] truncate">
                  {activeSwatch.species}
                </span>
              </div>

              <div
                className="flex items-center gap-2"
                role="radiogroup"
                aria-label={`Wood finishes for ${piece.title}`}
              >
                {piece.swatches.map((swatch, idx) => {
                  const isSelected = idx === swatchIdx;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      aria-label={`${swatch.label} (${swatch.species})`}
                      onClick={() =>
                        setSelectedSwatches((prev) => ({ ...prev, [piece.id]: idx }))
                      }
                      className={`relative w-8 h-8 rounded-full transition-transform cursor-pointer flex items-center justify-center ${
                        isSelected
                          ? 'ring-2 ring-[#C8792A] ring-offset-2 ring-offset-white dark:ring-offset-[#201D19] scale-105'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                      style={{
                        background: `linear-gradient(135deg, ${swatch.hex} 0%, ${swatch.grainHex} 100%)`,
                      }}
                    >
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-white drop-shadow" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-2 pt-0.5">
              <div>
                <p className="font-mono text-sm sm:text-base font-medium text-[#1F1C18] dark:text-[#F0ECE4] tabular-nums">
                  {activeSwatch.priceRange}
                </p>
                <p className="text-[11px] text-[#6B6257] dark:text-[#ABA396] tabular-nums">
                  Build time: {activeSwatch.leadTime}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  onStartEstimate(piece.estimatorCategoryId as EstimatorCategoryId)
                }
                className="px-3.5 py-2 text-xs font-semibold rounded-md border border-[#D4C9B8] dark:border-[#3D372E] text-[#1F1C18] dark:text-[#F0ECE4] hover:border-[#C8792A] hover:text-[#9A5616] dark:hover:text-[#E29A52] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Customize Size
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section
      aria-labelledby="signature-collection-heading"
      className="relative bg-[#FAF8F3] dark:bg-[#161411]"
    >
      {/* Desktop Scroll-Pinned Horizontal Architectural Gallery Corridor (ERA Residence × Pasqua.it) */}
      <div ref={outerTrackRef} className="hidden lg:block relative h-[250vh]">
        <div className="sticky top-0 h-[100svh] flex flex-col justify-center overflow-hidden pt-20 pb-6">
          <div className="max-w-[1280px] w-full mx-auto px-6 lg:px-8 mb-5">
            <div className="flex items-end justify-between gap-8">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-[#9A5616] dark:text-[#E29A52] mb-1.5">
                  Architectural Collection Corridor · Live Wood-Finish Swapper
                </p>
                <h2
                  id="signature-collection-heading"
                  className="font-serif text-3xl xl:text-[42px] font-semibold tracking-tight text-[#1F1C18] dark:text-[#F0ECE4] leading-[1.08]"
                >
                  Scroll through five signature builds—swap timber grain in real time.
                </h2>
              </div>

              <div className="flex items-center gap-5 shrink-0">
                <span className="font-mono text-xs text-[#6B6257] dark:text-[#ABA396] tabular-nums">
                  Plate 0{activeSlide + 1} / 0{GALLERY_PLATES.length}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => stepToSlide(activeSlide - 1)}
                    disabled={activeSlide === 0}
                    aria-label="Previous furniture build"
                    className="w-10 h-10 rounded-md border border-[#DFD6C7] dark:border-[#342F28] inline-flex items-center justify-center text-[#1F1C18] dark:text-[#F0ECE4] hover:border-[#C8792A] disabled:opacity-35 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepToSlide(activeSlide + 1)}
                    disabled={activeSlide === GALLERY_PLATES.length - 1}
                    aria-label="Next furniture build"
                    className="w-10 h-10 rounded-md border border-[#DFD6C7] dark:border-[#342F28] inline-flex items-center justify-center text-[#1F1C18] dark:text-[#F0ECE4] hover:border-[#C8792A] disabled:opacity-35 transition-colors cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('portfolio')}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#1F1C18] dark:text-[#F0ECE4] hover:text-[#9A5616] dark:hover:text-[#E29A52] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>All 8 builds</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Architectural Progress Hairline */}
            <div className="mt-5 h-[1.5px] w-full bg-[#E5DDD0] dark:bg-[#2E2A24] overflow-hidden">
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left bg-[#C8792A] will-change-transform"
                style={{ transform: 'scaleX(0.2)' }}
              />
            </div>
          </div>

          {/* Horizontal Gliding Track */}
          <div className="w-full overflow-hidden pl-[max(2rem,calc((100vw-1280px)/2+2rem))]">
            <div
              ref={railRef}
              className="flex items-stretch gap-8 pr-24 will-change-transform"
            >
              {GALLERY_PLATES.map((piece, idx) => renderCard(piece, idx))}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Clean Horizontal Snap Carousel (Zero horizontal page overflow) */}
      <div className="lg:hidden py-16 px-4 sm:px-6 max-w-[1280px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#9A5616] dark:text-[#E29A52] mb-2">
              Signature Builds · Interactive Wood Swatches
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F1C18] dark:text-[#F0ECE4] leading-[1.1]">
              Swipe through five signature builds—swap timber live.
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('portfolio')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9A5616] dark:text-[#E29A52] self-start sm:self-auto whitespace-nowrap"
          >
            <span>All 8 builds</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div
          ref={mobileRailRef}
          className="flex items-stretch gap-5 overflow-x-auto snap-x snap-mandatory pb-4 -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {GALLERY_PLATES.map((piece, idx) => renderCard(piece, idx))}
        </div>
      </div>
    </section>
  );
}
