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

const secondaryPhoneHref = `tel:+${BUSINESS_FACTS.secondaryPhone.replace(/[^0-9]/g, '')}`;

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
        {/* Top Row: Quiet Editorial Anchor + Back to Top */}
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

        {/* Middle Architectural Directory Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 py-14 border-b border-[#D8D1C4] dark:border-[#24201B]">
          {/* Verified NAP & Direct Desk */}
          <div className="lg:col-span-5 space-y-4">
            <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#736B60] dark:text-[#9F978C]">
              Direct Workshop Desk
            </p>
            <p className="font-serif text-2xl sm:text-3xl font-light leading-snug max-w-md">
              Handcrafted solid Sheesham &amp; Teak furniture, bespoke interiors, and heritage
              polishing —{' '}
              <span className="italic text-[#8C6937] dark:text-[#D6B47C]">direct from Kasheli.</span>
            </p>
            <address className="not-italic text-xs text-[#5C564E] dark:text-[#ABA396] space-y-1.5 pt-2 leading-relaxed">
              <p>{BUSINESS_FACTS.address}</p>
              <p className="font-mono text-sm text-[#141210] dark:text-[#F2EFE9] pt-1">
                <a
                  href={`tel:+${BUSINESS_FACTS.primaryPhoneRaw}`}
                  data-analytics-placement="footer-primary-phone"
                  className="hover:text-[#8C6937] dark:hover:text-[#D6B47C]"
                >
                  {BUSINESS_FACTS.primaryPhone}
                </a>{' '}
                <span className="opacity-40 mx-1">·</span>{' '}
                <a
                  href={secondaryPhoneHref}
                  data-analytics-placement="footer-secondary-phone"
                  className="hover:text-[#8C6937] dark:hover:text-[#D6B47C]"
                >
                  {BUSINESS_FACTS.secondaryPhone}
                </a>
              </p>
              <p>
                Contact: {BUSINESS_FACTS.contactPerson} · {BUSINESS_FACTS.hours}
              </p>
            </address>
          </div>

          {/* Site Navigation */}
          <div className="lg:col-span-3 space-y-4">
            <h2 className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#736B60] dark:text-[#9F978C]">
              Explore Atelier
            </h2>
            <ul className="space-y-2.5 text-sm font-light">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('portfolio')}
                  className="hover:text-[#8C6937] dark:hover:text-[#D6B47C] transition-colors cursor-pointer"
                >
                  Portfolio &amp; Case Studies
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('estimator')}
                  className="hover:text-[#8C6937] dark:hover:text-[#D6B47C] transition-colors cursor-pointer"
                >
                  60-Second Budget Estimator
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('materials')}
                  className="hover:text-[#8C6937] dark:hover:text-[#D6B47C] transition-colors cursor-pointer"
                >
                  Wood Guide &amp; 5-Year Warranty
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('tracker')}
                  className="hover:text-[#8C6937] dark:hover:text-[#D6B47C] transition-colors cursor-pointer"
                >
                  Client Order Tracker &amp; Trade Desk
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenBooking('General Furniture Consultation')}
                  className="hover:text-[#8C6937] dark:hover:text-[#D6B47C] transition-colors cursor-pointer"
                >
                  Book Free Measurement
                </button>
              </li>
            </ul>
          </div>

          {/* Service Areas & Theme */}
          <div className="lg:col-span-4 space-y-4">
            <h2 className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#736B60] dark:text-[#9F978C]">
              Direct Service Areas (MMR)
            </h2>
            <div className="flex flex-wrap gap-x-5 gap-y-2.5 text-sm font-light">
              {LOCALITY_PROFILES.map((loc) => (
                <button
                  key={loc.slug}
                  type="button"
                  onClick={() => onNavigate('locations')}
                  className="hover:text-[#8C6937] dark:hover:text-[#D6B47C] transition-colors cursor-pointer"
                >
                  {loc.name}
                </button>
              ))}
            </div>

            <div className="pt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onToggleDarkMode}
                aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[2px] border border-[#CFC7B9] dark:border-[#302B24] text-[11px] font-mono tracking-[0.1em] uppercase text-[#141210] dark:text-[#F2EFE9] hover:border-[#B8925A] transition-colors cursor-pointer"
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
              <button
                type="button"
                onClick={openPrivacySettings}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[2px] border border-[#CFC7B9] dark:border-[#302B24] text-[11px] font-mono tracking-[0.1em] uppercase text-[#141210] dark:text-[#F2EFE9] hover:border-[#B8925A] transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#8C6937] dark:text-[#D6B47C]" aria-hidden="true" />
                <span>Privacy Settings</span>
              </button>
            </div>
          </div>
        </div>

        {/* Colossal Architectural Signature Wordmark + Emblem */}
        <div className="py-10 sm:py-14 border-b border-[#D8D1C4] dark:border-[#24201B] flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-6">
            <BrandLogo variant="mark" size="lg" tone="auto" className="hidden sm:inline-flex" />
            <p className="font-serif text-[clamp(3.2rem,9.5vw,8.2rem)] font-light tracking-[-0.03em] leading-[0.88] text-[#141210] dark:text-[#F2EFE9] select-none">
              Shreeji&apos;s <span className="italic font-light text-[#8C6937] dark:text-[#D6B47C]">Wood</span>
            </p>
          </div>
          <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#736B60] dark:text-[#9F978C] pb-2 whitespace-nowrap">
            ⌘K Quick Jump
          </p>
        </div>

        {/* Bottom Quiet Legal Line */}
        <div className="pt-6 pb-14 sm:pb-2 sm:pr-52 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-[#736B60] dark:text-[#8E867B]">
          <p>
            © {new Date().getFullYear()} Shreeji&apos;s Wood, Bhiwandi. All rights reserved.
          </p>
          <p>
            DPDP Act 2023 privacy-first site · No third-party ad trackers · Quotes subject to
            final site measurement.
          </p>
        </div>
      </div>
    </footer>
  );
}
