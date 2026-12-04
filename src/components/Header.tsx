import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PageRoute, BUSINESS_FACTS } from '../data/catalog';

interface HeaderProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  onOpenBooking: (context?: string) => void;
}

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'estimator', label: 'Estimator' },
  { id: 'materials', label: 'Materials & Trust' },
  { id: 'tracker', label: 'Track Order' },
  { id: 'locations', label: 'Locations' },
];

export function Header({ currentPage, onNavigate, onOpenBooking }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const isTransparentHero = currentPage === 'home' && !scrolled && !mobileOpen;

  const handleNavClick = (page: PageRoute) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:bg-[#1F1C18] focus:text-[#FAF8F3] focus:rounded-md text-sm font-medium"
      >
        Skip to main content
      </a>

      <header
        className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
          isTransparentHero
            ? 'bg-gradient-to-b from-[#161411]/75 via-[#161411]/35 to-transparent text-[#FAF8F3] border-b border-white/10'
            : 'bg-[#FAF8F3]/95 dark:bg-[#161411]/95 backdrop-blur-md text-[#1F1C18] dark:text-[#F0ECE4] border-b border-[#E5DDD0] dark:border-[#2E2A24]'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="font-serif text-2xl sm:text-[26px] font-semibold tracking-tight whitespace-nowrap shrink-0 cursor-pointer text-left"
          >
            Shreeji&apos;s Wood
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isTransparentHero
                      ? active
                        ? 'text-white'
                        : 'text-white/80 hover:text-white'
                      : active
                      ? 'text-[#1F1C18] dark:text-[#FAF8F3]'
                      : 'text-[#5A534A] dark:text-[#ABA396] hover:text-[#1F1C18] dark:hover:text-[#FAF8F3]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#C8792A]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenBooking('Free Doorstep Measurement Visit')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs sm:text-sm font-medium rounded-md bg-[#C8792A] hover:bg-[#A9621F] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Book Measurement
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className={`lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md transition-colors cursor-pointer ${
                isTransparentHero
                  ? 'text-white hover:bg-white/10'
                  : 'text-[#1F1C18] dark:text-[#F0ECE4] hover:bg-[#EFE8DC] dark:hover:bg-[#26221C]'
              }`}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Navigation Overlay */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="fixed inset-0 z-50 lg:hidden bg-[#FAF8F3] dark:bg-[#161411] text-[#1F1C18] dark:text-[#F0ECE4] flex flex-col"
        >
          <div className="px-4 h-14 flex items-center justify-between border-b border-[#E5DDD0] dark:border-[#2E2A24]">
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className="font-serif text-2xl font-semibold tracking-tight whitespace-nowrap"
            >
              Shreeji&apos;s Wood
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex items-center justify-center w-11 h-11 rounded-md hover:bg-[#EFE8DC] dark:hover:bg-[#26221C]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav aria-label="Mobile Primary Links" className="flex-1 px-6 py-8 flex flex-col gap-5 overflow-y-auto">
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className={`text-left font-serif text-3xl py-1 ${
                currentPage === 'home' ? 'text-[#9A5616] dark:text-[#E29A52]' : ''
              }`}
            >
              Home
            </button>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`text-left font-serif text-3xl py-1 ${
                  currentPage === item.id ? 'text-[#9A5616] dark:text-[#E29A52]' : ''
                }`}
              >
                {item.label}
              </button>
            ))}

            <div className="pt-6 mt-4 border-t border-[#E5DDD0] dark:border-[#2E2A24] space-y-4">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenBooking('Free Doorstep Measurement Visit');
                }}
                className="w-full py-3.5 px-5 rounded-md bg-[#C8792A] hover:bg-[#A9621F] text-white text-sm font-semibold"
              >
                Book Free Measurement
              </button>
              <div className="text-sm text-[#5A534A] dark:text-[#ABA396] space-y-1">
                <p>{BUSINESS_FACTS.workshopZone}</p>
                <a
                  href={`tel:${BUSINESS_FACTS.primaryPhoneRaw}`}
                  className="font-mono text-[#1F1C18] dark:text-[#F0ECE4] underline underline-offset-4"
                >
                  {BUSINESS_FACTS.primaryPhone}
                </a>
              </div>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
