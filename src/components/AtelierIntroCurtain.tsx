import React, { useEffect, useState } from 'react';

const INTRO_SESSION_KEY = 'shreejis_atelier_intro_seen_v1';

/**
 * Editorial Opening Curtain Reveal (Pasqua.it × ERA Residence cadence).
 * Auto-lifts smoothly in <0.9s without blocking accessibility or reduced-motion users.
 */
export function AtelierIntroCurtain() {
  const [phase, setPhase] = useState<'visible' | 'lifting' | 'gone'>(() => {
    if (typeof window === 'undefined') return 'gone';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'gone';
    if (window.location.search.includes('autostart=1')) return 'gone';
    try {
      if (window.sessionStorage.getItem(INTRO_SESSION_KEY) === '1') return 'gone';
    } catch {
      // Ignore storage restrictions
    }
    return 'visible';
  });

  useEffect(() => {
    if (phase !== 'visible') return;
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Ignore storage restrictions
    }

    const liftTimer = window.setTimeout(() => setPhase('lifting'), 640);
    const doneTimer = window.setTimeout(() => setPhase('gone'), 1320);

    return () => {
      window.clearTimeout(liftTimer);
      window.clearTimeout(doneTimer);
    };
  }, [phase]);

  if (phase === 'gone') return null;

  return (
    <div
      aria-hidden="true"
      data-testid="atelier-intro-curtain"
      className={`fixed inset-0 z-[70] bg-[#0E0D0B] text-[#F4F1EA] flex flex-col items-center justify-center px-6 transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
        phase === 'lifting' ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
    >
      <div className="max-w-xl w-full text-center space-y-5">
        <p className="font-mono text-[11px] tracking-[0.26em] text-[#B8925A]">
          KASHELI · BHIWANDI · EST. 2000
        </p>
        <p className="font-serif text-4xl sm:text-6xl font-light tracking-[-0.02em] leading-none">
          Shreeji&apos;s <span className="italic font-light text-[#E4D5BC]">Wood</span>
        </p>
        <div className="mx-auto w-36 h-[1px] bg-white/15 overflow-hidden">
          <div className="curtain-line h-full w-full bg-[#B8925A]" />
        </div>
        <p className="font-serif italic text-sm sm:text-base text-[#BEB6A9]">
          Solid timber, honest provenance
        </p>
      </div>
    </div>
  );
}
