import React, { useEffect, useRef, useState } from 'react';

/**
 * Whisper-thin architectural magnetic cursor halo (desktop fine-pointer only).
 * Inspired by Pasqua.it, ERA Residence, and Oryzo.ai:
 * - Never hides the native cursor (preserves instant precision & accessibility).
 * - Pure requestAnimationFrame transform inertia (zero React re-renders per pixel).
 * - Automatically disabled on touch devices and prefers-reduced-motion.
 */
export function AtelierCursorHalo() {
  const haloRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    setEnabled(true);

    let rafId = 0;
    let visible = false;
    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let activeLabel = '';

    const applyStyle = () => {
      rafId = 0;
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;

      const el = haloRef.current;
      if (el) {
        const hasLabel = activeLabel.length > 0;
        el.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%) scale(${
          visible ? 1 : 0.4
        })`;
        el.style.opacity = visible ? '1' : '0';
        el.dataset.active = hasLabel ? 'true' : 'false';
      }

      if (Math.abs(targetX - currentX) > 0.25 || Math.abs(targetY - currentY) > 0.25) {
        rafId = requestAnimationFrame(applyStyle);
      }
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(applyStyle);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        currentX = targetX;
        currentY = targetY;
        visible = true;
      }

      const target = e.target as HTMLElement | null;
      const cursorHost = target?.closest?.('[data-cursor]') as HTMLElement | null;
      const nextLabel = cursorHost?.getAttribute('data-cursor') ?? '';
      if (nextLabel !== activeLabel) {
        activeLabel = nextLabel;
        if (labelRef.current) {
          labelRef.current.textContent = nextLabel;
        }
      }
      schedule();
    };

    const onPointerLeave = () => {
      visible = false;
      activeLabel = '';
      if (labelRef.current) labelRef.current.textContent = '';
      schedule();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={haloRef}
      aria-hidden="true"
      data-active="false"
      style={{ opacity: 0, transform: 'translate3d(-100px, -100px, 0)' }}
      className="print:hidden pointer-events-none fixed top-0 left-0 z-[60] flex items-center justify-center rounded-full border transition-[width,height,background-color,border-color,opacity] duration-200 ease-out w-5 h-5 border-[#B8925A]/55 bg-transparent data-[active=true]:w-[74px] data-[active=true]:h-[74px] data-[active=true]:bg-[#0E0D0B]/92 data-[active=true]:border-[#D6B47C]/85"
    >
      <span
        ref={labelRef}
        className="font-mono text-[9px] font-medium uppercase tracking-[0.18em] text-[#F4F1EA] text-center leading-tight px-1"
      />
    </div>
  );
}
