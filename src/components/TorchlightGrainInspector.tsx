import React, { useMemo, useRef, useState } from 'react';
import { ArrowRight, Flashlight, RotateCcw, ShieldCheck } from 'lucide-react';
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
    spec: '650–820 kg/m³',
    detail:
      'Every load-bearing leg and sofa rail is milled from matured heartwood tested below 12% moisture—preventing monsoon splits.',
  },
  {
    code: '02',
    title: 'Drawbore Mortise & Tenon',
    spec: 'Hardwood Dowels',
    detail:
      'Interlocking timber tongues pinned with solid hardwood dowels—zero pneumatic staple-gun shortcuts hidden inside corners.',
  },
  {
    code: '03',
    title: '5-Coat Hand-Rubbed Finish',
    spec: 'Open-Pore Linen Oil',
    detail:
      'Four grit sanding passes, pore sealing, and linen-rubbed oil or matte melamine that preserves tactile open wood grain.',
  },
  {
    code: '04',
    title: 'Daylight Pre-Polish Approval',
    spec: 'Raw Frame Sign-Off',
    detail:
      'Inspect your raw unsanded frame in person at Kasheli or via daylight WhatsApp video before the first drop of stain is applied.',
  },
];

/**
 * Isometric Drawbore Mortise-and-Tenon schematic mark (inspired by wheresryan22/anatomy).
 * Replaces generic sparkle clichés with authentic joinery geometry.
 */
