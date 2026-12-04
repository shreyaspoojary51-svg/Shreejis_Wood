import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CRAFT_CHAPTERS } from '../data/catalog';
import { computePourProgress } from '../utils/sensoryEffects';
import { ResilientImage } from './ResilientImage';

interface CraftNarrativeScrollProps {
  onOpenEstimator: () => void;
}

export function CraftNarrativeScroll({ onOpenEstimator }: CraftNarrativeScrollProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const articleRefs = useRef<(HTMLElement | null)[]>([]);
  const chaptersWrapRef = useRef<HTMLDivElement | null>(null);
  const pourSpineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-chapter-index'));
            if (!Number.isNaN(idx)) {
              setActiveIndex(idx);
            }
          }
        }
      },
      {
        rootMargin: '-38% 0px -42% 0px',
        threshold: 0.1,
      }
    );

    articleRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Scroll-linked Liquid Amber Polish Pour spine (direct DOM transform, zero 60Hz React state churn)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rafId = 0;

    const updatePour = () => {
      rafId = 0;
      const wrap = chaptersWrapRef.current;
      const spine = pourSpineRef.current;
      if (!wrap || !spine) return;

      const rect = wrap.getBoundingClientRect();
      const viewportMid = window.innerHeight * 0.52;
      const raw = (viewportMid - rect.top) / Math.max(1, rect.height);
      const { pourScaleY } = computePourProgress(raw, CRAFT_CHAPTERS.length);
      spine.style.transform = `scaleY(${pourScaleY})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updatePour);
    };

    updatePour();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const activeChapter = CRAFT_CHAPTERS[activeIndex];

  return (
    <section
      id="craft-narrative"
      aria-labelledby="craft-narrative-heading"
      className="py-24 sm:py-32 border-t border-[#DFD8CB] dark:border-[#24201B] bg-[#ECE7DE] dark:bg-[#12100D]"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#8C6937] dark:text-[#D2AF76] mb-3">
              From Timber to Living Room · Kasheli Workshop Process
            </p>
            <h2
              id="craft-narrative-heading"
              className="font-serif text-4xl sm:text-5xl font-light tracking-[-0.02em] text-[#141210] dark:text-[#F2EFE9] leading-[1.06]"
            >
              How honest solid wood is built —{' '}
              <span className="italic font-light text-[#8C6937] dark:text-[#D6B47C]">
                five steps you can verify.
              </span>
            </h2>
          </div>

          <a
            href="#restoration-showcase"
            className="text-sm text-[#5A534A] dark:text-[#ABA396] hover:text-[#1F1C18] dark:hover:text-[#F0ECE4] underline underline-offset-4 whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            Skip to polishing showcase
          </a>
        </div>

        {/* Desktop Sticky Split Choreography + Accessible Chapter List */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Sticky Editorial Image Frame */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md border border-[#E2D9C9] dark:border-[#342F28] bg-[#24201B]">
              {CRAFT_CHAPTERS.map((chapter, index) => {
                const isActive = index === activeIndex;
                return (
                  <div
                    key={chapter.index}
                    aria-hidden={!isActive}
                    className={`absolute inset-0 transition-all duration-500 ease-out ${
                      isActive
                        ? 'opacity-100 scale-100 z-10'
                        : 'opacity-0 scale-[1.03] z-0 pointer-events-none'
                    }`}
                  >
                    <ResilientImage
                      src={chapter.image}
                      alt={chapter.alt}
                      className="w-full h-full"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#161411]/88 via-[#161411]/25 to-transparent" />
                  </div>
                );
              })}

              <div className="absolute bottom-0 inset-x-0 z-20 p-6 text-[#FAF8F3]">
                <p className="font-mono text-xs text-[#E8B178] mb-1 tabular-nums">
                  Stage {activeChapter.index} of 05 · {activeChapter.subtitle}
                </p>
                <p className="text-sm text-white/92 leading-relaxed max-w-lg">
                  {activeChapter.workshopFact}
                </p>
              </div>
            </div>

            {/* Interactive Stepper Progress Strip */}
            <div className="mt-5 grid grid-cols-5 gap-2" role="tablist" aria-label="Workshop craft stages">
              {CRAFT_CHAPTERS.map((chapter, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={chapter.index}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveIndex(idx)}
                    className={`text-left pt-2.5 border-t-2 transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#C8792A] text-[#1F1C18] dark:text-[#F0ECE4]'
                        : 'border-[#DDD3C3] dark:border-[#342F28] text-[#6E665C] dark:text-[#8E867B] hover:text-[#1F1C18] dark:hover:text-[#F0ECE4]'
                    }`}
                  >
                    <span className="font-mono text-xs tabular-nums block">{chapter.index}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Flowing Chapters with Liquid Amber Polish Pour Scroll Spine */}
          <div ref={chaptersWrapRef} className="lg:col-span-6 relative pl-6 sm:pl-8">
            {/* Base Timber Channel Rail */}
            <div
              aria-hidden="true"
              className="absolute top-3 bottom-24 left-1.5 w-[3px] rounded-full bg-[#E2D9C9] dark:bg-[#2E2A24]"
            />
            {/* Liquid Amber Pour Stream (GPU scaleY driven by scroll) */}
            <div
              ref={pourSpineRef}
              aria-hidden="true"
              data-testid="pour-scroll-spine"
              style={{ transform: 'scaleY(0.18)' }}
              className="absolute top-3 bottom-24 left-1.5 w-[3px] rounded-full origin-top will-change-transform bg-gradient-to-b from-[#F0BA78] via-[#C8792A] to-[#8C4D14] shadow-[0_0_12px_rgba(200,121,42,0.55)]"
            />

            <div className="divide-y divide-[#E2D9C9] dark:divide-[#2E2A24]">
              {CRAFT_CHAPTERS.map((chapter, idx) => {
                const isActive = idx === activeIndex;
                const isReached = idx <= activeIndex;
                return (
                  <article
                    key={chapter.index}
                    ref={(el) => {
                      articleRefs.current[idx] = el;
                    }}
                    data-chapter-index={idx}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => setActiveIndex(idx)}
                    className={`relative py-8 sm:py-10 first:pt-2 transition-opacity duration-300 cursor-pointer ${
                      isActive ? 'opacity-100' : 'opacity-72 hover:opacity-100'
                    }`}
                  >
                    {/* Amber Pour Node Marker */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[22px] sm:-left-[30px] top-9 first:top-3 w-3 h-3 rounded-full border-2 transition-colors duration-300 ${
                        isReached
                          ? 'bg-[#C8792A] border-[#FAF8F3] dark:border-[#1B1815] shadow-[0_0_0_3px_rgba(200,121,42,0.22)]'
                          : 'bg-[#FAF8F3] dark:bg-[#1B1815] border-[#CFC4B2] dark:border-[#443C32]'
                      }`}
                    />

                    <div className="flex items-baseline gap-4 mb-2">
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          isActive
                            ? 'text-[#9A5616] dark:text-[#E29A52] font-medium'
                            : 'text-[#7A7267] dark:text-[#8A8277]'
                        }`}
                      >
                        {chapter.index}.
                      </span>
                      <span className="text-xs font-medium text-[#5A534A] dark:text-[#ABA396]">
                        {chapter.subtitle}
                      </span>
                    </div>

                    <h3 className="font-serif text-2xl sm:text-3xl font-light text-[#141210] dark:text-[#F2EFE9] mb-3 leading-snug">
                      {chapter.title}
                    </h3>

                    <p className="text-[15px] font-light leading-relaxed text-[#524C44] dark:text-[#C4BCB0] mb-3 max-w-prose">
                      {chapter.description}
                    </p>

                    <p className="text-xs font-medium text-[#4D6B42] dark:text-[#8EB57E]">
                      Workshop standard: {chapter.workshopFact}
                    </p>
                  </article>
                );
              })}
            </div>

            <div className="pt-8">
              <button
                type="button"
                onClick={onOpenEstimator}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-[2px] bg-[#141210] dark:bg-[#F4F1EA] hover:bg-[#8C6937] dark:hover:bg-[#D6B47C] text-[#F4F1EA] dark:text-[#141210] text-xs font-semibold tracking-[0.06em] uppercase transition-colors cursor-pointer"
              >
                <span>Price your custom dimensions in 60 seconds</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
