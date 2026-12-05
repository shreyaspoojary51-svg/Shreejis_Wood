import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import { BUSINESS_FACTS, IMAGES } from '../data/catalog';
import { computeBookSpreadState } from '../utils/sensoryEffects';
import { ResilientImage } from './ResilientImage';

interface MonographSpread {
  id: string;
  tabLabel: string;
  folioNumber: string;
  chapterTag: string;
  headline: string;
  narrative: string;
  facts: { label: string; value: string }[];
  image: string;
  imageAlt: string;
  caption: string;
  workshopStamp: string;
}

const MONOGRAPH_SPREADS: MonographSpread[] = [
  {
    id: 'heritage',
    tabLabel: '01. Heritage',
    folioNumber: '01 / 04',
    chapterTag: 'Workshop Monograph · Est. 2000',
    headline: 'Twenty-six years of solid timber on Dargah Road & Kasheli.',
    narrative:
      'Long before Bhiwandi became synonymous with quick roadside showrooms, Shreeji’s Wood earned repeat family referrals through hand-rubbed furniture polishing and honest timber joinery. Every piece still leaves our Kasheli workshop under Ramesh Patel’s direct inspection.',
    facts: [
      { label: 'Public Record', value: `Est. ${BUSINESS_FACTS.justdialEstYear} · Justdial` },
      { label: 'Verified Photos', value: `${BUSINESS_FACTS.justdialPhotoCount}+ Real Installs` },
      { label: 'Trade Standing', value: `${BUSINESS_FACTS.indiamartYears}+ Yrs IndiaMART` },
    ],
    image: IMAGES.workshopJoinery,
    imageAlt: 'Master carpenter checking solid timber beams and joinery chisels at the Kasheli workbench',
    caption: 'Raw seasoned planks planed and verified before cutting.',
    workshopStamp: 'Kasheli Bench · Bhiwandi 421302',
  },
  {
    id: 'timber',
    tabLabel: '02. Timber Spec',
    folioNumber: '02 / 04',
    chapterTag: 'Species Honesty · Zero Disguised MDF',
    headline: 'Burma Teak vs. Sheesham—specified plank by plank in writing.',
    narrative:
      'In Maharashtra’s coastal humidity, particle board swells within two monsoons. We match timber to the room: oily CP & Burma Teak for sofas and dining tables, kiln-seasoned Sheesham for dense bed rails, and transparently disclosed IS:710 BWP marine ply only where wide flat wardrobe spans require it.',
    facts: [
      { label: 'Seasoning Target', value: '< 12% Moisture' },
      { label: 'Teak Density', value: '650 – 720 kg/m³' },
      { label: 'Sheesham Density', value: '780 – 820 kg/m³' },
    ],
    image: IMAGES.teakDining,
    imageAlt: 'Solid Indian teak six-seater dining table with natural cane-back chairs',
    caption: '1.5-inch book-matched teak top planks with hand-woven cane.',
    workshopStamp: 'Raw Plank Inspection Before Polish',
  },
  {
    id: 'warranty',
    tabLabel: '03. 5-Yr Warranty',
    folioNumber: '03 / 04',
    chapterTag: 'Written Accountability · GST Billed',
    headline: 'A printed 5-year structural warranty—not a verbal showroom promise.',
    narrative:
      'Because we cut real mortise-and-tenon joints secured with hardwood dowels rather than staple guns, every solid-wood frame carries a written 5-year structural warranty covering joint looseness, borer infestation, and abnormal warping—plus itemized GST invoicing for homes and offices.',
    facts: [
      { label: 'Frame Coverage', value: '5 Years Written' },
      { label: 'Joinery Standard', value: 'Mortise & Tenon' },
      { label: 'Tax Billing', value: 'Full GST Invoice' },
    ],
    image: IMAGES.sheeshamBed,
    imageAlt: 'Handcrafted solid Sheesham king storage bed with slatted headboard',
    caption: 'Solid Sheesham load rails paired with 125kg hydraulic lift.',
    workshopStamp: 'Signed Warranty Card at Handover',
  },
  {
    id: 'measurement',
    tabLabel: '04. Doorstep Visit',
    folioNumber: '04 / 04',
    chapterTag: 'MMR White-Glove Delivery',
    headline: 'Measured to your skirting, pillars, and apartment service lift.',
    narrative:
      'Whether you live in Kasheli, Ghodbunder Road Thane, Kalyan West, or Mira Road, our carpenter visits free of cost with timber finish swatches—checking wall plumbness, switchboard clearances, and elevator diagonals so installation completes cleanly in one visit.',
    facts: [
      { label: 'Measurement Visit', value: 'Free Across MMR' },
      { label: 'Build Turnaround', value: '18 – 26 Days' },
      { label: 'Direct Desk', value: BUSINESS_FACTS.primaryPhone },
    ],
    image: IMAGES.heroLiving,
    imageAlt: 'Completed handcrafted teak three-seater sofa installed in a sunlit Indian living room',
    caption: 'Installed, leveled, and floor-padded by our own workshop crew.',
    workshopStamp: 'Bhiwandi · Thane · Kalyan · Mumbai',
  },
];

