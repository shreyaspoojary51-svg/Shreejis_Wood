import React, { useState } from 'react';
import { BookOpen, Check, ChevronDown, ShieldCheck } from 'lucide-react';
import {
  BUSINESS_FACTS,
  CARE_GUIDES,
  LEGACY_CATALOG_CATEGORIES,
  WOOD_SPECIES_MATRIX,
} from '../data/catalog';

interface MaterialsTrustPageProps {
  onOpenBooking: (context?: string) => void;
  onStartEstimate: () => void;
}

const FINISH_SAMPLES = [
  {
    id: 'natural-oil',
    name: 'Hand-Rubbed Natural Wood Oil',
    sheen: 'Low Matte (10% sheen)',
    scratchResistance: 'Easy spot-repair at home',
    feel: 'Open tactile grain — feels like real timber',
    gradient: 'linear-gradient(135deg, #B9804A 0%, #8C5525 100%)',
  },
  {
    id: 'matte-melamine',
    name: 'Satin Matte Melamine (Workshop Standard)',
    sheen: 'Soft Satin (25% sheen)',
    scratchResistance: 'High everyday durability',
    feel: 'Silky smooth, sealed against coastal humidity',
    gradient: 'linear-gradient(135deg, #A26735 0%, #6D3F1A 100%)',
  },
  {
    id: 'pu-satin',
    name: 'Heat-Resistant PU Satin Coat',
    sheen: 'Refined Satin (35% sheen)',
    scratchResistance: 'Superior tea-cup & heat ring resistance',
    feel: 'Glass-smooth architectural dining finish',
    gradient: 'linear-gradient(135deg, #8F5628 0%, #563012 100%)',
  },
  {
    id: 'smoked-walnut',
    name: 'Smoked Walnut Heritage Polish',
    sheen: 'Velvet Deep Matte (18% sheen)',
    scratchResistance: 'High · UV-stabilized stain',
    feel: 'Rich espresso-brown depth without plastic gloss',
    gradient: 'linear-gradient(135deg, #5C3D28 0%, #311D11 100%)',
  },
];

