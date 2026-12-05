import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PageRoute, BUSINESS_FACTS } from '../data/catalog';
import { BrandLogo } from './BrandLogo';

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
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:bg-[#141210] focus:text-[#F4F1EA] focus:rounded-[2px] text-sm font-medium"
      >
        Skip to main content
      </a>

      <header
        className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
          isTransparentHero
            ? 'bg-gradient-to-b from-[#0E0D0B]/72 via-[#0E0D0B]/28 to-transparent text-[#F4F1EA] border-b border-white/10'
            : 'bg-[#F4F1EA]/95 dark:bg-[#0E0D0B]/95 backdrop-blur-md text-[#141210] dark:text-[#F2EFE9] border-b border-[#E4DDD1] dark:border-[#24201B]'
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 h-14 sm:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Bespoke Architectural Timber Emblem & Serif Wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            aria-label="Shreeji's Wood Home"
            className="whitespace-nowrap shrink-0 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D6B47C] rounded-[2px]"
          >
            <BrandLogo
              variant="lockup"
              size="md"
              tone={isTransparentHero ? 'light' : 'auto'}
            />
          </button>

          {/* Zone 2: 5 concise single-line kinetic editorial nav links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-8 text-[13px] font-normal tracking-[0.02em]"
          >
            {NAV_ITEMS.map((item) => {
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`kinetic-link relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isTransparentHero
                      ? active
                        ? 'text-white'
                        : 'text-white/78 hover:text-white'
                      : active
                      ? 'text-[#141210] dark:text-[#F4F1EA]'
                      : 'text-[#5C564E] dark:text-[#ABA396] hover:text-[#141210] dark:hover:text-[#F4F1EA]'
                  }`}
                >
                  <span className="kinetic-link-inner">
                    <span>{item.label}</span>
                    <span
                      aria-hidden="true"
                      className={isTransparentHero ? 'text-[#D6B47C]' : 'text-[#8C6937] dark:text-[#D6B47C]'}
                    >
                      {item.label}
                    </span>
                  </span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-[1px] bg-[#B8925A]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Sculptural Architectural Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenBooking('Free Doorstep Measurement Visit')}
              className={`hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-[11px] font-semibold tracking-[0.1em] uppercase rounded-[2px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isTransparentHero
                  ? 'bg-[#F4F1EA] hover:bg-[#D6B47C] text-[#141210]'
                  : 'bg-[#141210] dark:bg-[#F4F1EA] hover:bg-[#8C6937] dark:hover:bg-[#D6B47C] text-[#F4F1EA] dark:text-[#141210]'
              }`}
            >
              Book Measurement
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className={`lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-[2px] transition-colors cursor-pointer ${
                isTransparentHero
                  ? 'text-white hover:bg-white/10'
                  : 'text-[#141210] dark:text-[#F2EFE9] hover:bg-[#EAE5DC] dark:hover:bg-[#221F1A]'
              }`}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Editorial Navigation Overlay */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="fixed inset-0 z-50 lg:hidden bg-[#F4F1EA] dark:bg-[#0E0D0B] text-[#141210] dark:text-[#F2EFE9] flex flex-col"
        >
          <div className="px-4 h-14 flex items-center justify-between border-b border-[#E4DDD1] dark:border-[#24201B]">
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              aria-label="Shreeji's Wood Home"
              className="whitespace-nowrap text-left"
            >
              <BrandLogo variant="lockup" size="sm" tone="auto" />
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex items-center justify-center w-11 h-11 rounded-[2px] hover:bg-[#EAE5DC] dark:hover:bg-[#221F1A]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav aria-label="Mobile Primary Links" className="flex-1 px-6 py-10 flex flex-col gap-5 overflow-y-auto">
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className={`text-left font-serif text-4xl font-light py-1 ${
                currentPage === 'home' ? 'italic text-[#8C6937] dark:text-[#D6B47C]' : ''
              }`}
            >
              Home
            </button>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`text-left font-serif text-4xl font-light py-1 ${
                  currentPage === item.id ? 'italic text-[#8C6937] dark:text-[#D6B47C]' : ''
                }`}
              >
                {item.label}
              </button>
            ))}

            <div className="pt-8 mt-auto border-t border-[#E4DDD1] dark:border-[#24201B] space-y-4">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenBooking('Free Doorstep Measurement Visit');
                }}
                className="w-full py-4 px-5 rounded-[2px] bg-[#141210] dark:bg-[#F4F1EA] text-[#F4F1EA] dark:text-[#141210] text-xs font-semibold tracking-[0.1em] uppercase"
              >
                Book Free Measurement
              </button>
              <div className="text-xs font-mono text-[#6A635A] dark:text-[#9F978C] space-y-1">
                <p>{BUSINESS_FACTS.workshopZone}</p>
                <a
                  href={`tel:${BUSINESS_FACTS.primaryPhoneRaw}`}
                  className="text-[#141210] dark:text-[#F2EFE9] underline underline-offset-4"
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
