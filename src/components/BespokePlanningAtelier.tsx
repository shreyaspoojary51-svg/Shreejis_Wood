import React, { useEffect, useState } from 'react';
import { EstimatorCategoryId } from '../utils/estimator';
import { HomePackageStudio } from './HomePackageStudio';
import { RoomFitStudio } from './RoomFitStudio';

type PlanningMode = 'packages' | 'blueprint';

interface BespokePlanningAtelierProps {
  onLoadIntoEstimator: (
    category: EstimatorCategoryId,
    dimensions: { lengthFt: number; depthFt: number }
  ) => void;
  onOpenBooking: (context?: string) => void;
}

export function BespokePlanningAtelier({
  onLoadIntoEstimator,
  onOpenBooking,
}: BespokePlanningAtelierProps) {
  const [mode, setMode] = useState<PlanningMode>('packages');

  useEffect(() => {
    const onSetMode = (e: Event) => {
      const next = (e as CustomEvent<PlanningMode>).detail;
      if (next === 'packages' || next === 'blueprint') {
        setMode(next);
      }
    };
    window.addEventListener('shreejis:set-planning-mode', onSetMode);
    return () => window.removeEventListener('shreejis:set-planning-mode', onSetMode);
  }, []);

  return (
    <section
      id="bespoke-planning-atelier"
      aria-labelledby="planning-atelier-heading"
      className="py-24 sm:py-32 bg-[#ECE7DE] dark:bg-[#110F0D] border-t border-[#DFD8CB] dark:border-white/10"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Unified Architectural Header + 2-Mode Studio Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 mb-10 border-b border-[#D8D0C2] dark:border-white/12">
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#8C6937] dark:text-[#D6B47C] mb-3">
              Kasheli Planning Desk · Packages &amp; High-Rise Scale Check
            </p>
            <h2
              id="planning-atelier-heading"
              className="font-serif text-4xl sm:text-5xl lg:text-[52px] font-light tracking-[-0.02em] text-[#141210] dark:text-[#F4F1EA] leading-[1.04]"
            >
              {mode === 'packages' ? (
                <>
                  Furnish an entire home —{' '}
                  <span className="italic text-[#8C6937] dark:text-[#D6B47C]">
                    direct from Kasheli.
                  </span>
                </>
              ) : (
                <>
                  Verify walkways &amp; lift entry —{' '}
                  <span className="italic text-[#8C6937] dark:text-[#D6B47C]">
                    before cutting a plank.
                  </span>
                </>
              )}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Planning Atelier Modes"
            className="grid grid-cols-1 sm:inline-flex w-full sm:w-auto max-w-full items-center gap-1 sm:gap-0 rounded-[2px] border border-[#D4CBB9] dark:border-white/14 bg-[#FCFBF8] dark:bg-[#161411] p-1 self-start lg:self-end shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'packages'}
              data-testid="planning-mode-packages"
              onClick={() => setMode('packages')}
              className={`px-3.5 sm:px-4 py-2.5 rounded-[2px] font-mono text-[11px] uppercase tracking-[0.11em] transition-colors cursor-pointer text-center sm:whitespace-nowrap ${
                mode === 'packages'
                  ? 'bg-[#141210] dark:bg-[#F4F1EA] text-[#F4F1EA] dark:text-[#141210] font-medium'
                  : 'text-[#5C554C] dark:text-[#ABA396] hover:text-[#141210] dark:hover:text-[#F4F1EA]'
              }`}
            >
              01. Full-Home Suites
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'blueprint'}
              data-testid="planning-mode-blueprint"
              onClick={() => setMode('blueprint')}
              className={`px-3.5 sm:px-4 py-2.5 rounded-[2px] font-mono text-[11px] uppercase tracking-[0.11em] transition-colors cursor-pointer text-center sm:whitespace-nowrap ${
                mode === 'blueprint'
                  ? 'bg-[#141210] dark:bg-[#F4F1EA] text-[#F4F1EA] dark:text-[#141210] font-medium'
                  : 'text-[#5C554C] dark:text-[#ABA396] hover:text-[#141210] dark:hover:text-[#F4F1EA]'
              }`}
            >
              02. Room-Fit &amp; Lift Blueprint
            </button>
          </div>
        </div>

        {mode === 'packages' ? (
          <HomePackageStudio embedded onOpenBooking={onOpenBooking} />
        ) : (
          <RoomFitStudio
            embedded
            onLoadIntoEstimator={onLoadIntoEstimator}
            onOpenBooking={onOpenBooking}
          />
        )}
      </div>
    </section>
  );
}
