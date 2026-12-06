import React, { useEffect, useState } from 'react';
import { Calculator, CalendarDays, ChevronUp, MessageCircle, PhoneCall, X } from 'lucide-react';
import { BUSINESS_FACTS, PageRoute } from '../data/catalog';
import { buildWhatsAppLink } from '../utils/estimator';

interface FloatingProjectConciergeProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  onOpenBooking: (context?: string) => void;
}

export function FloatingProjectConcierge({
  currentPage,
  onNavigate,
  onOpenBooking,
}: FloatingProjectConciergeProps) {
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 540);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [currentPage]);

  if (!visible) return null;

  const whatsappUrl = buildWhatsAppLink(
    `Namaste Ramesh ji, I am viewing the ${currentPage} page on Shreeji's Wood website and would like help planning a custom furniture project.`
  );

  return (
    <aside
      aria-label="Project concierge"
      className="fixed bottom-[5.75rem] right-4 z-[70] hidden sm:block lg:bottom-6 lg:right-6"
    >
      {open && (
        <div className="mb-3 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-[4px] border border-[#D8CEBE] bg-[#FBF8F2]/96 text-[#171411] shadow-[0_26px_80px_rgba(20,16,11,0.25)] backdrop-blur-xl dark:border-[#373129] dark:bg-[#15120F]/96 dark:text-[#F4F1EA]">
          <div className="flex items-start justify-between gap-4 border-b border-[#E2D9CB] p-5 dark:border-[#302A23]">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8C6937] dark:text-[#D6B47C]">
                Project Concierge
              </p>
              <h2 className="mt-1 font-serif text-2xl font-light">Choose the quickest next step.</h2>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close project concierge"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#D8CEBE] text-[#665F56] transition-colors hover:text-[#171411] dark:border-[#3A342C] dark:text-[#AAA094] dark:hover:text-[#F4F1EA]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-2 p-3">
            <button
              type="button"
              onClick={() => onOpenBooking(`Project consultation requested from ${currentPage} page`)}
              className="flex items-center gap-3 rounded-sm border border-[#E5DDD1] bg-white p-4 text-left transition-colors hover:border-[#B8925A] dark:border-[#332D25] dark:bg-[#1B1713] dark:hover:border-[#B8925A]"
            >
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#EEE2D0] text-[#79572C] dark:bg-[#2C241B] dark:text-[#D6B47C]">
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>
                <strong className="block text-sm font-semibold">Book a free measurement</strong>
                <small className="mt-0.5 block text-xs text-[#6B645C] dark:text-[#AAA094]">Best for custom-fit projects</small>
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('estimator')}
              className="flex items-center gap-3 rounded-sm border border-[#E5DDD1] bg-white p-4 text-left transition-colors hover:border-[#B8925A] dark:border-[#332D25] dark:bg-[#1B1713] dark:hover:border-[#B8925A]"
            >
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#EEE2D0] text-[#79572C] dark:bg-[#2C241B] dark:text-[#D6B47C]">
                <Calculator className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>
                <strong className="block text-sm font-semibold">Check a budget range</strong>
                <small className="mt-0.5 block text-xs text-[#6B645C] dark:text-[#AAA094]">No sign-up required to start</small>
              </span>
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded-sm border border-[#E5DDD1] bg-white p-4 text-left transition-colors hover:border-[#B8925A] dark:border-[#332D25] dark:bg-[#1B1713] dark:hover:border-[#B8925A]"
            >
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#E2EEE3] text-[#28643B] dark:bg-[#17291D] dark:text-[#74B58A]">
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>
                <strong className="block text-sm font-semibold">Ask on WhatsApp</strong>
                <small className="mt-0.5 block text-xs text-[#6B645C] dark:text-[#AAA094]">Share a room photo or reference</small>
              </span>
            </a>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[#E2D9CB] px-5 py-4 text-[11px] text-[#6B645C] dark:border-[#302A23] dark:text-[#AAA094]">
            <span>No payment to enquire</span>
            <a href={`tel:${BUSINESS_FACTS.primaryPhoneRaw}`} className="inline-flex items-center gap-1.5 font-medium text-[#4B4339] hover:text-[#8C6937] dark:text-[#D2CAC0] dark:hover:text-[#D6B47C]">
              <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
              Call workshop
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        className="group ml-auto flex min-h-12 items-center gap-3 rounded-full border border-[#CDBEAA] bg-[#F8F3EA]/96 px-3.5 py-2.5 text-[#1A1713] shadow-[0_16px_45px_rgba(22,18,13,0.2)] backdrop-blur-xl transition-transform hover:-translate-y-0.5 dark:border-[#4A4034] dark:bg-[#17130F]/96 dark:text-[#F4F1EA]"
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-[#17130F] text-[#E2BD82] dark:bg-[#E2BD82] dark:text-[#17130F]">
          {open ? <ChevronUp className="h-4 w-4" aria-hidden="true" /> : <MessageCircle className="h-4 w-4" aria-hidden="true" />}
        </span>
        <span className="pr-1 text-left">
          <strong className="block text-xs font-semibold leading-none">Plan your project</strong>
          <small className="mt-1 block text-[10px] leading-none text-[#746B61] dark:text-[#AEA497]">Estimate · measure · WhatsApp</small>
        </span>
      </button>
    </aside>
  );
}
