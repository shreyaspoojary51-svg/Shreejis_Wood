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
      className="py-24 sm:py-32 bg-[#0E0D0B] text-[#F4F1EA] border-t border-white/10"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#D6B47C] mb-3">
              Bhiwandi Buyer Protection · Interactive Craft Inspection
            </p>
            <h2
              id="truth-inspector-heading"
              className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-light tracking-[-0.02em] text-[#F4F1EA] leading-[1.03]"
            >
              Shine a light on what others{' '}
              <span className="italic text-[#D6B47C]">hide beneath stain.</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setTorchActive((prev) => !prev)}
            aria-pressed={torchActive}
            data-testid="torch-mode-toggle"
            className="inline-flex items-center gap-2 self-start lg:self-auto px-4 py-2.5 rounded-[2px] border border-white/16 hover:border-[#D6B47C] text-[11px] font-mono uppercase tracking-[0.14em] text-[#F4F1EA] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Flashlight className="w-3.5 h-3.5 text-[#D6B47C]" aria-hidden="true" />
            <span>{torchActive ? 'Torchlight Beam: On' : 'Torchlight Beam: Off'}</span>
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
            className="lg:col-span-7 relative rounded-[2px] border border-white/12 overflow-hidden bg-[#141210] p-6 sm:p-8 flex flex-col justify-between"
          >
            {/* Subtle smoked wood horizontal grain lines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(176deg, rgba(184,146,90,0.14) 0px, rgba(184,146,90,0.14) 1px, transparent 1px, transparent 14px)',
              }}
            />

            {/* Flashlight Radial Beam Layer (GPU-friendly radial spotlight) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: torchActive ? 1 : 0,
                background:
                  'radial-gradient(290px circle at var(--torch-x) var(--torch-y), rgba(214, 180, 124, 0.24) 0%, rgba(184, 146, 90, 0.08) 42%, rgba(14, 13, 11, 0.8) 78%)',
              }}
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between gap-4 pb-5 mb-6 border-b border-white/10">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D6B47C]">
                    Workshop Torchlight Bench · Kasheli
                  </p>
                  <p className="text-xs text-[#BDB4A7] mt-1">
                    {torchActive
                      ? 'Glide your cursor across the smoked timber bench to illuminate our 4 structural checks.'
                      : 'Full bench illumination active — all 4 structural checks visible.'}
                  </p>
                </div>
                <span className="font-mono text-[11px] text-[#D6B47C] tabular-nums shrink-0">
                  4 / 4 Verified
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {TORCH_PROOFS.map((item) => (
                  <div
                    key={item.code}
                    className="p-4 rounded-[2px] border border-white/10 bg-[#0E0D0B]/70 hover:border-[#D6B47C]/45 transition-colors"
                  >
                    <p className="font-mono text-[11px] text-[#D6B47C] mb-1.5 tabular-nums">
                      {item.code}.
                    </p>
                    <h3 className="font-serif text-xl font-light text-[#F4F1EA] mb-2 leading-snug">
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
                className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#D6B47C] hover:underline underline-offset-4 cursor-pointer"
              >
                <span>Compare Wood Species</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* RIGHT 5 COLS: INTERACTIVE GLASS SHATTER "BREAK THE VENEER MYTH" PANE */}
          <div
            data-testid="glass-shatter-card"
            data-shattered={shattered ? 'true' : 'false'}
            className="lg:col-span-5 relative rounded-[2px] border border-white/12 overflow-hidden bg-[#161411] min-h-[380px] flex flex-col justify-between p-6 sm:p-8"
          >
            {/* Underneath Revealed Solid Timber Guarantee */}
            <div className="relative z-10 flex-1 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#9BC08B] mb-4">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Showroom Opacity Shattered · Guarantee</span>
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl font-light text-[#F4F1EA] leading-snug mb-4">
                  100% Written Timber Disclosure on{' '}
                  <span className="italic text-[#D6B47C]">Every GST Invoice.</span>
                </h3>
                <p className="text-sm leading-relaxed text-[#CFC7BA] mb-5">
                  No vague &ldquo;best quality Sagwan&rdquo; promises. Your written quote separates
                  exact species for load rails, tabletops, drawer boxes, and back panels—backed by
                  raw-frame inspection before polish.
                </p>

                <dl className="space-y-2.5 text-xs border-t border-white/12 pt-4">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#ABA396]">Raw Frame Proof</dt>
                    <dd className="font-mono text-[#F4F1EA]">Kasheli Visit or Video</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#ABA396]">Structural Guarantee</dt>
                    <dd className="font-mono text-[#D6B47C]">5-Year Written Card</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#ABA396]">Direct Accountability</dt>
                    <dd className="font-mono text-[#F4F1EA]">{BUSINESS_FACTS.primaryPhone}</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 pt-5 border-t border-white/12 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onOpenBooking('Raw Timber Kasheli Inspection')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[2px] bg-[#F4F1EA] hover:bg-[#D6B47C] text-[#141210] text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Book Workshop Visit</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>

                {shattered && (
                  <button
                    type="button"
                    onClick={() => setShattered(false)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.12em] text-[#BDB4A7] hover:text-[#F4F1EA] transition-colors cursor-pointer"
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
                  className="glass-shockwave pointer-events-none absolute left-1/2 top-1/2 w-36 h-36 rounded-full border-2 border-[#D6B47C]/90"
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
                  stroke="#F4F1EA"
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
                  className="absolute inset-0 w-full h-full flex flex-col items-center justify-center text-center p-8 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D6B47C]"
                >
                  <span className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-[#D6B47C]/50 bg-[#0E0D0B]/70 text-[#D6B47C] mb-4 group-hover:scale-105 transition-transform">
                    <Sparkles className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#D6B47C] mb-2">
                    The Veneer &amp; MDF Myth
                  </p>
                  <p className="font-serif text-2xl sm:text-3xl font-light text-[#F4F1EA] leading-snug max-w-xs mb-4">
                    &ldquo;Every Bhiwandi shop hides MDF{' '}
                    <span className="italic text-[#D6B47C]">under dark polish.&rdquo;</span>
                  </p>
                  <span className="inline-flex items-center gap-2 mt-1 px-5 py-2.5 rounded-[2px] bg-[#F4F1EA] group-hover:bg-[#D6B47C] text-[#141210] text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors">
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
