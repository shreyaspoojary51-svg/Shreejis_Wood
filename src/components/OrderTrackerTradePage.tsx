import React, { useState } from 'react';
import { Building2, Check, CheckCircle2, Clock, MessageCircle, PackageCheck, Search } from 'lucide-react';
import { DEMO_ORDERS, DemoOrderRecord } from '../data/catalog';
import { buildWhatsAppLink, validateLeadContact } from '../utils/estimator';
import { lookupOrderByCode, saveEnquiryRecord, SubmittedEnquiry } from '../utils/filters';

interface OrderTrackerTradePageProps {
  enquiries: SubmittedEnquiry[];
  onEnquirySaved: (enquiry: SubmittedEnquiry) => void;
}

export function OrderTrackerTradePage({
  enquiries,
  onEnquirySaved,
}: OrderTrackerTradePageProps) {
  const [searchCode, setSearchCode] = useState(DEMO_ORDERS[0].orderCode);
  const [activeOrder, setActiveOrder] = useState<DemoOrderRecord | null>(DEMO_ORDERS[0]);
  const [notFoundError, setNotFoundError] = useState(false);
  const [expandedStep, setExpandedStep] = useState<number>(5);

  // B2B Trade Form state
  const [tradeCompany, setTradeCompany] = useState('');
  const [tradeName, setTradeName] = useState('');
  const [tradePhone, setTradePhone] = useState('');
  const [tradeType, setTradeType] = useState('Interior Designer / Architect');
  const [tradeUnits, setTradeUnits] = useState('5 – 15 custom pieces');
  const [tradeGstin, setTradeGstin] = useState('');
  const [tradeConsent, setTradeConsent] = useState(false);
  const [tradeErrors, setTradeErrors] = useState<{ name?: string; phone?: string; consent?: string }>({});
  const [tradeSubmitted, setTradeSubmitted] = useState<SubmittedEnquiry | null>(null);

  const handleOrderLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const match = lookupOrderByCode(searchCode);
    if (!match) {
      setNotFoundError(true);
      return;
    }
    setNotFoundError(false);
    setActiveOrder(match);
    const currentStep = match.milestones.find((m) => m.status === 'current')?.step ?? 1;
    setExpandedStep(currentStep);
  };

  const selectDemoOrder = (order: DemoOrderRecord) => {
    setSearchCode(order.orderCode);
    setActiveOrder(order);
    setNotFoundError(false);
    const currentStep = order.milestones.find((m) => m.status === 'current')?.step ?? 1;
    setExpandedStep(currentStep);
  };

  const handleTradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateLeadContact({
      name: tradeName,
      phone: tradePhone,
      consent: tradeConsent,
    });
    if (!validation.valid) {
      setTradeErrors(validation.errors);
      return;
    }
    setTradeErrors({});

    const saved = saveEnquiryRecord({
      channel: 'Trade Desk',
      name: tradeName.trim(),
      phone: tradePhone.trim(),
      localityOrPincode: tradeCompany.trim() || tradeType,
      summary: `${tradeType} · ${tradeUnits}${tradeGstin.trim() ? ` · GSTIN ${tradeGstin.trim()}` : ''}`,
      preferredSlot: 'Dedicated B2B Trade Callback',
    });
    setTradeSubmitted(saved);
    onEnquirySaved(saved);
  };

  return (
    <div className="pt-24 sm:pt-28 pb-24 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
      {/* Header */}
      <header className="max-w-3xl">
        <p className="text-xs font-medium text-[#9A5616] dark:text-[#E29A52] mb-3">
          Zero Black-Box Waiting · Client Portal &amp; Trade Desk
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl font-semibold tracking-tight text-[#1F1C18] dark:text-[#F0ECE4] leading-[1.08] mb-4">
          Follow your furniture from raw timber to home installation.
        </h1>
        <p className="text-base text-[#5A534A] dark:text-[#BDB5A8] leading-relaxed">
          Every confirmed Shreeji&apos;s Wood order receives a login-free tracking code via WhatsApp
          with workshop milestone dates and foreman quality checks.
        </p>
      </header>

      {/* 1. LIVE ORDER TRACKER */}
      <section aria-labelledby="order-tracker-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Lookup & Order Spec */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white dark:bg-[#201D19] border border-[#E5DDD0] dark:border-[#2E2A24] rounded-md p-6">
            <h2
              id="order-tracker-heading"
              className="font-serif text-2xl font-semibold text-[#1F1C18] dark:text-[#F0ECE4] mb-3"
            >
              Look Up Workshop Order
            </h2>

            <form onSubmit={handleOrderLookup} className="flex gap-2">
              <label htmlFor="order-code-input" className="sr-only">
                Order tracking code
              </label>
              <input
                id="order-code-input"
                type="text"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                placeholder="e.g., SW-2026-1042"
                className="flex-1 px-3.5 py-2.5 rounded-md font-mono text-sm bg-[#FAF8F3] dark:bg-[#161411] border border-[#DFD6C7] dark:border-[#342F28]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-[#C8792A] hover:bg-[#A9621F] text-white text-sm font-semibold cursor-pointer shrink-0"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>Track</span>
              </button>
            </form>

            {notFoundError && (
              <p role="alert" className="text-xs text-[#B42318] dark:text-[#F97066] mt-2">
                No matching order found. Try sample codes SW-2026-1042 or SW-2026-1088 below.
              </p>
            )}

            <div className="mt-4 pt-4 border-t border-[#ECE4D8] dark:border-[#2E2A24]">
              <p className="text-xs text-[#6B6257] dark:text-[#ABA396] mb-2">
                Interactive sample order codes (preview):
              </p>
              <div className="flex flex-wrap gap-2">
                {DEMO_ORDERS.map((ord) => (
                  <button
                    key={ord.orderCode}
                    type="button"
                    onClick={() => selectDemoOrder(ord)}
                    className={`px-3 py-1.5 rounded-md font-mono text-xs border transition-colors cursor-pointer ${
                      activeOrder?.orderCode === ord.orderCode
                        ? 'border-[#C8792A] bg-[#C8792A]/10 text-[#9A5616] dark:text-[#E8B178]'
                        : 'border-[#DFD6C7] dark:border-[#342F28] text-[#5A534A] dark:text-[#ABA396]'
                    }`}
                  >
                    {ord.orderCode}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {activeOrder && (
            <div className="bg-[#1F1C18] text-[#FAF8F3] rounded-md p-6 space-y-4">
              <div className="flex items-center justify-between text-xs text-[#E8B178]">
                <span className="font-mono">{activeOrder.orderCode}</span>
                <span>{activeOrder.locality}</span>
              </div>
              <h3 className="font-serif text-2xl font-semibold leading-snug">
                {activeOrder.itemTitle}
              </h3>
              <dl className="space-y-2.5 text-xs border-t border-white/15 pt-4 text-[#D4CCC0]">
                <div>
                  <dt className="text-[#9E968A]">Customer Ref</dt>
                  <dd className="text-white mt-0.5">{activeOrder.customerLabel}</dd>
                </div>
                <div>
                  <dt className="text-[#9E968A]">Verified Timber Batch</dt>
                  <dd className="text-white mt-0.5">{activeOrder.woodBatch}</dd>
                </div>
                <div>
                  <dt className="text-[#9E968A]">Finish Specification</dt>
                  <dd className="text-white mt-0.5">{activeOrder.finish}</dd>
                </div>
                <div>
                  <dt className="text-[#9E968A]">Scheduled Installation</dt>
                  <dd className="font-mono text-[#E8B178] mt-0.5 tabular-nums">
                    {activeOrder.estimatedInstallDate}
                  </dd>
                </div>
              </dl>

              <a
                href={buildWhatsAppLink(
                  `Hi Ramesh ji, checking status on order ${activeOrder.orderCode} (${activeOrder.itemTitle}).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-[#C8792A] hover:bg-[#A9621F] text-white text-xs font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Ask Foreman About Order {activeOrder.orderCode}</span>
              </a>
            </div>
          )}
        </div>

        {/* Right 7-Stage Vertical Workshop Stepper */}
        <div className="lg:col-span-7 bg-white dark:bg-[#201D19] border border-[#E5DDD0] dark:border-[#2E2A24] rounded-md p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-[#ECE4D8] dark:border-[#2E2A24]">
            <div className="flex items-center gap-2">
              <PackageCheck className="w-5 h-5 text-[#C8792A]" aria-hidden="true" />
              <h3 className="font-serif text-2xl font-semibold text-[#1F1C18] dark:text-[#F0ECE4]">
                Workshop Build Timeline
              </h3>
            </div>
            <span className="text-xs text-[#6B6257] dark:text-[#ABA396]">
              Tap any stage for foreman QC notes
            </span>
          </div>

          {activeOrder && (
            <ol className="space-y-4">
              {activeOrder.milestones.map((m) => {
                const isExpanded = expandedStep === m.step;
                const isDone = m.status === 'completed';
                const isCurrent = m.status === 'current';

                return (
                  <li key={m.step} className="relative pl-10">
                    {/* Vertical connector */}
                    {m.step < activeOrder.milestones.length && (
                      <span
                        aria-hidden="true"
                        className={`absolute left-[13px] top-7 bottom-[-16px] w-[1.5px] ${
                          isDone ? 'bg-[#4D6B42]' : 'bg-[#E5DDD0] dark:bg-[#342F28]'
                        }`}
                      />
                    )}

                    {/* Node circle */}
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 top-1 w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono ${
                        isDone
                          ? 'bg-[#4D6B42] text-white'
                          : isCurrent
                          ? 'bg-[#C8792A] text-white'
                          : 'bg-[#F2EDE4] dark:bg-[#2A2620] text-[#7A7267]'
                      }`}
                    >
                      {isDone ? <Check className="w-3.5 h-3.5" /> : m.step}
                    </span>

                    <button
                      type="button"
                      onClick={() => setExpandedStep(isExpanded ? -1 : m.step)}
                      aria-expanded={isExpanded}
                      className={`w-full text-left p-4 rounded-md border transition-colors cursor-pointer ${
                        isCurrent
                          ? 'border-[#C8792A] bg-[#C8792A]/[0.05] dark:bg-[#C8792A]/12'
                          : 'border-[#ECE4D8] dark:border-[#2E2A24] hover:border-[#C8792A]/50'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <span className="font-medium text-sm text-[#1F1C18] dark:text-[#F0ECE4]">
                          {m.title}
                        </span>
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            isCurrent
                              ? 'text-[#9A5616] dark:text-[#E8B178] font-semibold'
                              : isDone
                              ? 'text-[#4D6B42] dark:text-[#8EB57E]'
                              : 'text-[#7A7267]'
                          }`}
                        >
                          {m.date}
                        </span>
                      </div>

                      <p className="text-xs text-[#5A534A] dark:text-[#ABA396]">{m.foremanNote}</p>

                      {isExpanded && (
                        <div className="mt-3 pt-3 border-t border-[#ECE4D8] dark:border-[#2E2A24] text-xs text-[#3E3932] dark:text-[#D1C9BC]">
                          <strong className="text-[#1F1C18] dark:text-[#F0ECE4]">
                            Foreman QC Log:
                          </strong>{' '}
                          {m.detail}
                        </div>
                      )}
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </section>

      {/* 2. YOUR SESSION ENQUIRY LOG (Live End-to-End Persistence View) */}
      <section aria-labelledby="enquiry-log-heading" className="border-t border-[#E5DDD0] dark:border-[#2E2A24] pt-14">
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
          <div>
            <h2
              id="enquiry-log-heading"
              className="font-serif text-3xl font-semibold text-[#1F1C18] dark:text-[#F0ECE4]"
            >
              Your Submitted Requests &amp; Bookings
            </h2>
            <p className="text-sm text-[#5A534A] dark:text-[#ABA396]">
              Every estimate, callback, or measurement slot you submit appears here immediately for
              your reference.
            </p>
          </div>
          <span className="font-mono text-xs text-[#6B6257] dark:text-[#ABA396] tabular-nums">
            {enquiries.length} recorded in this browser
          </span>
        </div>

        {enquiries.length === 0 ? (
          <div className="p-6 rounded-md border border-[#E5DDD0] dark:border-[#2E2A24] bg-[#F5F0E7] dark:bg-[#1B1815] text-sm text-[#5A534A] dark:text-[#ABA396] flex items-center gap-3">
            <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              No enquiries submitted yet. Use the Budget Estimator, Book Measurement drawer, or
              Trade Desk form below and your reference ID will appear here instantly.
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {enquiries.map((req) => (
              <div
                key={req.id}
                className="p-5 rounded-md bg-white dark:bg-[#201D19] border border-[#E5DDD0] dark:border-[#2E2A24] space-y-2"
              >
                <div className="flex items-center justify-between text-xs text-[#6B6257] dark:text-[#ABA396]">
                  <span className="font-mono text-[#9A5616] dark:text-[#E8B178] font-medium">
                    {req.id} · {req.channel}
                  </span>
                  <span className="tabular-nums">{req.createdAt}</span>
                </div>
                <p className="text-sm font-semibold text-[#1F1C18] dark:text-[#F0ECE4]">
                  {req.summary}
                </p>
                <p className="text-xs text-[#5A534A] dark:text-[#ABA396]">
                  {req.name} · {req.phone} · {req.localityOrPincode}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. B2B TRADE & COMMERCIAL DESK */}
      <section
        aria-labelledby="trade-desk-heading"
        className="border-t border-[#E5DDD0] dark:border-[#2E2A24] pt-14 grid grid-cols-1 lg:grid-cols-12 gap-10"
      >
        <div className="lg:col-span-5 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#9A5616] dark:text-[#E29A52]">
            <Building2 className="w-4 h-4" aria-hidden="true" />
            <span>For Interior Designers, Offices &amp; Hospitality</span>
          </div>
          <h2
            id="trade-desk-heading"
            className="font-serif text-3xl sm:text-4xl font-semibold text-[#1F1C18] dark:text-[#F0ECE4] leading-tight"
          >
            Direct Bhiwandi production partner for MMR trade projects.
          </h2>
          <p className="text-sm text-[#4E4840] dark:text-[#C4BCB0] leading-relaxed">
            Whether you are outfitting a Thane café, a Bhiwandi textile headquarters, or multiple
            residential flats—our workshop handles consistent multi-unit finish matching, bulk
            hardware &amp; table bases (HSN 9403), and full GST invoicing.
          </p>
          <ul className="space-y-2 text-sm text-[#4E4840] dark:text-[#C4BCB0] list-disc pl-5">
            <li>Dedicated workshop batch scheduling for 5+ units</li>
            <li>Finish-matched sample blocks delivered before bulk cutting</li>
            <li>GST tax invoicing &amp; milestone SLA commitments</li>
          </ul>
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-[#201D19] border border-[#E5DDD0] dark:border-[#2E2A24] rounded-md p-6 sm:p-8">
          {tradeSubmitted ? (
            <div className="space-y-4" role="status" aria-live="polite">
              <div className="flex items-center gap-2.5 text-[#4D6B42] dark:text-[#8EB57E]">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                <h3 className="font-serif text-2xl font-semibold text-[#1F1C18] dark:text-[#F0ECE4]">
                  Trade Brief Logged · {tradeSubmitted.id}
                </h3>
              </div>
              <p className="text-sm text-[#5A534A] dark:text-[#C4BCB0]">
                Thank you, {tradeSubmitted.name}. Ramesh Patel&apos;s commercial desk will reach out
                regarding your {tradeSubmitted.summary}.
              </p>
              <button
                type="button"
                onClick={() => setTradeSubmitted(null)}
                className="text-sm font-medium text-[#9A5616] dark:text-[#E29A52] underline underline-offset-4 cursor-pointer"
              >
                Submit another trade enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleTradeSubmit} noValidate className="space-y-4">
              <h3 className="font-serif text-2xl font-semibold text-[#1F1C18] dark:text-[#F0ECE4]">
                Request Bulk / Trade Pricing
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="trade-name" className="block text-xs font-medium mb-1">
                    Contact Name
                  </label>
                  <input
                    id="trade-name"
                    type="text"
                    value={tradeName}
                    onChange={(e) => setTradeName(e.target.value)}
                    placeholder="Architect / Procurement Lead"
                    className="w-full px-3.5 py-2.5 rounded-md text-sm bg-[#FAF8F3] dark:bg-[#161411] border border-[#DFD6C7] dark:border-[#342F28]"
                  />
                  {tradeErrors.name && (
                    <p role="alert" className="text-xs text-[#B42318] dark:text-[#F97066] mt-1">
                      {tradeErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="trade-phone" className="block text-xs font-medium mb-1">
                    Mobile / WhatsApp
                  </label>
                  <input
                    id="trade-phone"
                    type="tel"
                    value={tradePhone}
                    onChange={(e) => setTradePhone(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full px-3.5 py-2.5 rounded-md font-mono text-sm bg-[#FAF8F3] dark:bg-[#161411] border border-[#DFD6C7] dark:border-[#342F28]"
                  />
                  {tradeErrors.phone && (
                    <p role="alert" className="text-xs text-[#B42318] dark:text-[#F97066] mt-1">
                      {tradeErrors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="trade-type" className="block text-xs font-medium mb-1">
                    Buyer Category
                  </label>
                  <select
                    id="trade-type"
                    value={tradeType}
                    onChange={(e) => setTradeType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-md text-sm bg-[#FAF8F3] dark:bg-[#161411] border border-[#DFD6C7] dark:border-[#342F28]"
                  >
                    <option>Interior Designer / Architect</option>
                    <option>Office / Corporate Fit-Out</option>
                    <option>Café / Restaurant / Hospitality</option>
                    <option>Real Estate / Contractor</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="trade-units" className="block text-xs font-medium mb-1">
                    Estimated Volume
                  </label>
                  <select
                    id="trade-units"
                    value={tradeUnits}
                    onChange={(e) => setTradeUnits(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-md text-sm bg-[#FAF8F3] dark:bg-[#161411] border border-[#DFD6C7] dark:border-[#342F28]"
                  >
                    <option>5 – 15 custom pieces</option>
                    <option>15 – 40 pieces</option>
                    <option>40+ commercial project</option>
                    <option>Wholesale table bases / hardware</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="trade-company" className="block text-xs font-medium mb-1">
                    Studio / Firm Name (Optional)
                  </label>
                  <input
                    id="trade-company"
                    type="text"
                    value={tradeCompany}
                    onChange={(e) => setTradeCompany(e.target.value)}
                    placeholder="Firm or project site"
                    className="w-full px-3.5 py-2.5 rounded-md text-sm bg-[#FAF8F3] dark:bg-[#161411] border border-[#DFD6C7] dark:border-[#342F28]"
                  />
                </div>
                <div>
                  <label htmlFor="trade-gstin" className="block text-xs font-medium mb-1">
                    GSTIN (Optional)
                  </label>
                  <input
                    id="trade-gstin"
                    type="text"
                    value={tradeGstin}
                    onChange={(e) => setTradeGstin(e.target.value.toUpperCase())}
                    placeholder="27XXXXX0000X1ZX"
                    className="w-full px-3.5 py-2.5 rounded-md font-mono text-sm bg-[#FAF8F3] dark:bg-[#161411] border border-[#DFD6C7] dark:border-[#342F28]"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-start gap-2.5 text-xs text-[#5A534A] dark:text-[#ABA396] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tradeConsent}
                    onChange={(e) => setTradeConsent(e.target.checked)}
                    className="mt-0.5 accent-[#C8792A] w-4 h-4 shrink-0"
                  />
                  <span>
                    I consent to Shreeji&apos;s Wood contacting me with trade pricing and workshop
                    lead times for this project.
                  </span>
                </label>
                {tradeErrors.consent && (
                  <p role="alert" className="text-xs text-[#B42318] dark:text-[#F97066] mt-1">
                    {tradeErrors.consent}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="px-6 py-3 rounded-md bg-[#1F1C18] dark:bg-[#C8792A] hover:bg-[#3A342D] dark:hover:bg-[#A9621F] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Send to Trade Desk
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