interface BookFlipMonographProps {
  onOpenBooking: (context?: string) => void;
  onStartEstimate: () => void;
}

function LeftPageFolio({ spread }: { spread: MonographSpread }) {
  return (
    <div className="h-full flex flex-col justify-between p-7 xl:p-10 bg-[#F9F6F0] dark:bg-[#161411] text-[#141210] dark:text-[#F4F1EA] relative overflow-hidden">
      {/* Subtle inner spine crease gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#141210]/12 dark:from-black/40 to-transparent"
      />

      <div>
        <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-[#7A7165] dark:text-[#A39A8E] pb-4 border-b border-[#DED8CC] dark:border-white/10">
          <span>{spread.chapterTag}</span>
          <span className="tabular-nums">{spread.folioNumber}</span>
        </div>

        <h3 className="font-serif text-2xl xl:text-[32px] font-light leading-[1.1] tracking-[-0.015em] mt-6 mb-4 text-[#141210] dark:text-[#F4F1EA]">
          {spread.headline}
        </h3>

        <p className="text-sm xl:text-[15px] leading-relaxed text-[#4F4941] dark:text-[#C4BCB0]">
          {spread.narrative}
        </p>
      </div>

      <div className="pt-6 mt-6 border-t border-[#DED8CC] dark:border-white/10">
        <dl className="grid grid-cols-3 gap-3">
          {spread.facts.map((fact) => (
            <div key={fact.label}>
              <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7165] dark:text-[#9E9589]">
                {fact.label}
              </dt>
              <dd className="font-mono text-xs font-medium text-[#141210] dark:text-[#F4F1EA] mt-1 tabular-nums">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

function RightPagePlate({ spread }: { spread: MonographSpread }) {
  return (
    <div className="h-full flex flex-col justify-between p-7 xl:p-10 bg-[#EFEAE0] dark:bg-[#12100E] text-[#141210] dark:text-[#F4F1EA] relative overflow-hidden">
      {/* Subtle inner spine crease gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#141210]/14 dark:from-black/45 to-transparent z-10"
      />

      <div className="relative flex-1 min-h-0 rounded-[2px] overflow-hidden border border-[#DED8CC] dark:border-white/10 bg-[#1B1815]">
        <ResilientImage
          src={spread.image}
          alt={spread.imageAlt}
          className="w-full h-full"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0E0D0B]/75 via-transparent to-transparent"
        />
        <p className="absolute bottom-3.5 left-4 right-4 text-xs text-[#F4F1EA]/95 leading-snug">
          {spread.caption}
        </p>
      </div>

      <div className="pt-4 mt-4 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.16em] text-[#6E655A] dark:text-[#ABA396]">
        <span>{spread.workshopStamp}</span>
        <span>Shreeji&apos;s Wood</span>
      </div>
    </div>
  );
}

export function BookFlipMonograph({
  onOpenBooking,
  onStartEstimate,
}: BookFlipMonographProps) {
  const [activeSpread, setActiveSpread] = useState(0);
  const totalSpreads = MONOGRAPH_SPREADS.length;

  const turnTo = (action: 'next' | 'prev' | number) => {
    setActiveSpread((prev) => computeBookSpreadState(prev, totalSpreads, action));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      turnTo('next');
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      turnTo('prev');
    }
  };

  const currentSpread = MONOGRAPH_SPREADS[activeSpread];

  return (
    <section
      id="craft-monograph"
      aria-labelledby="monograph-heading"
      className="py-24 sm:py-32 bg-[#F4F1EA] dark:bg-[#0E0D0B] border-t border-[#DED8CC] dark:border-white/10"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.26em] text-[#8C6937] dark:text-[#D6B47C] mb-3">
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Interactive Workshop Monograph · Turn Pages</span>
            </p>
            <h2
              id="monograph-heading"
              className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-light tracking-[-0.02em] text-[#141210] dark:text-[#F4F1EA] leading-[1.03]"
            >
              The Shreeji&apos;s Wood{' '}
              <span className="italic text-[#8C6937] dark:text-[#D6B47C]">craft folio.</span>
            </h2>
          </div>

          {/* Direct Chapter Index Tabs (Zero-Pill Editorial Hairline Style) */}
          <div
            className="flex flex-wrap items-center gap-6 border-b border-[#DED8CC] dark:border-white/10 pb-2"
            role="tablist"
            aria-label="Monograph chapters"
          >
            {MONOGRAPH_SPREADS.map((spread, idx) => {
              const selected = idx === activeSpread;
              return (
                <button
                  key={spread.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => turnTo(idx)}
                  className={`font-mono text-[11px] uppercase tracking-[0.14em] pb-2 -mb-[9px] border-b transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'border-[#8C6937] dark:border-[#D6B47C] text-[#141210] dark:text-[#F4F1EA]'
                      : 'border-transparent text-[#6E655A] dark:text-[#9E9589] hover:text-[#141210] dark:hover:text-[#F4F1EA]'
                  }`}
                >
                  {spread.tabLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Desktop 3D Perspective Physical Book Flip Stage */}
        <div
          tabIndex={0}
          onKeyDown={handleKeyDown}
          data-testid="book-flip-stage"
          data-cursor="FLIP"
          data-spread={activeSpread}
          aria-label="Interactive 3D Craft Monograph. Use Left and Right arrow keys or click pages to flip."
          className="hidden lg:block book-stage outline-none focus-visible:ring-2 focus-visible:ring-[#B8925A] rounded-[2px]"
        >
          <div className="relative w-full h-[495px] rounded-[2px] border border-[#DED8CC] dark:border-white/12 shadow-[0_28px_60px_-24px_rgba(20,18,16,0.22)] dark:shadow-[0_28px_60px_-24px_rgba(0,0,0,0.75)] bg-[#EFEAE0] dark:bg-[#12100E]">
            {/* Static Left Base (Spread 0 Left Folio) */}
            <div className="absolute top-0 bottom-0 left-0 w-1/2 overflow-hidden rounded-l-[2px] border-r border-[#DED8CC] dark:border-white/10">
              <LeftPageFolio spread={MONOGRAPH_SPREADS[0]} />
            </div>

            {/* Static Right Base (Final Spread Right Plate) */}
            <div className="absolute top-0 bottom-0 right-0 w-1/2 overflow-hidden rounded-r-[2px]">
              <RightPagePlate spread={MONOGRAPH_SPREADS[totalSpreads - 1]} />
            </div>

            {/* 3 Turnable 3D Leaves (Anchored at Center Spine) */}
            {[0, 1, 2].map((leafIdx) => {
              const isFlipped = leafIdx < activeSpread;
              const zIndex = isFlipped ? 10 + leafIdx : 30 - leafIdx;
              const frontSpread = MONOGRAPH_SPREADS[leafIdx];
              const backSpread = MONOGRAPH_SPREADS[leafIdx + 1];

              return (
                <div
                  key={frontSpread.id}
                  onClick={() => turnTo(isFlipped ? 'prev' : 'next')}
                  style={{
                    zIndex,
                    transform: isFlipped ? 'rotateY(-180deg)' : 'rotateY(0deg)',
                  }}
                  className="book-leaf absolute top-0 bottom-0 left-1/2 w-1/2 cursor-pointer"
                >
                  {/* Front Face (Right Side when unflipped) */}
                  <div className="book-face absolute inset-0 rounded-r-[2px] overflow-hidden border-l border-[#DED8CC]/70 dark:border-white/10">
                    <RightPagePlate spread={frontSpread} />
                  </div>

                  {/* Back Face (Left Side once flipped -180deg) */}
                  <div className="book-face book-face-back absolute inset-0 rounded-l-[2px] overflow-hidden border-r border-[#DED8CC]/70 dark:border-white/10">
                    <LeftPageFolio spread={backSpread} />
                  </div>
                </div>
              );
            })}

            {/* Center Binding Spine Highlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[3px] z-40 bg-gradient-to-b from-[#141210]/20 via-[#B8925A]/35 to-[#141210]/25"
            />
          </div>
        </div>

        {/* Mobile & Tablet Stepped Monograph Card (Zero Horizontal Cramping) */}
        <div className="lg:hidden rounded-[2px] border border-[#DED8CC] dark:border-white/12 overflow-hidden bg-[#F9F6F0] dark:bg-[#161411]">
          <div className="aspect-[16/10] w-full bg-[#1B1815]">
            <ResilientImage
              src={currentSpread.image}
              alt={currentSpread.imageAlt}
              className="w-full h-full"
            />
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.16em] text-[#7A7165] dark:text-[#A39A8E]">
              <span>{currentSpread.chapterTag}</span>
              <span className="tabular-nums">{currentSpread.folioNumber}</span>
            </div>
            <h3 className="font-serif text-2xl font-light leading-snug text-[#141210] dark:text-[#F4F1EA]">
              {currentSpread.headline}
            </h3>
            <p className="text-sm leading-relaxed text-[#4F4941] dark:text-[#C4BCB0]">
              {currentSpread.narrative}
            </p>
            <dl className="grid grid-cols-3 gap-3 pt-4 border-t border-[#DED8CC] dark:border-white/10">
              {currentSpread.facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7165] dark:text-[#9E9589]">
                    {fact.label}
                  </dt>
                  <dd className="font-mono text-xs font-medium text-[#141210] dark:text-[#F4F1EA] mt-0.5 tabular-nums">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Monograph Control Bar & Conversion Actions */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => turnTo('prev')}
              disabled={activeSpread === 0}
              aria-label="Turn to previous monograph page"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[2px] border border-[#DED8CC] dark:border-white/14 text-[11px] font-medium uppercase tracking-[0.14em] text-[#141210] dark:text-[#F4F1EA] hover:border-[#8C6937] dark:hover:border-[#D6B47C] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              onClick={() => turnTo('next')}
              disabled={activeSpread === totalSpreads - 1}
              aria-label="Turn to next monograph page"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[2px] bg-[#141210] dark:bg-[#F4F1EA] hover:bg-[#2A2622] dark:hover:bg-[#D6B47C] text-[#F4F1EA] dark:text-[#141210] text-[11px] font-semibold uppercase tracking-[0.14em] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <span>Flip Page</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <span className="hidden sm:inline font-mono text-[11px] text-[#6E655A] dark:text-[#ABA396] ml-2 tabular-nums">
              Spread {activeSpread + 1} of {totalSpreads} · Click page or press ← / →
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={onStartEstimate}
              className="text-xs font-medium uppercase tracking-[0.16em] text-[#8C6937] dark:text-[#D6B47C] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              Estimate Custom Build →
            </button>
            <button
              type="button"
              onClick={() => onOpenBooking('Workshop Swatch & Raw Timber Visit')}
              className="text-xs font-medium uppercase tracking-[0.16em] text-[#141210] dark:text-[#F4F1EA] hover:text-[#8C6937] dark:hover:text-[#D6B47C] underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              Visit Kasheli Workshop
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
