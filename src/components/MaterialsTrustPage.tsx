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
    <div className="pt-24 sm:pt-28 pb-24 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
      {/* Intro */}
      <header className="max-w-3xl">
        <p className="text-xs font-medium text-[#9A5616] dark:text-[#E29A52] mb-3">
          Trust Architecture · Radical Material Transparency
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl font-semibold tracking-tight text-[#1F1C18] dark:text-[#F0ECE4] leading-[1.08] mb-4">
          How to verify solid wood—and our written promise to every buyer.
        </h1>
        <p className="text-base text-[#5A534A] dark:text-[#BDB5A8] leading-relaxed">
          We know buyers arrive in Bhiwandi cautious about engineered-wood substitution and verbal
          promises. Here is our exact material matrix, verbatim structural warranty, and workshop
          guides—published openly.
        </p>
      </header>

      {/* 1. Wood Species Comparison Matrix */}
      <section aria-labelledby="wood-matrix-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2
              id="wood-matrix-heading"
              className="font-serif text-3xl sm:text-4xl font-semibold text-[#1F1C18] dark:text-[#F0ECE4]"
            >
              01. Honest Timber &amp; Board Comparison
            </h2>
            <p className="text-sm text-[#5A534A] dark:text-[#ABA396] mt-1">
              Every plank and plywood layer is itemized line-by-line on your quotation.
            </p>
          </div>
          <button
            type="button"
            onClick={onStartEstimate}
            className="text-sm font-medium text-[#9A5616] dark:text-[#E29A52] hover:underline underline-offset-4 cursor-pointer self-start sm:self-auto"
          >
            Compare wood costs in Estimator →
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {WOOD_SPECIES_MATRIX.map((wood) => (
            <article
              key={wood.id}
              className="bg-white dark:bg-[#201D19] border border-[#E5DDD0] dark:border-[#2E2A24] rounded-md p-6 flex flex-col"
            >
              <div className="flex items-center gap-3.5 mb-4">
                <div
                  aria-hidden="true"
                  className="w-10 h-10 rounded-full shrink-0 border border-black/15"
                  style={{ backgroundColor: wood.swatchHex }}
                />
                <div>
                  <h3 className="font-serif text-2xl font-semibold text-[#1F1C18] dark:text-[#F0ECE4] leading-tight">
                    {wood.name}
                  </h3>
                  <p className="text-xs text-[#6B6257] dark:text-[#ABA396]">{wood.priceTier}</p>
                </div>
              </div>

              <p className="text-sm text-[#4E4840] dark:text-[#C4BCB0] mb-5">{wood.subtitle}</p>

              <dl className="space-y-3 text-xs border-t border-[#ECE4D8] dark:border-[#2E2A24] pt-4 mb-5">
                <div className="flex justify-between gap-3">
                  <dt className="text-[#6B6257] dark:text-[#ABA396]">Density</dt>
                  <dd className="font-mono text-right text-[#1F1C18] dark:text-[#F0ECE4] tabular-nums">
                    {wood.density}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#6B6257] dark:text-[#ABA396]">Monsoon Durability</dt>
                  <dd className="text-right font-medium text-[#1F1C18] dark:text-[#F0ECE4]">
                    {wood.monsoonRating}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#6B6257] dark:text-[#ABA396]">Expected Lifespan</dt>
                  <dd className="font-mono text-right text-[#1F1C18] dark:text-[#F0ECE4] tabular-nums">
                    {wood.lifespan}
                  </dd>
                </div>
              </dl>

              <div className="mt-auto space-y-2.5 text-xs pt-3 border-t border-[#ECE4D8] dark:border-[#2E2A24]">
                <p>
                  <strong className="text-[#1F1C18] dark:text-[#F0ECE4]">Best used for:</strong>{' '}
                  <span className="text-[#5A534A] dark:text-[#BDB5A8]">{wood.bestFor}</span>
                </p>
                <p className="text-[#4D6B42] dark:text-[#8EB57E]">
                  <strong>Honest caveat:</strong> {wood.honestCaveat}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 2. Interactive Finish & Polish Swatch Inspector */}
      <section
        aria-labelledby="finish-inspector-heading"
        className="bg-[#F5F0E7] dark:bg-[#1B1815] border border-[#E5DDD0] dark:border-[#2E2A24] rounded-md p-6 sm:p-10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <h2
              id="finish-inspector-heading"
              className="font-serif text-3xl sm:text-4xl font-semibold text-[#1F1C18] dark:text-[#F0ECE4]"
            >
              02. Compare Workshop Polish Finishes
            </h2>
            <p className="text-sm text-[#5A534A] dark:text-[#BDB5A8]">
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
                    className={`flex items-center gap-3 p-3.5 rounded-md border text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#C8792A] bg-white dark:bg-[#24201B]'
                        : 'border-[#E2D9C9] dark:border-[#342F28] hover:border-[#C8792A]/60'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center"
                      style={{ background: sample.gradient }}
                    >
                      {active && <Check className="w-4 h-4 text-white" />}
                    </span>
                    <span className="text-xs font-semibold text-[#1F1C18] dark:text-[#F0ECE4]">
                      {sample.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-md overflow-hidden border border-[#DFD6C7] dark:border-[#342F28] bg-white dark:bg-[#201D19]">
              <div
                className="h-36 w-full relative flex items-end p-5"
                style={{ background: activeFinish.gradient }}
              >
                {/* Subtle SVG timber grain lines */}
                <svg
                  className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
                  preserveAspectRatio="none"
                  viewBox="0 0 400 120"
                  aria-hidden="true"
                >
                  <path d="M0 22 Q120 12 240 24 T400 20" stroke="#161411" strokeWidth="1.5" fill="none" />
                  <path d="M0 52 Q140 62 280 48 T400 56" stroke="#161411" strokeWidth="1.2" fill="none" />
                  <path d="M0 84 Q100 72 220 88 T400 80" stroke="#161411" strokeWidth="1.5" fill="none" />
                </svg>
                <span className="relative z-10 font-serif text-2xl font-semibold text-white drop-shadow">
                  {activeFinish.name}
                </span>
              </div>
              <dl className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <dt className="text-[#6B6257] dark:text-[#ABA396] mb-1">Sheen Level</dt>
                  <dd className="font-medium text-[#1F1C18] dark:text-[#F0ECE4]">{activeFinish.sheen}</dd>
                </div>
                <div>
                  <dt className="text-[#6B6257] dark:text-[#ABA396] mb-1">Wear Resistance</dt>
                  <dd className="font-medium text-[#1F1C18] dark:text-[#F0ECE4]">
                    {activeFinish.scratchResistance}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#6B6257] dark:text-[#ABA396] mb-1">Tactile Feel</dt>
                  <dd className="font-medium text-[#1F1C18] dark:text-[#F0ECE4]">{activeFinish.feel}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Written Warranty & Transparent Invoice Structure */}
      <section aria-labelledby="warranty-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white dark:bg-[#201D19] border border-[#E5DDD0] dark:border-[#2E2A24] rounded-md p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#4D6B42] dark:text-[#8EB57E]">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Published Verbatim · Written Warranty Charter</span>
          </div>
          <h2
            id="warranty-heading"
            className="font-serif text-3xl font-semibold text-[#1F1C18] dark:text-[#F0ECE4]"
          >
            03. 5-Year Written Structural Frame Warranty
          </h2>
          <ul className="space-y-3 text-sm text-[#4E4840] dark:text-[#C4BCB0] leading-relaxed list-disc pl-5">
            <li>
              <strong>What is covered (5 Years):</strong> Structural joint loosening, mortise/tenon
              separation, abnormal plank warping beyond natural seasonal movement, and borer/termite
              damage on solid Sheesham or Teak frames supplied by Shreeji&apos;s Wood.
            </li>
            <li>
              <strong>Pre-polish inspection right:</strong> Every customer may inspect the unsanded
              raw frame in person at our Kasheli workshop or via daylight video call prior to
              finishing.
            </li>
            <li>
              <strong>Hardware &amp; upholstery (1 Year):</strong> Gas-lift hydraulics, soft-close
              hinges, and foam sag covered for 12 months under normal residential use.
            </li>
            <li>
              <strong>Transparent exclusions:</strong> Direct water flooding, exterior rain exposure,
              or third-party structural modifications.
            </li>
          </ul>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onOpenBooking('Warranty & Timber Sample Visit')}
              className="px-5 py-2.5 rounded-md bg-[#C8792A] hover:bg-[#A9621F] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Book a Free Timber &amp; Swatch Visit
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#FAF8F3] dark:bg-[#1B1815] border border-[#E5DDD0] dark:border-[#2E2A24] rounded-md p-6 sm:p-8 space-y-5">
          <h3 className="font-serif text-2xl font-semibold text-[#1F1C18] dark:text-[#F0ECE4]">
            Sample Billing &amp; Milestone Schedule
          </h3>
          <p className="text-xs text-[#6B6257] dark:text-[#ABA396]">
            Formal tax invoice with HSN 9403 (Furniture) / 9404 (Mattresses &amp; Cushions) issued
            on order confirmation.
          </p>

          <dl className="space-y-3 text-sm border-y border-[#E5DDD0] dark:border-[#2E2A24] py-4">
            <div className="flex justify-between gap-4">
              <dt className="text-[#5A534A] dark:text-[#ABA396]">Step 1 · Measurement &amp; Drawing</dt>
              <dd className="font-mono font-medium tabular-nums">₹0 (Free)</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#5A534A] dark:text-[#ABA396]">Step 2 · Timber Procurement Advance</dt>
              <dd className="font-mono font-medium tabular-nums">40%</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#5A534A] dark:text-[#ABA396]">Step 3 · After Raw Frame Approval</dt>
              <dd className="font-mono font-medium tabular-nums">40%</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#5A534A] dark:text-[#ABA396]">Step 4 · Upon Home Installation</dt>
              <dd className="font-mono font-medium tabular-nums">20%</dd>
            </div>
          </dl>

          <div className="text-xs text-[#5A534A] dark:text-[#ABA396] space-y-1">
            <p className="font-semibold text-[#1F1C18] dark:text-[#F0ECE4]">Verified Contact:</p>
            <p>{BUSINESS_FACTS.contactPerson} · {BUSINESS_FACTS.primaryPhone}</p>
            <p>{BUSINESS_FACTS.address}</p>
          </div>
        </div>
      </section>

      {/* 4. Cornerstone Indian Homeowner Guides */}
      <section aria-labelledby="guides-heading">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs font-medium text-[#9A5616] dark:text-[#E29A52] mb-2">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>Workshop Authority Library</span>
          </div>
          <h2
            id="guides-heading"
            className="font-serif text-3xl sm:text-4xl font-semibold text-[#1F1C18] dark:text-[#F0ECE4]"
          >
            04. Practical Guides from Our Kasheli Foremen
          </h2>
        </div>

        <div className="divide-y divide-[#E5DDD0] dark:divide-[#2E2A24] border-y border-[#E5DDD0] dark:border-[#2E2A24]">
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
                    <div className="text-xs text-[#6B6257] dark:text-[#ABA396] mb-1.5">
                      {guide.category} · {guide.readTime} · {guide.author}
                    </div>
                    <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1F1C18] dark:text-[#F0ECE4] group-hover:text-[#9A5616] dark:group-hover:text-[#E29A52] transition-colors">
                      {guide.title}
                    </h3>
                    <p className="text-sm text-[#5A534A] dark:text-[#BDB5A8] mt-1.5 max-w-3xl">
                      {guide.summary}
                    </p>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 mt-2 text-[#6B6257] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-[#ECE4D8] dark:border-[#2E2A24]">
                    <div className="lg:col-span-7 space-y-4 text-[15px] leading-relaxed text-[#3E3932] dark:text-[#D1C9BC]">
                      {guide.body.map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>
                    <div className="lg:col-span-5 bg-white dark:bg-[#201D19] border border-[#E5DDD0] dark:border-[#2E2A24] rounded-md p-5 space-y-3 h-fit">
                      <p className="text-xs font-semibold text-[#9A5616] dark:text-[#E29A52]">
                        Key Buyer Takeaways
                      </p>
                      <ul className="space-y-2.5 text-xs text-[#4E4840] dark:text-[#C4BCB0] list-disc pl-4">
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

      {/* 5. Complete Workshop Catalog (Legacy Soft Furnishings & Hardware Included Transparently) */}
      <section aria-labelledby="legacy-catalog-heading">
        <h2
          id="legacy-catalog-heading"
          className="font-serif text-2xl sm:text-3xl font-semibold text-[#1F1C18] dark:text-[#F0ECE4] mb-6"
        >
          Also Supplied Directly from Our Bhiwandi Unit
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {LEGACY_CATALOG_CATEGORIES.map((item) => (
            <div
              key={item.name}
              className="p-6 rounded-md bg-white dark:bg-[#201D19] border border-[#E5DDD0] dark:border-[#2E2A24]"
            >
              <h3 className="font-serif text-xl font-semibold text-[#1F1C18] dark:text-[#F0ECE4] mb-2">
                {item.name}
              </h3>
              <p className="text-sm text-[#5A534A] dark:text-[#BDB5A8] leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
