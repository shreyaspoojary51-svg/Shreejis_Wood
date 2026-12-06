import React from 'react';
import { ArrowUp, Moon, ShieldCheck, Sun } from 'lucide-react';
import { BUSINESS_FACTS, LOCALITY_PROFILES, PageRoute } from '../data/catalog';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onNavigate: (page: PageRoute) => void;
  onOpenBooking: (context?: string) => void;
}

const EXPLORE_LINKS: Array<{ label: string; page: PageRoute }> = [
  { label: 'Portfolio & Case Studies', page: 'portfolio' },
  { label: '60-Second Budget Estimator', page: 'estimator' },
  { label: 'Wood Guide & Warranty', page: 'materials' },
  { label: 'Client Order Tracker & Trade Desk', page: 'tracker' },
  { label: 'Service Locations', page: 'locations' },
];

const linkClass =
  'w-fit text-left hover:text-[#8C6937] dark:hover:text-[#D6B47C] transition-colors cursor-pointer';

const pillClass =
  'inline-flex items-center gap-2 px-4 py-2.5 rounded-[2px] border border-[#CFC7B9] dark:border-[#302B24] text-[11px] font-mono tracking-[0.1em] uppercase text-[#141210] dark:text-[#F2EFE9] hover:border-[#B8925A] transition-colors cursor-pointer';

