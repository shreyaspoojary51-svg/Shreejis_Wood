import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MessageCircle,
  PhoneCall,
  Ruler,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { BUSINESS_FACTS, PageRoute } from '../data/catalog';
import { buildWhatsAppLink } from '../utils/estimator';

interface ConsultationConciergeProps {
  onNavigate: (page: PageRoute) => void;
  onOpenBooking: (context?: string) => void;
}

const CONSULTATION_STEPS = [
  {
    icon: Ruler,
    label: 'Measure',
    title: 'A carpenter measures the real room.',
    copy: 'Walls, skirting, switchboards, lift access and walking clearance are documented before design is frozen.',
  },
  {
    icon: Sparkles,
    label: 'Specify',
    title: 'Timber, finish and joinery are named.',
    copy: 'Your written estimate records material grade, visible timber, internal construction, hardware and finish system.',
  },
  {
    icon: ShieldCheck,
    label: 'Build',
    title: 'You can inspect before polish.',
    copy: 'Review the raw frame at the workshop or by daylight video call, then receive progress updates through delivery.',
  },
];

const BUYER_PROMISES = [
  'No payment required to request a measurement visit',
  'Indicative price range before the workshop visit',
  'Written 5-year structural warranty on eligible solid-wood frames',
  'Direct WhatsApp access to the workshop team',
];

