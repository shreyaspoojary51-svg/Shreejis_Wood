import { useEffect, useRef } from 'react';
import Lenis from 'lenis';

interface UseSmoothScrollOptions {
  disabled?: boolean;
  progressBarRef?: React.RefObject<HTMLDivElement | null>;
}

/**
 * Weighted inertial smooth scrolling (Lenis) inspired by ERA Residence, Pasqua.it & MeerMohsin.me.
 * Automatically disables when `prefers-reduced-motion: reduce` is active or when a drawer/modal is open.
 * Updates the architectural scroll-progress hairline directly via DOM ref (zero 60Hz React re-renders).
 */
export function useSmoothScroll({ disabled = false, progressBarRef }: UseSmoothScrollOptions) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const updateProgressBar = () => {
      const bar = progressBarRef?.current;
      if (!bar) return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    if (prefersReduced) {
      window.addEventListener('scroll', updateProgressBar, { passive: true });
      updateProgressBar();
      return () => window.removeEventListener('scroll', updateProgressBar);
    }

    const lenis = new Lenis({
      lerp: 0.095,
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', updateProgressBar);

    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    updateProgressBar();

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [progressBarRef]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (disabled) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [disabled]);

  return lenisRef;
}
