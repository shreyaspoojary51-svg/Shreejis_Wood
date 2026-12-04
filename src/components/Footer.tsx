import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { BUSINESS_FACTS, LOCALITY_PROFILES, PageRoute } from '../data/catalog';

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
  return (
    <footer className="bg-[#F2EDE4] dark:bg-[#12100E] text-[#1F1C18] dark:text-[#E8E2D9] border-t border-[#E2D9C9] dark:border-[#28241E]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#DDD3C3] dark:border-[#28241E]">
          {/* Brand & Verified NAP */}
          <div className="lg:col-span-5 space-y-3">
            <p className="font-serif text-3xl font-semibold tracking-tight">Shreeji&apos;s Wood</p>
            <p className="text-sm text-[#5A534A] dark:text-[#ABA396] leading-relaxed max-w-sm">
              Bhiwandi&apos;s honest furniture maker—handcrafted solid Sheesham &amp; Teak
              furniture, custom interiors, and heritage wood polishing since 2000.
            </p>
            <address className="not-italic text-xs text-[#5A534A] dark:text-[#ABA396] space-y-1 pt-2 leading-relaxed">
              <p>{BUSINESS_FACTS.address}</p>
              <p className="font-mono text-[#1F1C18] dark:text-[#F0ECE4]">
                <a href={`tel:${BUSINESS_FACTS.primaryPhoneRaw}`} className="hover:underline">
                  {BUSINESS_FACTS.primaryPhone}
                </a>{' '}
                ·{' '}
                <a href="tel:7770005157" className="hover:underline">
                  {BUSINESS_FACTS.secondaryPhone}
                </a>
              </p>
              <p>
                Contact: {BUSINESS_FACTS.contactPerson} · {BUSINESS_FACTS.hours}
              </p>
            </address>
          </div>

          {/* Site Navigation */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-xs font-semibold text-[#6B6257] dark:text-[#ABA396]">
              Explore Workshop
            </h2>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('portfolio')}
                  className="hover:text-[#9A5616] dark:hover:text-[#E29A52] cursor-pointer"
                >
                  Portfolio &amp; Case Studies
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('estimator')}
                  className="hover:text-[#9A5616] dark:hover:text-[#E29A52] cursor-pointer"
                >
                  60-Second Budget Estimator
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('materials')}
                  className="hover:text-[#9A5616] dark:hover:text-[#E29A52] cursor-pointer"
                >
                  Wood Guide &amp; 5-Year Warranty
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('tracker')}
                  className="hover:text-[#9A5616] dark:hover:text-[#E29A52] cursor-pointer"
                >
                  Client Order Tracker &amp; Trade Desk
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenBooking('General Furniture Consultation')}
                  className="hover:text-[#9A5616] dark:hover:text-[#E29A52] cursor-pointer"
                >
                  Book Free Measurement
                </button>
              </li>
            </ul>
          </div>

          {/* Service Areas */}
          <div className="lg:col-span-4 space-y-3">
            <h2 className="text-xs font-semibold text-[#6B6257] dark:text-[#ABA396]">
              Direct Service Areas
            </h2>
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
              {LOCALITY_PROFILES.map((loc) => (
                <button
                  key={loc.slug}
                  type="button"
                  onClick={() => onNavigate('locations')}
                  className="hover:text-[#9A5616] dark:hover:text-[#E29A52] cursor-pointer"
                >
                  {loc.name}
                </button>
              ))}
            </div>

            <div className="pt-4">
              <button
                type="button"
                onClick={onToggleDarkMode}
                aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-[#D4C9B8] dark:border-[#342F28] text-xs font-medium text-[#1F1C18] dark:text-[#F0ECE4] hover:border-[#C8792A] transition-colors cursor-pointer"
              >
                {darkMode ? (
                  <>
                    <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Light Canvas Mode</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Dark Walnut Mode</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 pb-12 sm:pb-2 sm:pr-44 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#6B6257] dark:text-[#8E867B]">
          <p>
            © {new Date().getFullYear()} Shreeji&apos;s Wood, Bhiwandi. All rights reserved.
          </p>
          <p>
            DPDP Act 2023 privacy-first site · No third-party ad trackers · Directory heritage
            verified via public records.
          </p>
        </div>
      </div>
    </footer>
  );
}
