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
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPrivacySettings = () => {
    window.dispatchEvent(new Event('shreejis:privacy-settings'));
  };

  return (
    <footer className="bg-[#EBE6DC] dark:bg-[#0B0A08] text-[#141210] dark:text-[#EAE4DA] border-t border-[#DCD5C8] dark:border-[#24201B]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 pt-16 pb-12">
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
            aria-label="Back to top"
            className="w-10 h-10 shrink-0 inline-flex items-center justify-center rounded-[2px] border border-[#CFC7BA] dark:border-[#302B24] text-[#5C554C] dark:text-[#ABA396] hover:text-[#141210] dark:hover:text-[#F4F1EA] hover:border-[#8C6937] dark:hover:border-[#D6B47C] transition-colors cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 py-12 border-b border-[#D8D1C4] dark:border-[#24201B]">
          <div>
            <h2 className="font-serif text-2xl font-light mb-4">The workshop desk</h2>
            <p className="text-sm leading-relaxed text-[#5C554C] dark:text-[#ABA396] mb-5">
              Custom solid-wood furniture, fitted interiors, polishing and restoration from
              Bhiwandi, with measurement appointments across Thane and MMR.
            </p>
            <button
              type="button"
              onClick={() => onOpenBooking('Footer Measurement Request')}
              className="inline-flex items-center border-b border-[#8C6937] dark:border-[#D6B47C] pb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#8C6937] dark:text-[#D6B47C] cursor-pointer"
            >
              Book a measurement visit
            </button>
          </div>

          <div>
            <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#736B60] dark:text-[#9F978C] mb-4">
              Explore
            </h2>
            <nav aria-label="Footer navigation" className="flex flex-col items-start gap-3 text-sm">
              <button type="button" onClick={() => onNavigate('portfolio')} className="hover:text-[#8C6937] dark:hover:text-[#D6B47C] cursor-pointer">Project case studies</button>
              <button type="button" onClick={() => onNavigate('estimator')} className="hover:text-[#8C6937] dark:hover:text-[#D6B47C] cursor-pointer">Budget estimator</button>
              <button type="button" onClick={() => onNavigate('materials')} className="hover:text-[#8C6937] dark:hover:text-[#D6B47C] cursor-pointer">Materials and warranty</button>
              <button type="button" onClick={() => onNavigate('locations')} className="hover:text-[#8C6937] dark:hover:text-[#D6B47C] cursor-pointer">Service localities</button>
              <button type="button" onClick={() => onNavigate('tracker')} className="hover:text-[#8C6937] dark:hover:text-[#D6B47C] cursor-pointer">Order and trade desk</button>
            </nav>
          </div>

          <div>
            <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#736B60] dark:text-[#9F978C] mb-4">
              Direct contact
            </h2>
            <div className="space-y-3 text-sm">
              <a
                href={`tel:${BUSINESS_FACTS.primaryPhoneE164}`}
                data-analytics-placement="footer-primary-phone"
                className="block hover:text-[#8C6937] dark:hover:text-[#D6B47C]"
              >
                {BUSINESS_FACTS.primaryPhoneDisplay}
              </a>
              {BUSINESS_FACTS.phoneDisplays.slice(1).map((phone, index) => (
                <a
                  key={phone}
                  href={`tel:${BUSINESS_FACTS.phoneE164[index + 1]}`}
                  data-analytics-placement="footer-secondary-phone"
                  className="block hover:text-[#8C6937] dark:hover:text-[#D6B47C]"
                >
                  {phone}
                </a>
              ))}
              <p className="text-[#5C554C] dark:text-[#ABA396]">Ramesh Kumar · Workshop enquiries</p>
              <p className="text-[#5C554C] dark:text-[#ABA396]">{BUSINESS_FACTS.businessHours}</p>
            </div>
          </div>

          <div>
            <h2 className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#736B60] dark:text-[#9F978C] mb-4">
              Service areas
            </h2>
            <div className="flex flex-wrap gap-2">
              {LOCALITY_PROFILES.map((locality) => (
                <button
                  key={locality.slug}
                  type="button"
                  onClick={() => onNavigate('locations')}
                  className="px-2.5 py-1.5 border border-[#CFC7BA] dark:border-[#302B24] rounded-[2px] font-mono text-[9px] uppercase tracking-[0.08em] text-[#5C554C] dark:text-[#ABA396] hover:border-[#8C6937] dark:hover:border-[#D6B47C] cursor-pointer"
                >
                  {locality.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pt-7">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 font-mono text-[9px] uppercase tracking-[0.12em] text-[#736B60] dark:text-[#8F877C]">
            <span>© {new Date().getFullYear()} Shreeji's Wood</span>
            <span>Quotes subject to final site measurement</span>
            <span>Analytics only with consent</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openPrivacySettings}
              className="inline-flex h-10 items-center gap-2 rounded-[2px] border border-[#CFC7BA] dark:border-[#302B24] px-3 font-mono text-[9px] uppercase tracking-[0.12em] text-[#5C554C] dark:text-[#ABA396] hover:border-[#8C6937] dark:hover:border-[#D6B47C] cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Privacy settings
            </button>
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
              className="w-10 h-10 inline-flex items-center justify-center rounded-[2px] border border-[#CFC7BA] dark:border-[#302B24] text-[#5C554C] dark:text-[#ABA396] hover:border-[#8C6937] dark:hover:border-[#D6B47C] cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div aria-hidden="true" className="mt-12 overflow-hidden text-center font-serif text-[clamp(3.5rem,12vw,10rem)] font-light leading-[0.72] tracking-[-0.05em] text-[#D7CFC2] dark:text-[#1D1915] select-none">
          Shreeji's Wood
        </div>
      </div>
    </footer>
  );
}