function MortiseTenonAnatomyMark() {
  return (
    <svg
      viewBox="0 0 88 88"
      fill="none"
      aria-hidden="true"
      className="w-16 h-16 mb-5 text-[#D6B47C] transition-transform duration-500 group-hover:scale-105"
    >
      {/* Outer framing hairline ring */}
      <circle cx="44" cy="44" r="41" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.35" />
      {/* Isometric Mortise Post */}
      <path
        d="M22 30 L40 20 L56 29 L56 64 L38 74 L22 65 Z"
        stroke="currentColor"
        strokeWidth="1.15"
        fill="rgba(214, 180, 124, 0.05)"
      />
      <path d="M22 30 L38 39 L56 29" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.65" />
      <path d="M38 39 L38 74" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.65" />
      {/* Isometric Tenon Rail Sliding Into Socket */}
      <path
        d="M46 43 L68 31 L76 36 L76 50 L54 62 L46 57 Z"
        stroke="#F4F1EA"
        strokeWidth="1.15"
        fill="rgba(14, 13, 11, 0.85)"
      />
      <path d="M46 43 L54 48 L76 36" stroke="#F4F1EA" strokeWidth="0.85" strokeOpacity="0.6" />
      {/* Drawbore Hardwood Dowel Pin */}
      <line
        x1="50"
        y1="23"
        x2="50"
        y2="52"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeDasharray="2.5 2"
      />
      <circle cx="50" cy="23" r="2.2" fill="currentColor" />
    </svg>
  );
}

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
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#D6B47C] mb-3">
              Bhiwandi Buyer Protection · Structural Inspection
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* LEFT 7 COLS: BORDERLESS HAIRLINE ARCHITECTURAL LEDGER WITH RADIAL TORCHLIGHT (ZERO CARDS-IN-CARDS) */}
          <div
            ref={boardRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            data-testid="torchlight-board"
            data-cursor="INSPECT"
            style={
              {
                '--torch-x': '38%',
                '--torch-y': '42%',
              } as React.CSSProperties
            }
            className="lg:col-span-7 relative rounded-[2px] border-y border-white/12 overflow-hidden bg-[#12100E] px-6 sm:px-8 py-7 flex flex-col justify-between"
          >
            {/* Subtle smoked timber horizontal grain lines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(176deg, rgba(184,146,90,0.14) 0px, rgba(184,146,90,0.14) 1px, transparent 1px, transparent 16px)',
              }}
            />

            {/* Flashlight Radial Beam Layer (GPU-friendly radial spotlight) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: torchActive ? 1 : 0,
                background:
                  'radial-gradient(310px circle at var(--torch-x) var(--torch-y), rgba(214, 180, 124, 0.24) 0%, rgba(184, 146, 90, 0.08) 44%, rgba(14, 13, 11, 0.82) 78%)',
              }}
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between gap-4 pb-5 border-b border-white/12">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D6B47C]">
                    Workshop Torchlight Bench · Kasheli
                  </p>
                  <p className="text-xs text-[#BDB4A7] mt-1">
                    {torchActive
                      ? 'Glide across the smoked bench to illuminate our four structural checks.'
                      : 'Full bench illumination active — all four structural checks visible.'}
                  </p>
                </div>
                <span className="font-mono text-[11px] text-[#D6B47C] tabular-nums shrink-0">
                  4 / 4 Verified
                </span>
              </div>

              {/* Clean Architectural Hairline Rows — Zero Nested Box Clutter */}
              <ol className="divide-y divide-white/10">
                {TORCH_PROOFS.map((item) => (
                  <li
                    key={item.code}
                    className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-5 items-baseline group"
                  >
                    <div className="sm:col-span-1 font-mono text-xs text-[#D6B47C] tabular-nums">
                      {item.code}
                    </div>
                    <div className="sm:col-span-4">
                      <h3 className="font-serif text-[21px] font-light text-[#F4F1EA] leading-snug group-hover:text-[#D6B47C] transition-colors">
                        {item.title}
                      </h3>
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#9E9589] mt-1">
                        {item.spec}
                      </p>
                    </div>
                    <p className="sm:col-span-7 text-xs sm:text-[13px] leading-relaxed text-[#CFC7BA]">
                      {item.detail}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            <div className="relative z-10 mt-4 pt-5 border-t border-white/12 flex flex-wrap items-center justify-between gap-3 text-xs text-[#BDB4A7]">
              <span>Inspected personally by {BUSINESS_FACTS.contactPerson} before dispatch.</span>
              <button
                type="button"
                onClick={onNavigateMaterials}
                className="kinetic-link inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#D6B47C] cursor-pointer"
              >
                <span className="kinetic-link-inner">
                  <span>Compare Wood Species</span>
                  <span aria-hidden="true" className="text-[#F4F1EA]">Compare Wood Species</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* RIGHT 5 COLS: INTERACTIVE LIQUID-GLASS SHATTER PANE WITH ARCHITECTURAL JOINERY ANATOMY MARK */}
          <div
            data-testid="glass-shatter-card"
            data-shattered={shattered ? 'true' : 'false'}
            className="lg:col-span-5 relative rounded-[2px] border border-white/14 overflow-hidden bg-[#151310] min-h-[400px] flex flex-col justify-between p-7 sm:p-9"
          >
            {/* Underneath Revealed Solid Timber Guarantee */}
            <div className="relative z-10 flex-1 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#9BC08B] mb-4">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Showroom Opacity Shattered · Guarantee</span>
                </div>
                <h3 className="font-serif text-3xl font-light text-[#F4F1EA] leading-[1.12] mb-4">
                  100% Written Timber Disclosure on{' '}
                  <span className="italic text-[#D6B47C]">Every GST Invoice.</span>
                </h3>
                <p className="text-sm leading-relaxed text-[#CFC7BA] mb-6">
                  No vague &ldquo;best quality Sagwan&rdquo; promises. Your written quote separates
                  exact species for load rails, tabletops, drawer boxes, and back panels—backed by
                  raw-frame inspection before polish.
                </p>

                <dl className="space-y-3 text-xs border-t border-white/12 pt-5">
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

              <div className="mt-7 pt-5 border-t border-white/12 flex flex-wrap items-center justify-between gap-3">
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
                  shattered ? 'opacity-0' : 'opacity-28'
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
                  data-cursor="SHATTER"
                  className="absolute inset-0 w-full h-full flex flex-col items-center justify-center text-center p-8 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D6B47C]"
                >
                  <MortiseTenonAnatomyMark />
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#D6B47C] mb-2">
                    The Veneer &amp; MDF Myth
                  </p>
                  <p className="font-serif text-2xl sm:text-3xl font-light text-[#F4F1EA] leading-snug max-w-xs mb-5">
                    &ldquo;Every Bhiwandi shop hides MDF{' '}
                    <span className="italic text-[#D6B47C]">under dark polish.&rdquo;</span>
                  </p>
                  <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[2px] bg-[#F4F1EA] group-hover:bg-[#D6B47C] text-[#141210] text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors">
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
