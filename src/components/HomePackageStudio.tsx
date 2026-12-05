import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, MessageCircle, Printer, ShieldCheck, X } from 'lucide-react';
import { buildWhatsAppLink, formatINR } from '../utils/estimator';
import {
  computeHomePackageQuote,
  HOME_PACKAGE_SPECS,
  HomePackageId,
  HomePackageTimber,
} from '../utils/sensoryEffects';

interface HomePackageStudioProps {
  onOpenBooking: (context?: string) => void;
  embedded?: boolean;
}

const PLAN_IDS: HomePackageId[] = ['1bhk', '2bhk', '3bhk', 'office'];

export function HomePackageStudio({ onOpenBooking, embedded = false }: HomePackageStudioProps) {
  const [planId, setPlanId] = useState<HomePackageId>('2bhk');
  const [timber, setTimber] = useState<HomePackageTimber>('sheesham');

  const quote = useMemo(() => computeHomePackageQuote(planId, timber), [planId, timber]);

  const whatsappUrl = buildWhatsAppLink(
    `Namaste Ramesh ji, I'm interested in the ${quote.packageSpec.label} (${quote.timberLabel}) package on Shreeji's Wood website:\n` +
      quote.lineItems
        .map((item) => `• ${item.room}: ${item.piece} (${formatINR(item.minPrice)}–${formatINR(item.maxPrice)})`)
        .join('\n') +
      `\nShown Workshop Total: ${formatINR(quote.minTotal)} – ${formatINR(quote.maxTotal)}.\nCan we book a free doorstep measurement visit?`
  );

  const timberToggle = (
    <div
      role="radiogroup"
      aria-label="Package Timber Grade"
      className="inline-flex items-center rounded-[2px] border border-[#DFD6C7] dark:border-white/12 bg-[#FCFBF8] dark:bg-[#151310] p-1 self-start lg:self-end shrink-0"
    >
      {(
        [
          { id: 'sheesham', label: 'Seasoned Sheesham' },
          { id: 'burma-teak', label: 'Burma / CP Teak' },
        ] as const
      ).map((opt) => {
        const selected = timber === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={selected}
            data-testid={`package-timber-${opt.id}`}
            onClick={() => setTimber(opt.id)}
            className={`px-3.5 py-2 rounded-[2px] font-mono text-[11px] uppercase tracking-[0.1em] transition-colors cursor-pointer whitespace-nowrap ${
              selected
                ? 'bg-[#141210] dark:bg-[#F4F1EA] text-[#F4F1EA] dark:text-[#141210] font-medium'
                : 'text-[#5A534A] dark:text-[#ABA396] hover:text-[#141210] dark:hover:text-[#F4F1EA]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );

  const planTabs = (
    <div
      role="tablist"
      aria-label="Home Furnishing Packages"
      className="flex flex-wrap items-center gap-6 border-b border-[#DFD8CB] dark:border-white/10"
    >
      {PLAN_IDS.map((id) => {
        const spec = HOME_PACKAGE_SPECS[id];
        const active = planId === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            data-testid={`package-tab-${id}`}
            onClick={() => setPlanId(id)}
            className={`pb-3.5 -mb-px border-b-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
              active
                ? 'border-[#8C6937] dark:border-[#D6B47C] text-[#141210] dark:text-[#F4F1EA]'
                : 'border-transparent text-[#6B6257] dark:text-[#9E9589] hover:text-[#141210] dark:hover:text-[#F4F1EA]'
            }`}
          >
            {spec.label}
          </button>
        );
      })}
    </div>
  );

  const content = (
    <>
      {!embedded ? (
        <>
          {/* Header Row + Timber Switcher */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#8C6937] dark:text-[#D2AF76] mb-3">
                Factory-Direct Full-Home &amp; Trade Packages · Zero Middlemen
              </p>
              <h2
                id="home-packages-heading"
                className="font-serif text-4xl sm:text-5xl font-light tracking-[-0.02em] text-[#141210] dark:text-[#F2EFE9] leading-[1.06]"
              >
                Furnish an entire home —{' '}
                <span className="italic font-light text-[#8C6937] dark:text-[#D6B47C]">
                  direct from Kasheli.
                </span>
              </h2>
            </div>
            {timberToggle}
          </div>

          <div className="mb-10">{planTabs}</div>
        </>
      ) : (
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
          {planTabs}
          {timberToggle}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT 7 COLS: ITEMIZED WORKSHOP SCHEDULE */}
        <div className="lg:col-span-7 bg-[#FCFBF8] dark:bg-[#151310] border border-[#E4DDD1] dark:border-[#26221C] rounded-[2px] p-6 sm:p-9">
            <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 mb-6 border-b border-[#E4DDD1] dark:border-[#26221C]">
              <div>
                <h3 className="font-serif text-2xl sm:text-3xl font-light text-[#141210] dark:text-[#F2EFE9]">
                  {quote.packageSpec.label} ·{' '}
                  <span className="italic text-[#8C6937] dark:text-[#D6B47C]">
                    {quote.timberLabel}
                  </span>
                </h3>
                <p className="text-sm font-light text-[#5C564E] dark:text-[#BDB5A8] mt-1">
                  {quote.packageSpec.tagline}
                </p>
              </div>
              <span className="font-mono text-xs text-[#8C6937] dark:text-[#D6B47C] tabular-nums shrink-0">
                Build: {quote.packageSpec.timelineDays}
              </span>
            </div>

            <div className="divide-y divide-[#ECE4D8] dark:divide-[#2C2721]">
              {quote.lineItems.map((item) => (
                <div
                  key={`${item.room}-${item.piece}`}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-[11px] font-mono text-[#9A5616] dark:text-[#E8B178]">
                      {item.room}
                    </p>
                    <p className="font-medium text-[15px] text-[#1F1C18] dark:text-[#F0ECE4] mt-0.5">
                      {item.piece}
                    </p>
                    <p className="text-xs text-[#6B6257] dark:text-[#ABA396] mt-0.5">{item.spec}</p>
                  </div>
                  <p className="font-mono text-sm font-medium text-[#1F1C18] dark:text-[#F0ECE4] tabular-nums shrink-0">
                    {formatINR(item.minPrice)} – {formatINR(item.maxPrice)}
                  </p>
                </div>
              ))}
            </div>

            {/* Package Total & Savings Banner */}
            <div className="mt-6 pt-6 border-t border-[#E5DDD0] dark:border-[#2E2A24] flex flex-col sm:flex-row sm:items-end justify-between gap-5">
              <div>
                <p className="text-xs font-medium text-[#6B6257] dark:text-[#ABA396]">
                  Kasheli Factory-Direct Package Range
                </p>
                <p
                  data-testid="package-total-range"
                  className="font-mono text-2xl sm:text-3xl font-semibold text-[#1F1C18] dark:text-[#FAF8F3] tabular-nums mt-1"
                >
                  {formatINR(quote.minTotal)} – {formatINR(quote.maxTotal)}
                </p>
                <p className="text-xs text-[#4D6B42] dark:text-[#8EB57E] font-medium mt-1 tabular-nums">
                  Est. ~{formatINR(quote.estimatedSavings)} saved vs. Mumbai retail showrooms (~
                  {formatINR(quote.showroomEquivalentMid)})
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 print:hidden">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-[2px] bg-[#141210] dark:bg-[#F4F1EA] hover:bg-[#8C6937] dark:hover:bg-[#D6B47C] text-[#F4F1EA] dark:text-[#141210] text-[11px] font-semibold tracking-[0.08em] uppercase transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#5CC281] dark:text-[#1F7A44]" aria-hidden="true" />
                  <span>WhatsApp Package</span>
                </a>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-[2px] border border-[#D8D1C4] dark:border-[#302B24] text-[11px] font-mono tracking-[0.06em] uppercase text-[#141210] dark:text-[#F2EFE9] hover:border-[#B8925A] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Print Spec</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT 5 COLS: HONEST SIDE-BY-SIDE MARKET COMPARISON LEDGER */}
          <div className="lg:col-span-5 rounded-[2px] bg-[#141210] text-[#F4F1EA] border border-white/12 p-6 sm:p-9 space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] uppercase text-[#D6B47C] mb-2.5">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Why Serious MMR Buyers Choose Kasheli Direct</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl font-light leading-snug">
                Honest Side-by-Side <span className="italic text-[#D6B47C]">Value Ledger</span>
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/15 text-[#BDB4A7]">
                    <th className="py-2.5 pr-3 font-medium">Standard</th>
                    <th className="py-2.5 px-2 font-medium">Online MDF</th>
                    <th className="py-2.5 px-2 font-medium">Mall Showroom</th>
                    <th className="py-2.5 pl-2 font-semibold text-[#E8B178]">Shreeji&apos;s</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-[#EAE4DA]">
                  <tr>
                    <td className="py-3 pr-3 text-[#CFC7BA]">Core Material</td>
                    <td className="py-3 px-2 text-[#9E9589]">Particle Bd</td>
                    <td className="py-3 px-2 text-[#CFC7BA]">Mixed Timber</td>
                    <td className="py-3 pl-2 font-medium text-[#FAF8F3]">Disclosed Solid</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-3 text-[#CFC7BA]">Raw Inspection</td>
                    <td className="py-3 px-2">
                      <X className="w-3.5 h-3.5 text-[#D9776C]" aria-label="No" />
                    </td>
                    <td className="py-3 px-2">
                      <X className="w-3.5 h-3.5 text-[#D9776C]" aria-label="No" />
                    </td>
                    <td className="py-3 pl-2">
                      <Check className="w-4 h-4 text-[#8EB57E]" aria-label="Yes" />
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-3 text-[#CFC7BA]">Custom Size</td>
                    <td className="py-3 px-2 text-[#9E9589]">Fixed SKU</td>
                    <td className="py-3 px-2 text-[#CFC7BA]">+25% Fee</td>
                    <td className="py-3 pl-2 font-medium text-[#8EB57E]">Made to Wall</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-3 text-[#CFC7BA]">Written Warranty</td>
                    <td className="py-3 px-2 text-[#9E9589]">1 Yr</td>
                    <td className="py-3 px-2 text-[#CFC7BA]">1–3 Yrs</td>
                    <td className="py-3 pl-2 font-medium text-[#E8B178]">5 Yrs Written</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-3 text-[#CFC7BA]">Retail Markup</td>
                    <td className="py-3 px-2 text-[#9E9589]">Low Life</td>
                    <td className="py-3 px-2 text-[#D9776C]">+35–45%</td>
                    <td className="py-3 pl-2 font-medium text-[#8EB57E]">0% Direct</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="pt-4 border-t border-white/12 space-y-3">
              <p className="text-xs text-[#CFC7BA] leading-relaxed">
                Want exact wall-to-wall dimensions before finalizing your {quote.packageSpec.label}{' '}
                budget? Our senior carpenter brings timber finish swatches to your flat at zero cost.
              </p>
              <button
                type="button"
                onClick={() =>
                  onOpenBooking(
                    `${quote.packageSpec.label} (${quote.timberLabel}) Free Home Measurement`
                  )
                }
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-[2px] bg-[#F4F1EA] hover:bg-[#D6B47C] text-[#141210] text-xs font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer"
              >
                <span>Book Free {quote.packageSpec.label} Measurement</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </>
  );

  if (embedded) return content;

  return (
    <section
      id="full-home-packages"
      aria-labelledby="home-packages-heading"
      className="py-24 sm:py-32 bg-[#F4F1EA] dark:bg-[#0E0D0B] border-t border-[#E4DDD1] dark:border-[#24201B]"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">{content}</div>
    </section>
  );
}
