import React, { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { IMAGES } from '../data/catalog';

interface BeforeAfterSliderProps {
  imageSrc?: string;
  beforeLabel?: string;
  afterLabel?: string;
  caption?: string;
}

interface PondRipple {
  id: number;
  x: number;
  y: number;
}

export function BeforeAfterSlider({
  imageSrc = IMAGES.polishingTable,
  beforeLabel = 'Before Restoration · Sun-Faded & Scratched',
  afterLabel = 'After 5-Coat Hand-Rubbed Satin Oil',
  caption = 'Drag, tap to ripple satin oil coat, or use Left/Right keys to compare weathered timber against our Kasheli hand-rubbed finish.',
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(50);
  const [ripples, setRipples] = useState<PondRipple[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const rippleIdRef = useRef(1);

  const spawnPondRipple = (clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const id = rippleIdRef.current++;
    setRipples((prev) => [...prev.slice(-2), { id, x, y }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 960);
  };

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, Math.round(rawPct))));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
    spawnPondRipple(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPosition((p) => Math.max(4, p - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPosition((p) => Math.min(96, p + 5));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setPosition(4);
    } else if (e.key === 'End') {
      e.preventDefault();
      setPosition(96);
    }
  };

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        data-testid="restoration-pond-stage"
        className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] select-none touch-none cursor-ew-resize bg-[#0E0D0B]"
      >
        {/* After Layer (Full Luminous Restored Wood) */}
        <img
          src={imageSrc}
          alt="Restored Burma teak tabletop glowing with hand-rubbed satin amber oil polish"
          referrerPolicy="no-referrer"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Before Layer (Calibrated Weathered / Oxidized Wood Clipped by Slider Position) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={imageSrc}
            alt="Weathered dull solid wood surface prior to sanding and restoration polishing"
            referrerPolicy="no-referrer"
            draggable={false}
            className="w-full h-full object-cover"
            style={{
              filter: 'saturate(0.32) contrast(0.84) brightness(0.92) sepia(0.24)',
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#3B332A]/25 mix-blend-multiply"
          />
        </div>

        {/* Tactile Pond Ripple Concentric Satin-Oil Waves */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-10">
          {ripples.map((r) => (
            <React.Fragment key={r.id}>
              <span
                className="pond-ripple-ring absolute w-24 h-24 rounded-full border-2 border-[#E8B178]/85"
                style={{ left: `${r.x}px`, top: `${r.y}px` }}
              />
              <span
                className="pond-ripple-ring absolute w-16 h-16 rounded-full border border-[#FAF8F3]/75"
                style={{ left: `${r.x}px`, top: `${r.y}px`, animationDelay: '90ms' }}
              />
            </React.Fragment>
          ))}
        </div>

        {/* Clean scrim labels */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none text-xs font-medium text-white z-20">
          <span className="px-2.5 py-1 bg-[#161411]/75 backdrop-blur-sm rounded-sm">
            {beforeLabel}
          </span>
          <span className="px-2.5 py-1 bg-[#161411]/75 backdrop-blur-sm rounded-sm">
            {afterLabel}
          </span>
        </div>

        {/* Vertical Divider Line + Accessible Handle */}
        <div
          className="absolute top-0 bottom-0 w-[2px] bg-[#FAF8F3]/90 pointer-events-none z-20"
          style={{ left: `${position}%` }}
        />

        <div
          role="slider"
          tabIndex={0}
          aria-label="Before and after furniture polishing comparison slider"
          aria-valuemin={4}
          aria-valuemax={96}
          aria-valuenow={position}
          aria-valuetext={`${position}% restored comparison`}
          onKeyDown={handleKeyDown}
          style={{ left: `${position}%` }}
          className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[#F4F1EA] text-[#141210] border-2 border-[#B8925A] shadow-lg flex items-center justify-center cursor-ew-resize"
        >
          <MoveHorizontal className="w-5 h-5" aria-hidden="true" />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A534A] dark:text-[#ABA396]">
        <span>{caption}</span>
        <span className="font-mono tabular-nums text-[#1F1C18] dark:text-[#F0ECE4]">
          Split: {position}% / {100 - position}%
        </span>
      </div>
    </div>
  );
}
