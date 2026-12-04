import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { PageRoute } from '../data/catalog';

export const BUYER_FAQS = [
  {
    q: 'How do I verify that my furniture is genuine solid Sheesham or Burma Teak—not disguised MDF?',
    a: 'We specify exact timber species line-by-line on your written GST quote and invite every buyer to inspect the raw, unsanded frame at our Kasheli workshop—or over a live daylight WhatsApp video call—before a single drop of stain or polish is applied.',
  },
  {
    q: 'Do you offer free doorstep measurement across Thane, Kalyan, and Mira Road?',
    a: 'Yes. Once you check your indicative range in our 60-second Budget Estimator, our senior carpenter visits Bhiwandi, Kasheli, Kalher, Thane, Kalyan, and Mira Road with hand-finished timber swatches to measure walls, switchboards, and service-lift diagonals at zero cost.',
  },
  {
    q: 'What does Shreeji’s Wood’s written 5-year structural warranty cover?',
    a: 'Every solid-wood frame built with our mortise-and-tenon joinery carries a signed 5-year structural warranty covering joint loosening, abnormal plank warping beyond seasonal movement, and borer/termite resistance—plus 1-year hardware & hydraulic coverage.',
  },
  {
    q: 'Can you restore and re-polish our existing 15-year-old teak dining table or sofa?',
    a: 'Yes—furniture polishing has been our founding specialty since 2000. We gently strip sun-faded lacquer, re-glue loose tenons, and apply 5 hand-rubbed coats of satin oil, melamine, or heat-resistant PU in 3 to 5 days.',
  },
  {
    q: 'How long does custom furniture manufacturing take and how are payments structured?',
    a: 'Custom solid-wood pieces typically complete in 18 to 26 days. Payments follow transparent milestones: ₹0 for doorstep measurement, 40% upon timber procurement, 40% only after you inspect and approve the raw sanded frame, and the final 20% at home installation.',
  },
];

interface BuyerFaqBandProps {
  onNavigate: (page: PageRoute) => void;
  onOpenBooking: (context?: string) => void;
}

export function BuyerFaqBand({ onNavigate, onOpenBooking }: BuyerFaqBandProps) {
  const [openIdx, setOpenIdx] = useState<number>(0);

  return (
    <section
      id="workshop-faq"
      aria-labelledby="faq-heading"
      className="py-20 sm:py-24 bg-[#FAF8F3] dark:bg-[#161411] border-t border-[#E5DDD0] dark:border-[#2E2A24]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-medium text-[#9A5616] dark:text-[#E29A52]">
              Straight Answers Before You Call
            </p>
            <h2
              id="faq-heading"
              className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#1F1C18] dark:text-[#F0ECE4] leading-[1.08]"
            >
              Questions every smart Bhiwandi &amp; Thane buyer asks first.
            </h2>
            <p className="text-sm text-[#5A534A] dark:text-[#BDB5A8] leading-relaxed">
              No hidden terms, no verbal-only promises. Read our full timber guides or book a quick
              doorstep visit with Ramesh Patel&apos;s team.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onOpenBooking('Pre-Order Question & Swatch Visit')}
                className="px-5 py-2.5 rounded-md bg-[#1F1C18] dark:bg-[#C8792A] hover:bg-[#36312A] dark:hover:bg-[#A9621F] text-[#FAF8F3] text-xs font-semibold transition-colors cursor-pointer"
              >
                Ask Ramesh Patel Directly
              </button>
              <button
                type="button"
                onClick={() => onNavigate('materials')}
                className="text-xs font-medium text-[#9A5616] dark:text-[#E8B178] hover:underline underline-offset-4 cursor-pointer"
              >
                Full Materials &amp; Warranty Charter →
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-[#E5DDD0] dark:divide-[#2E2A24] border-y border-[#E5DDD0] dark:border-[#2E2A24]">
            {BUYER_FAQS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.q} className="py-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                    className="w-full text-left flex items-start justify-between gap-4 cursor-pointer group"
                  >
                    <span className="font-serif text-xl sm:text-2xl font-semibold text-[#1F1C18] dark:text-[#F0ECE4] group-hover:text-[#9A5616] dark:group-hover:text-[#E8B178] transition-colors leading-snug">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 mt-1.5 text-[#7A7267] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#C8792A]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-sm text-[#4E4840] dark:text-[#C4BCB0] leading-relaxed pr-8">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
