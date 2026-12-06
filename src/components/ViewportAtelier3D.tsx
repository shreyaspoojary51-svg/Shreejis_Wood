import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Box, LoaderCircle } from 'lucide-react';
import { WoodSpeciesId } from '../data/catalog';
import { EstimatorCategoryId, FinishId } from '../utils/estimator';

const WoodJoineryAtelier3D = lazy(() =>
  import('./WoodJoineryAtelier3D').then((module) => ({
    default: module.WoodJoineryAtelier3D,
  }))
);

interface ViewportAtelier3DProps {
  onQuoteSelection: (
    wood: WoodSpeciesId,
    finish: FinishId,
    category?: EstimatorCategoryId,
    dimensions?: { lengthFt: number; depthFt: number }
  ) => void;
}

function AtelierPoster() {
  return (
    <section
      aria-label="Interactive joinery atelier loading"
      className="relative min-h-[760px] overflow-hidden bg-[#0E0D0B] text-[#F4F1EA] sm:min-h-[820px]"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_72%_24%,rgba(214,180,124,0.18),transparent_36%),linear-gradient(145deg,#17130F_0%,#0E0D0B_56%,#211A13_100%)]"
      />
      <div className="relative mx-auto flex min-h-[760px] max-w-[1320px] flex-col justify-between px-5 py-16 sm:min-h-[820px] sm:px-8 lg:px-10 lg:py-20">
        <div className="max-w-3xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#D6B47C]">
            Interactive Joinery Atelier
          </p>
          <h2 className="mt-4 max-w-2xl font-serif text-4xl font-light leading-[1.03] tracking-[-0.025em] sm:text-6xl">
            Inspect the build before the timber is cut.
          </h2>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#BDB5A8] sm:text-base">
            The real-time model loads only when this studio approaches your screen, keeping the first page view fast on mobile data.
          </p>
        </div>

        <div className="grid place-items-center py-12">
          <div className="grid h-36 w-36 place-items-center rounded-full border border-[#D6B47C]/30 bg-[#D6B47C]/[0.06] shadow-[0_0_80px_rgba(214,180,124,0.08)] sm:h-44 sm:w-44">
            <Box className="h-12 w-12 text-[#D6B47C] sm:h-14 sm:w-14" strokeWidth={1.1} />
          </div>
        </div>

        <div className="flex items-center gap-3 border-t border-white/10 pt-5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#9F978C]">
          <LoaderCircle className="h-4 w-4 animate-spin text-[#D6B47C] motion-reduce:animate-none" />
          <span>Preparing timber, lighting and joinery controls</span>
        </div>
      </div>
    </section>
  );
}

export function ViewportAtelier3D(props: ViewportAtelier3DProps) {
  const boundaryRef = useRef<HTMLDivElement | null>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const boundary = boundaryRef.current;
    if (!boundary || shouldLoad) return;

    if (!('IntersectionObserver' in window)) {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShouldLoad(true);
        observer.disconnect();
      },
      { rootMargin: '600px 0px', threshold: 0.01 }
    );

    observer.observe(boundary);
    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <div ref={boundaryRef} className="min-h-[760px] sm:min-h-[820px]">
      {shouldLoad ? (
        <Suspense fallback={<AtelierPoster />}>
          <WoodJoineryAtelier3D {...props} />
        </Suspense>
      ) : (
        <AtelierPoster />
      )}
    </div>
  );
}