export function Footer({ darkMode, onToggleDarkMode, onNavigate, onOpenBooking }: FooterProps) {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const openPrivacySettings = () =>
    window.dispatchEvent(new Event('shreejis:privacy-settings'));
  const secondaryPhoneRaw = `91${BUSINESS_FACTS.secondaryPhone.replace(/\D/g, '').slice(-10)}`;

  return (
    <footer className="bg-[#EBE6DC] dark:bg-[#0B0A08] text-[#141210] dark:text-[#EAE4DA] border-t border-[#DCD5C8] dark:border-[#24201B]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 pt-16 pb-12">
        {/* Top row: editorial anchor + back to top */}
        <div className="flex items-center justify-between gap-4 pb-12 border-b border-[#D8D1C4] dark:border-[#24201B]">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo variant="mark" size="sm" tone="auto" />
            <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#736B60] dark:text-[#9F978C] truncate">
              Kasheli &amp; Dargah Rd, Bhiwandi · Solid Timber Atelier Since {BUSINESS_FACTS.justdialEstYear}
            </p>
          </div>
          <button
            type="button"
            onClick={scrollToTop}
            className="kinetic-link inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] uppercase text-[#141210] dark:text-[#EAE4DA] hover:text-[#8C6937] dark:hover:text-[#D6B47C] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="kinetic-link-inner">
              <span>Back to Top</span>
              <span aria-hidden="true" className="text-[#8C6937] dark:text-[#D6B47C]">Back to Top</span>
            </span>
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Directory grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 py-14 border-b border-[#D8D1C4] dark:border-[#24201B]">
          <div className="lg:col-span-5 space-y-4">
            <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#736B60] dark:text-[#9F978C]">
              Direct Workshop Desk
            </p>
            <p className="font-serif text-2xl sm:text-3xl font-light leading-snug max-w-md">
              Handcrafted solid Sheesham &amp; Teak furniture, bespoke interiors, and heritage
              polishing,{' '}
              <span className="italic text-[#8C6937] dark:text-[#D6B47C]">direct from Kasheli.</span>
            </p>
            <address className="not-italic text-xs text-[#5C564E] dark:text-[#ABA396] space-y-1.5 pt-2 leading-relaxed">
              <p>{BUSINESS_FACTS.address}</p>
              <p className="font-mono text-sm text-[#141210] dark:text-[#F2EFE9] pt-1">
                <a
                  href={`tel:+${BUSINESS_FACTS.primaryPhoneRaw}`}
                  data-analytics-placement="footer"
                  className="hover:text-[#8C6937] dark:hover:text-[#D6B47C]"
                >
                  {BUSINESS_FACTS.primaryPhone}
                </a>
                <span aria-hidden="true" className="opacity-40 mx-2">·</span>
                <a
                  href={`tel:+${secondaryPhoneRaw}`}
                  data-analytics-placement="footer"
                  className="hover:text-[#8C6937] dark:hover:text-[#D6B47C]"
                >
                  {BUSINESS_FACTS.secondaryPhone}
                </a>
              </p>
              <p>
                Contact: {BUSINESS_FACTS.contactPerson} · {BUSINESS_FACTS.hours}
              </p>
            </address>
            <div className="flex flex-wrap gap-3 pt-3">
              <button
                type="button"
                onClick={() => onOpenBooking('Footer · Measurement Visit')}
                className="rounded-[2px] bg-[#141210] px-5 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-[#F4F1EA] transition-colors hover:bg-[#8C6937] dark:bg-[#F4F1EA] dark:text-[#141210] dark:hover:bg-[#D6B47C]"
              >
                Book free measurement
              </button>
              <a
                href={BUSINESS_FACTS.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-analytics-placement="footer"
                className="rounded-[2px] border border-[#CFC6B7] px-5 py-3 text-xs font-semibold uppercase tracking-[0.08em] transition-colors hover:border-[#8C6937] hover:text-[#8C6937] dark:border-white/15 dark:hover:border-[#D6B47C] dark:hover:text-[#D6B47C]"
              >
                WhatsApp workshop
              </a>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-4">
            <h2 className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#736B60] dark:text-[#9F978C]">
              Explore Atelier
            </h2>
            <nav aria-label="Footer navigation">
              <ul className="space-y-2.5 text-sm font-light">
                {EXPLORE_LINKS.map((item) => (
                  <li key={item.page}>
                    <button type="button" onClick={() => onNavigate(item.page)} className={linkClass}>
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <h2 className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#736B60] dark:text-[#9F978C]">
              Direct Service Areas (MMR)
            </h2>
            <div className="flex flex-wrap gap-x-5 gap-y-2.5 text-sm font-light">
              {LOCALITY_PROFILES.map((locality) => (
                <button
                  key={locality.slug}
                  type="button"
                  onClick={() => onNavigate('locations')}
                  className={linkClass}
                >
                  {locality.name}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-5">
              <button
                type="button"
                onClick={onToggleDarkMode}
                aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
                className={pillClass}
              >
                {darkMode ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-[#D6B47C]" aria-hidden="true" />
                    <span>Travertine Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[#8C6937]" aria-hidden="true" />
                    <span>Obsidian Walnut</span>
                  </>
                )}
              </button>
              <button type="button" onClick={openPrivacySettings} className={pillClass}>
                <ShieldCheck className="w-3.5 h-3.5 text-[#8C6937] dark:text-[#D6B47C]" aria-hidden="true" />
                <span>Privacy settings</span>
              </button>
            </div>
          </div>
        </div>

        {/* Colossal signature wordmark */}
        <div className="py-10 sm:py-14 border-b border-[#D8D1C4] dark:border-[#24201B] flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-6">
            <BrandLogo variant="mark" size="lg" tone="auto" className="hidden sm:inline-flex" />
            <p
              aria-hidden="true"
              className="font-serif text-[clamp(3.2rem,9.5vw,8.2rem)] font-light tracking-[-0.03em] leading-[0.88] text-[#141210] dark:text-[#F2EFE9] select-none"
            >
              Shreeji&apos;s <span className="italic font-light text-[#8C6937] dark:text-[#D6B47C]">Wood</span>
            </p>
          </div>
          <p className="hidden sm:block font-mono text-[11px] tracking-[0.16em] uppercase text-[#736B60] dark:text-[#9F978C] pb-2 whitespace-nowrap">
            ⌘K Quick Jump
          </p>
        </div>

        {/* Legal line */}
        <div className="pt-6 pb-14 sm:pb-2 sm:pr-52 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-[#736B60] dark:text-[#8E867B]">
          <p>© {new Date().getFullYear()} {BUSINESS_FACTS.name}, Bhiwandi. All rights reserved.</p>
          <p>
            Privacy-first site · Analytics only with your consent · Final commercial and warranty
            terms are confirmed in the signed workshop quotation.
          </p>
        </div>
      </div>
    </footer>
  );
}
