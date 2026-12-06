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

export function Footer({
  darkMode,
  onToggleDarkMode,
  onNavigate,
  onOpenBooking,
}: FooterProps) {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const openPrivacySettings = () => window.dispatchEvent(new Event('shreejis:privacy-settings'));

  const navigation: Array<{ label: string; page: PageRoute }> = [
    { label: 'Home', page: 'home' },
    { label: 'Documented Projects', page: 'portfolio' },
    { label: 'Budget Estimator', page: 'estimator' },
    { label: 'Materials & Craft', page: 'materials' },
    { label: 'Order Tracker / Trade', page: 'tracker' },
    { label: 'Locations', page: 'locations' },
  ];

  return (
    <footer className="border-t border-[#DCD5C8] bg-[#EBE6DC] text-[#141210] dark:border-[#24201B] dark:bg-[#0B0A08] dark:text-[#EAE4DA]">
      <div className="mx-auto max-w-[1320px] px-4 pb-12 pt-16 sm:px-6 lg:px-10">
        <div className="flex items-center justify-between gap-4 border-b border-[#D8D1C4] pb-12 dark:border-[#24201B]">
          <div className="flex min-w-0 items-center gap-3">
            <BrandLogo variant="mark" size="sm" tone="auto" />
            <p className="truncate font-mono text-[11px] uppercase tracking-[0.2em] text-[#736B60] dark:text-[#9F978C]">
              Kasheli &amp; Dargah Rd, Bhiwandi · Solid Timber Atelier Since {BUSINESS_FACTS.justdialEstYear}
            </p>
          </div>
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#CFC6B7] transition-colors hover:border-[#8C6937] hover:text-[#8C6937] dark:border-white/15 dark:hover:border-[#D6B47C] dark:hover:text-[#D6B47C]"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-4">
            <BrandLogo variant="full" size="md" tone="auto" />
            <p className="mt-5 max-w-md text-sm leading-relaxed text-[#5C554C] dark:text-[#ABA396]">
              Custom solid-wood furniture, fitted interiors and careful restoration, measured at your
              home and fabricated in Bhiwandi with materials named in writing.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenBooking('Footer · Measurement Visit')}
                className="rounded-[2px] bg-[#141210] px-5 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-[#F4F1EA] transition-colors hover:bg-[#8C6937] dark:bg-[#F4F1EA] dark:text-[#141210] dark:hover:bg-[#D6B47C]"
              >
                Book measurement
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

          <div className="lg:col-span-3 lg:col-start-6">
            <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.18em] text-[#8C6937] dark:text-[#D6B47C]">
              Explore
            </p>
            <nav aria-label="Footer navigation" className="grid gap-2">
              {navigation.map((item) => (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => onNavigate(item.page)}
                  className="w-fit text-left text-sm text-[#4F4941] transition-colors hover:text-[#8C6937] dark:text-[#BDB5A8] dark:hover:text-[#D6B47C]"
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="lg:col-span-4">
            <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.18em] text-[#8C6937] dark:text-[#D6B47C]">
              Workshop &amp; service area
            </p>
            <address className="not-italic text-sm leading-relaxed text-[#5C554C] dark:text-[#ABA396]">
              {BUSINESS_FACTS.address}
            </address>
            <p className="mt-3 font-mono text-xs text-[#4F4941] dark:text-[#BDB5A8]">
              {BUSINESS_FACTS.hours}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {LOCALITY_PROFILES.slice(0, 6).map((locality) => (
                <span
                  key={locality.id}
                  className="border border-[#D3CBBD] px-2.5 py-1.5 font-mono text-[10px] text-[#6A635A] dark:border-white/10 dark:text-[#9F978C]"
                >
                  {locality.name}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-[#D8D1C4] pt-7 dark:border-[#24201B] sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-[#736B60] dark:text-[#8E867B]">
            © {new Date().getFullYear()} {BUSINESS_FACTS.name}. Commercial details and warranty terms
            are confirmed in the final signed workshop quotation.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openPrivacySettings}
              className="inline-flex items-center gap-2 rounded-full border border-[#CFC6B7] px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[#5C554C] transition-colors hover:border-[#8C6937] hover:text-[#8C6937] dark:border-white/15 dark:text-[#ABA396] dark:hover:border-[#D6B47C] dark:hover:text-[#D6B47C]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Privacy settings
            </button>
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Use light appearance' : 'Use dark appearance'}
              className="inline-flex items-center gap-2 rounded-full border border-[#CFC6B7] px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[#5C554C] transition-colors hover:border-[#8C6937] hover:text-[#8C6937] dark:border-white/15 dark:text-[#ABA396] dark:hover:border-[#D6B47C] dark:hover:text-[#D6B47C]"
            >
              {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              {darkMode ? 'Light mode' : 'Dark mode'}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