export function ConsultationConcierge({
  onNavigate,
  onOpenBooking,
}: ConsultationConciergeProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [brief, setBrief] = useState('A custom sofa or living-room set');
  const [locality, setLocality] = useState('Thane West');
  const [timeline, setTimeline] = useState('Within 4–8 weeks');

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          section.dataset.revealed = 'true';
          observer.disconnect();
        }
      },
      { threshold: 0.18 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const whatsappUrl = useMemo(
    () =>
      buildWhatsAppLink(
        `Namaste Ramesh ji, I am planning ${brief.toLowerCase()} for ${locality}. My preferred timeline is ${timeline.toLowerCase()}. Please share an indicative range and help me book a free measurement visit.`
      ),
    [brief, locality, timeline]
  );

  const nextStep = (direction: number) => {
    setActiveStep((current) =>
      (current + direction + CONSULTATION_STEPS.length) % CONSULTATION_STEPS.length
    );
  };

  return (
    <section
      ref={sectionRef}
      id="consultation-concierge"
      aria-labelledby="consultation-concierge-title"
      className="consultation-concierge reveal-section relative overflow-hidden border-y border-[#2F2921] bg-[#100E0B] text-[#F6F1E8]"
    >
      <div aria-hidden="true" className="consultation-concierge__glow" />
      <div aria-hidden="true" className="consultation-concierge__rings" />

      <div className="relative mx-auto grid max-w-[1320px] gap-10 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16 lg:px-10">
        <div className="max-w-xl">
          <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-[#D6B47C]">
            Private Workshop Consultation · Thane &amp; MMR
          </p>
          <h2
            id="consultation-concierge-title"
            className="max-w-[12ch] font-serif text-4xl font-light leading-[0.98] tracking-[-0.035em] sm:text-6xl lg:text-[4.75rem]"
          >
            Bring the room. We will shape the furniture around it.
          </h2>
          <p className="mt-6 max-w-lg text-[15px] font-light leading-7 text-[#C7BDB0] sm:text-base">
            A useful consultation should remove uncertainty, not create pressure. Start with your room,
            budget and timeline. We will help you choose the right timber and construction route before
            asking for a commitment.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-white/10 bg-white/10">
            <div className="bg-[#15120F] p-5">
              <strong className="block font-serif text-3xl font-light text-[#E2BD82]">Since 2000</strong>
              <span className="mt-1 block text-xs leading-5 text-[#AFA598]">Workshop-led furniture making</span>
            </div>
            <div className="bg-[#15120F] p-5">
              <strong className="block font-serif text-3xl font-light text-[#E2BD82]">5-year</strong>
              <span className="mt-1 block text-xs leading-5 text-[#AFA598]">Written structural cover on eligible frames</span>
            </div>
          </div>

          <ul className="mt-8 space-y-3" aria-label="Buyer assurances">
            {BUYER_PROMISES.map((promise) => (
              <li key={promise} className="flex items-start gap-3 text-sm leading-6 text-[#D7CFC4]">
                <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-[#D6B47C]/45 bg-[#D6B47C]/10 text-[#E2BD82]">
                  <Check className="h-3 w-3" aria-hidden="true" />
                </span>
                <span>{promise}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="consultation-concierge__panel self-start rounded-[3px] border border-white/10 bg-[#191612]/92 shadow-[0_28px_90px_rgba(0,0,0,0.36)] backdrop-blur-xl">
          <div className="border-b border-white/10 p-5 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#CBA76F]">Project Planning Desk</p>
                <h3 className="mt-2 font-serif text-2xl font-light sm:text-3xl">Build a useful first brief.</h3>
              </div>
              <span className="hidden rounded-full border border-[#5C4B35] bg-[#201B16] px-3 py-1.5 font-mono text-[10px] text-[#C8BAA8] sm:inline-flex">
                60 seconds
              </span>
            </div>
          </div>

          <div className="grid gap-5 p-5 sm:p-7">
            <label className="grid gap-2 text-xs font-medium text-[#D7CFC4]">
              What are you planning?
              <select
                value={brief}
                onChange={(event) => setBrief(event.target.value)}
                className="concierge-field min-h-12 rounded-sm border border-white/12 bg-[#100E0B] px-4 text-sm text-[#F6F1E8] outline-none transition-colors focus:border-[#D6B47C]"
              >
                <option>A custom sofa or living-room set</option>
                <option>A solid-wood bed and bedroom storage</option>
                <option>A dining table and chairs</option>
                <option>A TV wall, wardrobe or fitted interior</option>
                <option>Furniture polishing or restoration</option>
                <option>A complete home or trade project</option>
              </select>
            </label>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="grid gap-2 text-xs font-medium text-[#D7CFC4]">
                Locality
                <select
                  value={locality}
                  onChange={(event) => setLocality(event.target.value)}
                  className="concierge-field min-h-12 rounded-sm border border-white/12 bg-[#100E0B] px-4 text-sm text-[#F6F1E8] outline-none transition-colors focus:border-[#D6B47C]"
                >
                  <option>Thane West</option>
                  <option>Bhiwandi / Kasheli</option>
                  <option>Kalyan / Dombivli</option>
                  <option>Mira Road / Bhayandar</option>
                  <option>Mumbai</option>
                  <option>Elsewhere in MMR</option>
                </select>
              </label>

              <label className="grid gap-2 text-xs font-medium text-[#D7CFC4]">
                Preferred timeline
                <select
                  value={timeline}
                  onChange={(event) => setTimeline(event.target.value)}
                  className="concierge-field min-h-12 rounded-sm border border-white/12 bg-[#100E0B] px-4 text-sm text-[#F6F1E8] outline-none transition-colors focus:border-[#D6B47C]"
                >
                  <option>Within 4–8 weeks</option>
                  <option>Within 2–3 months</option>
                  <option>Researching for later</option>
                  <option>Restoration visit needed soon</option>
                </select>
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-sm bg-[#E0B879] px-5 text-xs font-semibold uppercase tracking-[0.07em] text-[#15120F] transition-colors hover:bg-[#F0CF99]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Send Brief on WhatsApp</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => onOpenBooking(`${brief} · ${locality} · ${timeline}`)}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-sm border border-white/18 bg-white/[0.03] px-5 text-xs font-semibold uppercase tracking-[0.07em] text-[#F6F1E8] transition-colors hover:border-[#D6B47C]/60 hover:bg-[#D6B47C]/10"
              >
                <CalendarDays className="h-4 w-4 text-[#D6B47C]" aria-hidden="true" />
                Book Measurement Visit
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-[11px] text-[#9F9589]">
              <span className="inline-flex items-center gap-1.5">
                <Clock3 className="h-3.5 w-3.5 text-[#CBA76F]" aria-hidden="true" />
                Open {BUSINESS_FACTS.hours}
              </span>
              <a
                href={`tel:${BUSINESS_FACTS.primaryPhoneRaw}`}
                className="inline-flex items-center gap-1.5 text-[#D7CFC4] transition-colors hover:text-[#E2BD82]"
              >
                <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                {BUSINESS_FACTS.primaryPhone}
              </a>
            </div>
          </div>

          <div className="border-t border-white/10 bg-[#100E0B]/70 p-5 sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9E9488]">
                What happens next
              </p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => nextStep(-1)}
                  aria-label="Previous consultation step"
                  className="grid h-9 w-9 place-items-center rounded-full border border-white/12 text-[#C8BAA8] transition-colors hover:border-[#D6B47C]/60 hover:text-[#F1D39F]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => nextStep(1)}
                  aria-label="Next consultation step"
                  className="grid h-9 w-9 place-items-center rounded-full border border-white/12 text-[#C8BAA8] transition-colors hover:border-[#D6B47C]/60 hover:text-[#F1D39F]"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-[auto_1fr] sm:items-start">
              <span className="grid h-12 w-12 place-items-center rounded-full border border-[#D6B47C]/35 bg-[#D6B47C]/10 text-[#E2BD82]">
                {React.createElement(CONSULTATION_STEPS[activeStep].icon, {
                  className: 'h-5 w-5',
                  'aria-hidden': true,
                })}
              </span>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#CBA76F]">
                  0{activeStep + 1} · {CONSULTATION_STEPS[activeStep].label}
                </p>
                <h4 className="mt-2 font-serif text-xl font-light text-[#F6F1E8]">
                  {CONSULTATION_STEPS[activeStep].title}
                </h4>
                <p className="mt-2 text-xs leading-6 text-[#AAA094]">
                  {CONSULTATION_STEPS[activeStep].copy}
                </p>
              </div>
            </div>

            <div className="mt-5 flex gap-2" aria-hidden="true">
              {CONSULTATION_STEPS.map((step, index) => (
                <span
                  key={step.label}
                  className={`h-0.5 flex-1 rounded-full transition-colors ${
                    index === activeStep ? 'bg-[#D6B47C]' : 'bg-white/10'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('materials')}
              className="mt-6 inline-flex items-center gap-2 text-xs font-medium text-[#D6B47C] underline decoration-[#D6B47C]/45 underline-offset-4 transition-colors hover:text-[#F1D39F]"
            >
              Inspect timber, joinery and warranty standards
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
