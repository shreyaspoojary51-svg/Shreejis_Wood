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

function AtelierPoster({ loading }: { loading: boolean }) {
  return (
    <section
      id="timber-atelier-3d"
      aria-label="Interactive joinery atelier"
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
          <h2 className="mt-4 max-w-2xl font-serif text-[clamp(2.2rem,5vw,3.6rem)] font-light leading-[1.05]">
            Configure the timber, finish and scale of a real workshop piece.
          </h2>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#BDB5A8]">
            The live 3D studio loads as you reach this section, so the rest of the page stays fast
            on mobile data.
          </p>
        </div>
        <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[#9F978C]">
          {loading ? (
            <LoaderCircle className="h-4 w-4 animate-spin text-[#D6B47C]" aria-hidden="true" />
          ) : (
            <Box className="h-4 w-4 text-[#D6B47C]" aria-hidden="true" />
          )}
          <span>{loading ? 'Preparing the 3D studio' : 'Scroll to open the 3D studio'}</span>
        </div>
      </div>
    </section>
  );
}

/**
 * Keeps the heavy Three.js bundle out of the initial homepage download and
 * releases its GPU/RAF resources once the user has left the section.
 *
 * - Scene is requested roughly 600px before it enters the viewport.
 * - Scene is unmounted when the section is fully off-screen AND the tab is
 *   hidden, which releases the WebGL context and the render loop.
 * - Scene is remounted immediately when the section comes back into view or
 *   the user returns to the tab, from the already-loaded chunk.
 * - A poster at the final section height prevents layout shift either way.
 */
export function ViewportAtelier3D({ onQuoteSelection }: ViewportAtelier3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [chunkLoaded, setChunkLoaded] = useState(false);
  const [intersecting, setIntersecting] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(() =>
    typeof document === 'undefined' ? true : document.visibilityState !== 'hidden'
  );

  // Track whether the section is near/in the viewport.
  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      setIntersecting(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const anyVisible = entries.some((entry) => entry.isIntersecting);
        setIntersecting(anyVisible);
      },
      { rootMargin: '600px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Track document visibility so we stop rendering on hidden tabs.
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onChange = () => setDocumentVisible(document.visibilityState !== 'hidden');
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);

  // Once the chunk has been requested we remember it so later reappearances
  // don't trigger another Suspense fallback.
  useEffect(() => {
    if (intersecting && !chunkLoaded) setChunkLoaded(true);
  }, [intersecting, chunkLoaded]);

  const shouldRenderScene = chunkLoaded && intersecting && documentVisible;

  return (
    <div ref={containerRef}>
      {shouldRenderScene ? (
        <Suspense fallback={<AtelierPoster loading />}>
          <WoodJoineryAtelier3D onQuoteSelection={onQuoteSelection} />
        </Suspense>
      ) : (
        <AtelierPoster loading={chunkLoaded && intersecting && !documentVisible} />
      )}
    </div>
  );
}