export function MaterialsTrustPage({
  onOpenBooking,
  onStartEstimate,
}: MaterialsTrustPageProps) {
  const [selectedFinishId, setSelectedFinishId] = useState(FINISH_SAMPLES[1].id);
  const [openGuideId, setOpenGuideId] = useState<string>(CARE_GUIDES[0].id);

  const activeFinish =
    FINISH_SAMPLES.find((f) => f.id === selectedFinishId) ?? FINISH_SAMPLES[0];

  return (
    <div className="pt-24 sm:pt-28 pb-24 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 space-y-20">
      {/* Intro */}
      <header className="max-w-3xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#8C6937] dark:text-[#D6B47C] mb-3">
          Trust Architecture · Radical Material Transparency
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl font-light tracking-[-0.02em] text-[#141210] dark:text-[#F4F1EA] leading-[1.04] mb-4">
          How to verify solid wood —{' '}
          <span className="italic text-[#8C6937] dark:text-[#D6B47C]">
            and our written promise to every buyer.
          </span>
        </h1>
        <p className="text-[15px] text-[#524C44] dark:text-[#BDB5A8] leading-relaxed">
          We know buyers arrive in Bhiwandi cautious about engineered-wood substitution and verbal
          promises. Here is our exact material matrix, verbatim structural warranty, and workshop
          guides—published openly.
        </p>
      </header>

      {/* 1. Wood Species Comparison Matrix */}
      <section aria-labelledby="wood-matrix-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-6 border-b border-[#DFD8CB] dark:border-white/10">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8C6937] dark:text-[#D6B47C] mb-2">
              01 · Timber Provenance Ledger
            </p>
            <h2
              id="wood-matrix-heading"
              className="font-serif text-3xl sm:text-4xl font-light text-[#141210] dark:text-[#F4F1EA]"
            >
              Honest Timber &amp; Board Comparison
            </h2>
            <p className="text-sm text-[#5C554C] dark:text-[#ABA396] mt-1">
              Every plank and plywood layer is itemized line-by-line on your quotation.
            </p>
          </div>
          <button
            type="button"
            onClick={onStartEstimate}
            className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8C6937] dark:text-[#D6B47C] border-b border-[#8C6937]/40 dark:border-[#D6B47C]/40 pb-1 hover:border-[#8C6937] cursor-pointer self-start sm:self-auto"
          >
            Compare Wood Costs in Estimator →
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {WOOD_SPECIES_MATRIX.map((wood) => (
            <article
              key={wood.id}
              className="bg-[#FCFBF8] dark:bg-[#151310] border border-[#DFD8CB] dark:border-white/10 rounded-[2px] p-6 sm:p-7 flex flex-col"
            >
              <div className="flex items-center gap-3.5 mb-4">
                <div
                  aria-hidden="true"
                  className="w-10 h-10 rounded-[2px] shrink-0 border border-black/15"
                  style={{ backgroundColor: wood.swatchHex }}
                />
                <div>
                  <h3 className="font-serif text-2xl font-light text-[#141210] dark:text-[#F4F1EA] leading-tight">
                    {wood.name}
                  </h3>
                  <p className="font-mono text-[11px] text-[#736B60] dark:text-[#9F978C] mt-0.5">
                    {wood.priceTier}
                  </p>
                </div>
              </div>

              <p className="text-sm text-[#524C44] dark:text-[#C4BCB0] mb-5 leading-relaxed">
                {wood.subtitle}
              </p>

              <dl className="space-y-3 text-xs border-t border-[#EAE3D7] dark:border-white/10 pt-4 mb-5">
                <div className="flex justify-between gap-3">
                  <dt className="text-[#736B60] dark:text-[#9F978C]">Density</dt>
                  <dd className="font-mono text-right text-[#141210] dark:text-[#F4F1EA] tabular-nums">
                    {wood.density}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#736B60] dark:text-[#9F978C]">Monsoon Durability</dt>
                  <dd className="text-right font-medium text-[#141210] dark:text-[#F4F1EA]">
                    {wood.monsoonRating}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#736B60] dark:text-[#9F978C]">Expected Lifespan</dt>
                  <dd className="font-mono text-right text-[#141210] dark:text-[#F4F1EA] tabular-nums">
                    {wood.lifespan}
                  </dd>
                </div>
              </dl>

              <div className="mt-auto space-y-2.5 text-xs pt-4 border-t border-[#EAE3D7] dark:border-white/10">
                <p>
                  <strong className="font-medium text-[#141210] dark:text-[#F4F1EA]">Best used for:</strong>{' '}
                  <span className="text-[#5C554C] dark:text-[#BDB5A8]">{wood.bestFor}</span>
                </p>
                <p className="text-[#3F6337] dark:text-[#8EB57E]">
                  <strong className="font-medium">Honest caveat:</strong> {wood.honestCaveat}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 2. Interactive Finish & Polish Swatch Inspector */}
      <section
        aria-labelledby="finish-inspector-heading"
        className="bg-[#ECE7DE] dark:bg-[#110F0D] border border-[#DFD8CB] dark:border-white/10 rounded-[2px] p-6 sm:p-10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8C6937] dark:text-[#D6B47C]">
              02 · Surface Craft &amp; Sheen
            </p>
            <h2
              id="finish-inspector-heading"
              className="font-serif text-3xl sm:text-4xl font-light text-[#141210] dark:text-[#F4F1EA]"
            >
              Compare Workshop Polish Finishes
            </h2>
            <p className="text-sm text-[#5C554C] dark:text-[#BDB5A8] leading-relaxed">
              We bring physical hand-finished timber blocks to your free doorstep measurement visit
              so you see how each polish reacts to your room&apos;s natural light.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2" role="radiogroup" aria-label="Workshop polish finish samples">
              {FINISH_SAMPLES.map((sample) => {
                const active = sample.id === selectedFinishId;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setSelectedFinishId(sample.id)}
                    className={`flex items-center gap-3 p-3.5 rounded-[2px] border text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#8C6937] dark:border-[#D6B47C] bg-[#FCFBF8] dark:bg-[#191714]'
                        : 'border-[#D8D0C2] dark:border-white/12 hover:border-[#8C6937]/60'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-8 h-8 rounded-[2px] shrink-0 flex items-center justify-center border border-black/15"
                      style={{ background: sample.gradient }}
                    >
                      {active && <Check className="w-4 h-4 text-white" />}
                    </span>
                    <span className="text-xs font-medium text-[#141210] dark:text-[#F4F1EA]">
                      {sample.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-[2px] overflow-hidden border border-[#D8D0C2] dark:border-white/12 bg-[#FCFBF8] dark:bg-[#151310]">
              <div
                className="h-40 w-full relative flex items-end p-6"
                style={{ background: activeFinish.gradient }}
              >
                <svg
                  className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
                  preserveAspectRatio="none"
                  viewBox="0 0 400 120"
                  aria-hidden="true"
                >
                  <path d="M0 22 Q120 12 240 24 T400 20" stroke="#141210" strokeWidth="1.5" fill="none" />
                  <path d="M0 52 Q140 62 280 48 T400 56" stroke="#141210" strokeWidth="1.2" fill="none" />
                  <path d="M0 84 Q100 72 220 88 T400 80" stroke="#141210" strokeWidth="1.5" fill="none" />
                </svg>
                <span className="relative z-10 font-serif text-2xl font-light text-white drop-shadow">
                  {activeFinish.name}
                </span>
              </div>
              <dl className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#736B60] dark:text-[#9F978C] mb-1">
                    Sheen Level
                  </dt>
                  <dd className="font-medium text-[#141210] dark:text-[#F4F1EA]">{activeFinish.sheen}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#736B60] dark:text-[#9F978C] mb-1">
                    Wear Resistance
                  </dt>
                  <dd className="font-medium text-[#141210] dark:text-[#F4F1EA]">
                    {activeFinish.scratchResistance}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#736B60] dark:text-[#9F978C] mb-1">
                    Tactile Feel
                  </dt>
                  <dd className="font-medium text-[#141210] dark:text-[#F4F1EA]">{activeFinish.feel}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Written Warranty & Transparent Invoice Structure */}
      <section aria-labelledby="warranty-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-[#FCFBF8] dark:bg-[#151310] border border-[#DFD8CB] dark:border-white/10 rounded-[2px] p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#3F6337] dark:text-[#8EB57E]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>03 · Published Verbatim · Written Warranty Charter</span>
          </div>
          <h2
            id="warranty-heading"
            className="font-serif text-3xl sm:text-4xl font-light text-[#141210] dark:text-[#F4F1EA]"
          >
            5-Year Written Structural Frame Warranty
          </h2>
          <ul className="space-y-3 text-sm text-[#524C44] dark:text-[#C4BCB0] leading-relaxed list-disc pl-5">
            <li>
              <strong className="font-medium text-[#141210] dark:text-[#F4F1EA]">What is covered (5 Years):</strong> Structural joint loosening, mortise/tenon
              separation, abnormal plank warping beyond natural seasonal movement, and borer/termite
              damage on solid Sheesham or Teak frames supplied by Shreeji&apos;s Wood.
            </li>
            <li>
              <strong className="font-medium text-[#141210] dark:text-[#F4F1EA]">Pre-polish inspection right:</strong> Every customer may inspect the unsanded
              raw frame in person at our Kasheli workshop or via daylight video call prior to
              finishing.
            </li>
            <li>
              <strong className="font-medium text-[#141210] dark:text-[#F4F1EA]">Hardware &amp; upholstery (1 Year):</strong> Gas-lift hydraulics, soft-close
              hinges, and foam sag covered for 12 months under normal residential use.
            </li>
            <li>
              <strong className="font-medium text-[#141210] dark:text-[#F4F1EA]">Transparent exclusions:</strong> Direct water flooding, exterior rain exposure,
              or third-party structural modifications.
            </li>
          </ul>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onOpenBooking('Warranty & Timber Sample Visit')}
              className="px-6 py-3.5 rounded-[2px] bg-[#141210] dark:bg-[#F4F1EA] hover:bg-[#8C6937] dark:hover:bg-[#D6B47C] text-[#F4F1EA] dark:text-[#141210] text-xs font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
            >
              Book a Free Timber &amp; Swatch Visit
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#141210] text-[#F4F1EA] border border-white/12 rounded-[2px] p-6 sm:p-8 space-y-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D6B47C]">
            GST Tax Invoice · HSN 9403 / 9404
          </p>
          <h3 className="font-serif text-2xl sm:text-3xl font-light text-[#F4F1EA]">
            Sample Billing &amp; Milestone Schedule
          </h3>
          <p className="text-xs text-[#C6BEB2] leading-relaxed">
            Formal tax invoice issued on order confirmation with exact timber species and board
            specifications listed line-by-line.
          </p>

          <dl className="space-y-3 text-sm border-y border-white/12 py-4">
            <div className="flex justify-between gap-4">
              <dt className="text-[#CFC7BA]">Step 1 · Measurement &amp; Drawing</dt>
              <dd className="font-mono text-[#D6B47C] tabular-nums">₹0 (Free)</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#CFC7BA]">Step 2 · Timber Procurement Advance</dt>
              <dd className="font-mono text-[#F4F1EA] tabular-nums">40%</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#CFC7BA]">Step 3 · After Raw Frame Approval</dt>
              <dd className="font-mono text-[#F4F1EA] tabular-nums">40%</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#CFC7BA]">Step 4 · Upon Home Installation</dt>
              <dd className="font-mono text-[#F4F1EA] tabular-nums">20%</dd>
            </div>
          </dl>

          <div className="text-xs text-[#C6BEB2] space-y-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#D6B47C]">
              Verified Contact
            </p>
            <p className="text-[#F4F1EA]">{BUSINESS_FACTS.contactPerson} · {BUSINESS_FACTS.primaryPhone}</p>
            <p className="leading-relaxed">{BUSINESS_FACTS.address}</p>
          </div>
        </div>
      </section>

      {/* 4. Cornerstone Indian Homeowner Guides */}
      <section aria-labelledby="guides-heading">
        <div className="mb-8">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#8C6937] dark:text-[#D6B47C] mb-2">
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>04 · Workshop Authority Library</span>
          </div>
          <h2
            id="guides-heading"
            className="font-serif text-3xl sm:text-4xl font-light text-[#141210] dark:text-[#F4F1EA]"
          >
            Practical Guides from Our Kasheli Foremen
          </h2>
        </div>

        <div className="divide-y divide-[#DFD8CB] dark:divide-white/10 border-y border-[#DFD8CB] dark:border-white/10">
          {CARE_GUIDES.map((guide) => {
            const isOpen = openGuideId === guide.id;
            return (
              <article key={guide.id} className="py-6">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenGuideId(isOpen ? '' : guide.id)}
                  className="w-full text-left flex items-start justify-between gap-6 cursor-pointer group"
                >
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#736B60] dark:text-[#9F978C] mb-1.5">
                      {guide.category} · {guide.readTime} · {guide.author}
                    </div>
                    <h3 className="font-serif text-2xl sm:text-3xl font-light text-[#141210] dark:text-[#F4F1EA] group-hover:text-[#8C6937] dark:group-hover:text-[#D6B47C] transition-colors">
                      {guide.title}
                    </h3>
                    <p className="text-sm text-[#5C554C] dark:text-[#BDB5A8] mt-1.5 max-w-3xl">
                      {guide.summary}
                    </p>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 mt-2 text-[#8C6937] dark:text-[#D6B47C] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-[#EAE3D7] dark:border-white/10">
                    <div className="lg:col-span-7 space-y-4 text-[15px] leading-relaxed text-[#464038] dark:text-[#D1C9BC]">
                      {guide.body.map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>
                    <div className="lg:col-span-5 bg-[#FCFBF8] dark:bg-[#151310] border border-[#DFD8CB] dark:border-white/10 rounded-[2px] p-5 space-y-3 h-fit">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8C6937] dark:text-[#D6B47C]">
                        Key Buyer Takeaways
                      </p>
                      <ul className="space-y-2.5 text-xs text-[#524C44] dark:text-[#C4BCB0] list-disc pl-4 leading-relaxed">
                        {guide.takeaways.map((pt, i) => (
                          <li key={i}>{pt}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* 5. Complete Workshop Catalog */}
      <section aria-labelledby="legacy-catalog-heading">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8C6937] dark:text-[#D6B47C] mb-2">
          05 · Extended Workshop Capabilities
        </p>
        <h2
          id="legacy-catalog-heading"
          className="font-serif text-3xl sm:text-4xl font-light text-[#141210] dark:text-[#F4F1EA] mb-6"
        >
          Also Supplied Directly from Our Bhiwandi Unit
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {LEGACY_CATALOG_CATEGORIES.map((item) => (
            <div
              key={item.name}
              className="p-6 rounded-[2px] bg-[#FCFBF8] dark:bg-[#151310] border border-[#DFD8CB] dark:border-white/10"
            >
              <h3 className="font-serif text-xl font-light text-[#141210] dark:text-[#F4F1EA] mb-2">
                {item.name}
              </h3>
              <p className="text-sm text-[#5C554C] dark:text-[#BDB5A8] leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
