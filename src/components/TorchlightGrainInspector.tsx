import React, { useMemo, useRef, useState } from 'react';
import { ArrowRight, Flashlight, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react';
import { BUSINESS_FACTS } from '../data/catalog';
import { generateGlassShards } from '../utils/sensoryEffects';

interface TorchlightGrainInspectorProps {
  onOpenBooking: (context?: string) => void;
  onNavigateMaterials: () => void;
}

const TORCH_PROOFS = [
  {
    code: '01',
    title: 'Kiln-Seasoned Heartwood (<12%)',
    detail:
      'Every load-bearing leg and sofa rail is milled from matured heartwood tested below 12% moisture—preventing monsoon splits.',
  },
  {
    code: '02',
    title: 'Drawbore Mortise & Tenon',
    detail:
      'Interlocking timber tongues pinned with solid hardwood dowels—zero pneumatic staple-gun shortcuts hidden inside corners.',
  },
  {
    code: '03',
    title: '5-Coat Hand-Rubbed Finish',
    detail:
      'Four grit sanding passes, pore sealing, and linen-rubbed oil or matte melamine that preserves tactile open wood grain.',
  },
  {
    code: '04',
    title: 'Daylight Pre-Polish Approval',
    detail:
      'Inspect your raw unsanded frame in person at Kasheli or via daylight WhatsApp video before the first drop of stain is applied.',
  },
];

export function TorchlightGrainInspector({
  onOpenBooking,
  onNavigateMaterials,
}: TorchlightGrainInspectorProps) {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [torchActive, setTorchActive] = useState(true);
  const [shattered, setShattered] = useState(false);

  const shards = useMemo(() => generateGlassShards(), []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = boardRef.current;
    if (!el || !torchActive) return;
    const rect = el.getBoundingClientRect();
    const x = Math.round(e.clientX - rect.left);
    const y = Math.round(e.clientY - rect.top);
    el.style.setProperty('--torch-x', `${x}px`);
    el.style.setProperty('--torch-y', `${y}px`);
  };

  const handlePointerLeave = () => {
    const el = boardRef.current;
    if (!el) return;
    el.style.setProperty('--torch-x', '50%');
    el.style.setProperty('--torch-y', '42%');
  };

  return (
    <section
      id="workshop-truth-inspector"
      aria-labelledby="truth-inspector-heading"
      className="py-20 sm:py-28 bg-[#161411] text-[#FAF8F3] border-t border-[#2E2A24]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#E8B178] mb-3">
              Bhiwandi Buyer Protection · Interactive Craft Inspection
            </p>
            <h2
              id="truth-inspector-heading"
              className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#FAF8F3] leading-[1.08]"
            >
              Shine a light on what others hide beneath dark stain.
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setTorchActive((prev) => !prev)}
            aria-pressed={torchActive}
            data-testid="torch-mode-toggle"
            className="inline-flex items-center gap-2 self-start lg:self-auto px-4 py-2.5 rounded-md border border-white/18 hover:border-[#E8B178] text-xs font-medium text-[#FAF8F3] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Flashlight className="w-3.5 h-3.5 text-[#E8B178]" aria-hidden="true" />
            <span>{torchActive ? 'Torchlight Beam: On (Reveal All)' : 'Torchlight Beam: Off (Enable Beam)'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* LEFT 7 COLS: WORKSHOP TORCHLIGHT (FLASHLIGHT MODE) INSPECTION BOARD */}
          <div
            ref={boardRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            data-testid="torchlight-board"
            style={
              {
                '--torch-x': '38%',
                '--torch-y': '42%',
              } as React.CSSProperties
            }
            className="lg:col-span-7 relative rounded-md border border-[#322C24] overflow-hidden bg-[#1D1914] p-6 sm:p-8 flex flex-col justify-between"
          >
            {/* Subtle smoked wood horizontal grain lines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(176deg, rgba(200,121,42,0.12) 0px, rgba(200,121,42,0.12) 1px, transparent 1px, transparent 14px)',
              }}
            />

            {/* Flashlight Radial Beam Layer (GPU-friendly radial spotlight) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: torchActive ? 1 : 0,
                background:
                  'radial-gradient(290px circle at var(--torch-x) var(--torch-y), rgba(232, 177, 120, 0.24) 0%, rgba(200, 121, 42, 0.08) 42%, rgba(16, 14, 11, 0.78) 78%)',
              }}
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between gap-4 pb-5 mb-6 border-b border-white/10">
                <div>
                  <p className="font-mono text-[11px] text-[#E8B178]">
                    WORKSHOP TORCHLIGHT BENCH · KASHELI
                  </p>
                  <p className="text-xs text-[#BDB4A7] mt-1">
                    {torchActive
                      ? 'Glide your cursor across the smoked timber bench to illuminate our 4 structural checks.'
                      : 'Full bench illumination active — all 4 structural checks visible.'}
                  </p>
                </div>
                <span className="font-mono text-xs text-[#E8B178]/90 tabular-nums shrink-0">
                  4 / 4 Verified
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {TORCH_PROOFS.map((item) => (
                  <div
                    key={item.code}
                    className="p-4 rounded-md border border-white/10 bg-[#161310]/70 hover:border-[#E8B178]/45 transition-colors"
                  >
                    <p className="font-mono text-xs text-[#E8B178] mb-1.5 tabular-nums">
                      {item.code}.
                    </p>
                    <h3 className="font-serif text-xl font-semibold text-[#FAF8F3] mb-2 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] leading-relaxed text-[#CFC7BA]">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#BDB4A7]">
              <span>Inspected personally by {BUSINESS_FACTS.contactPerson} before dispatch.</span>
              <button
                type="button"
                onClick={onNavigateMaterials}
                className="inline-flex items-center gap-1.5 font-medium text-[#E8B178] hover:underline underline-offset-4 cursor-pointer"
              >
                <span>Compare Wood Species Matrix</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* RIGHT 5 COLS: INTERACTIVE GLASS SHATTER "BREAK THE VENEER MYTH" PANE */}
          <div
            data-testid="glass-shatter-card"
            data-shattered={shattered ? 'true' : 'false'}
            className="lg:col-span-5 relative rounded-md border border-[#322C24] overflow-hidden bg-[#211C16] min-h-[380px] flex flex-col justify-between p-6 sm:p-8"
          >
            {/* Underneath Revealed Solid Timber Guarantee */}
            <div className="relative z-10 flex-1 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[#8EB57E] mb-4">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Showroom Opacity Shattered · Honest Guarantee</span>
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#FAF8F3] leading-snug mb-4">
                  100% Written Timber Disclosure on Every GST Invoice.
                </h3>
                <p className="text-sm leading-relaxed text-[#D4CCC0] mb-5">
                  No vague &ldquo;best quality Sagwan&rdquo; promises. Your written quote separates
                  exact species for load rails, tabletops, drawer boxes, and back panels—backed by
                  raw-frame inspection before polish.
                </p>

                <dl className="space-y-2.5 text-xs border-t border-white/12 pt-4">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#ABA396]">Raw Frame Proof</dt>
                    <dd className="font-mono text-[#FAF8F3]">Kasheli Visit or Video</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#ABA396]">Structural Guarantee</dt>
                    <dd className="font-mono text-[#E8B178]">5-Year Written Card</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#ABA396]">Direct Accountability</dt>
                    <dd className="font-mono text-[#FAF8F3]">{BUSINESS_FACTS.primaryPhone}</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 pt-5 border-t border-white/12 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onOpenBooking('Raw Timber Kasheli Inspection')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#C8792A] hover:bg-[#A9621F] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Book Workshop Visit</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>

                {shattered && (
                  <button
                    type="button"
                    onClick={() => setShattered(false)}
                    className="inline-flex items-center gap-1.5 text-xs text-[#BDB4A7] hover:text-[#FAF8F3] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset Glass</span>
                  </button>
                )}
              </div>
            </div>

            {/* Interactive Liquid Glass Shatter Shards Overlay */}
            <div
              aria-hidden={shattered}
              className={`absolute inset-0 z-20 ${shattered ? 'pointer-events-none' : 'pointer-events-auto'}`}
            >
              {shattered && (
                <span
                  aria-hidden="true"
                  className="glass-shockwave pointer-events-none absolute left-1/2 top-1/2 w-36 h-36 rounded-full border-2 border-[#E8B178]/90"
                />
              )}

              {shards.map((shard) => (
                <div
                  key={shard.id}
                  style={{
                    clipPath: shard.clipPath,
                    transform: shattered
                      ? `translate3d(${shard.tx}px, ${shard.ty}px, 0) rotate(${shard.rot}deg) scale(0.82)`
                      : 'translate3d(0, 0, 0) rotate(0deg) scale(1)',
                    opacity: shattered ? 0 : 1,
                    transitionProperty: 'transform, opacity',
                    transitionDuration: '680ms',
                    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    transitionDelay: shattered ? `${shard.delayMs}ms` : '0ms',
                  }}
                  className="absolute inset-0 liquid-glass border border-white/15"
                />
              ))}

              {/* Subtle fracture hairline SVG drawn across the intact liquid glass */}
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className={`absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-300 ${
                  shattered ? 'opacity-0' : 'opacity-30'
                }`}
              >
                <path
                  d="M34 0 L26 48 L0 38 M26 48 L58 42 L68 0 M58 42 L100 40 M26 48 L32 100 M58 42 L64 100"
                  stroke="#FAF8F3"
                  strokeWidth="0.35"
                  fill="none"
                />
              </svg>

              {/* Accessible Interactive Trigger Surface */}
              {!shattered && (
                <button
                  type="button"
                  onClick={() => setShattered(true)}
                  data-testid="glass-shatter-trigger"
                  className="absolute inset-0 w-full h-full flex flex-col items-center justify-center text-center p-8 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E8B178]"
                >
                  <span className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-[#E8B178]/50 bg-[#161411]/60 text-[#E8B178] mb-4 group-hover:scale-105 transition-transform">
                    <Sparkles className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <p className="font-mono text-[11px] text-[#E8B178] tracking-wide mb-2">
                    THE VENEER &amp; MDF MYTH
                  </p>
                  <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#FAF8F3] leading-snug max-w-xs mb-3">
                    &ldquo;Every Bhiwandi shop hides MDF under dark polish.&rdquo;
                  </p>
                  <span className="inline-flex items-center gap-2 mt-2 px-4 py-2 rounded-md bg-[#C8792A] group-hover:bg-[#A9621F] text-white text-xs font-semibold transition-colors">
                    <span>Tap to Shatter the Myth</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
