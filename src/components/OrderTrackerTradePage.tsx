import React, { useState } from 'react';
import { Building2, Check, CheckCircle2, Clock, MessageCircle, PackageCheck, Search } from 'lucide-react';
import { DEMO_ORDERS, DemoOrderRecord } from '../data/catalog';
import { buildWhatsAppLink, validateLeadContact } from '../utils/estimator';
import { lookupOrderByCode, saveEnquiryRecord, SubmittedEnquiry } from '../utils/filters';
import { BrandLogo } from './BrandLogo';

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
    <div className="pt-24 sm:pt-28 pb-24 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 space-y-20">
      {/* Header */}
      <header className="max-w-3xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#8C6937] dark:text-[#D6B47C] mb-3">
          Zero Black-Box Waiting · Client Portal &amp; Trade Desk
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl font-light tracking-[-0.02em] text-[#141210] dark:text-[#F4F1EA] leading-[1.04] mb-4">
          Follow your furniture from{' '}
          <span className="italic text-[#8C6937] dark:text-[#D6B47C]">
            raw timber to home installation.
          </span>
        </h1>
        <p className="text-[15px] text-[#524C44] dark:text-[#BDB5A8] leading-relaxed">
          Every confirmed Shreeji&apos;s Wood order receives a login-free tracking code via WhatsApp
          with workshop milestone dates and foreman quality checks.
        </p>
      </header>

      {/* 1. LIVE ORDER TRACKER */}
      <section aria-labelledby="order-tracker-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Lookup & Order Spec */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#FCFBF8] dark:bg-[#151310] border border-[#DFD8CB] dark:border-white/10 rounded-[2px] p-6">
            <h2
              id="order-tracker-heading"
              className="font-serif text-2xl font-light text-[#141210] dark:text-[#F4F1EA] mb-3"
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
                className="flex-1 px-3.5 py-2.5 rounded-[2px] font-mono text-sm bg-[#F4F1EA] dark:bg-[#0E0D0B] border border-[#D8D0C2] dark:border-white/14 focus:outline-none focus:border-[#8C6937] dark:focus:border-[#D6B47C]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[2px] bg-[#141210] dark:bg-[#F4F1EA] hover:bg-[#8C6937] dark:hover:bg-[#D6B47C] text-[#F4F1EA] dark:text-[#141210] text-xs font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer shrink-0"
              >
                <Search className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Track</span>
              </button>
            </form>

            {notFoundError && (
              <p role="alert" className="text-xs text-[#B42318] dark:text-[#F97066] mt-2">
                No matching order found. Try sample codes SW-2026-1042 or SW-2026-1088 below.
              </p>
            )}

            <div className="mt-4 pt-4 border-t border-[#EAE3D7] dark:border-white/10">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#736B60] dark:text-[#9F978C] mb-2">
                Interactive sample order codes:
              </p>
              <div className="flex flex-wrap gap-2">
                {DEMO_ORDERS.map((ord) => (
                  <button
                    key={ord.orderCode}
                    type="button"
                    onClick={() => selectDemoOrder(ord)}
                    className={`px-3 py-1.5 rounded-[2px] font-mono text-xs border transition-colors cursor-pointer ${
                      activeOrder?.orderCode === ord.orderCode
                        ? 'border-[#8C6937] dark:border-[#D6B47C] bg-[#8C6937]/10 dark:bg-[#D6B47C]/12 text-[#8C6937] dark:text-[#D6B47C]'
                        : 'border-[#DFD8CB] dark:border-white/12 text-[#5C554C] dark:text-[#ABA396]'
                    }`}
                  >
                    {ord.orderCode}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {activeOrder && (
            <div className="bg-[#141210] text-[#F4F1EA] border border-white/12 rounded-[2px] p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <BrandLogo variant="mark" size="sm" tone="light" />
                  <span className="font-mono text-xs text-[#D6B47C]">{activeOrder.orderCode}</span>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#B8B0A3]">
                  {activeOrder.locality}
                </span>
              </div>
              <h3 className="font-serif text-2xl font-light leading-snug">
                {activeOrder.itemTitle}
              </h3>
              <dl className="space-y-2.5 text-xs border-t border-white/12 pt-4 text-[#CFC7BA]">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#9F978C]">
                    Customer Ref
                  </dt>
                  <dd className="text-[#F4F1EA] mt-0.5">{activeOrder.customerLabel}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#9F978C]">
                    Verified Timber Batch
                  </dt>
                  <dd className="text-[#F4F1EA] mt-0.5">{activeOrder.woodBatch}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#9F978C]">
                    Finish Specification
                  </dt>
                  <dd className="text-[#F4F1EA] mt-0.5">{activeOrder.finish}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#9F978C]">
                    Scheduled Installation
                  </dt>
                  <dd className="font-mono text-[#D6B47C] mt-0.5 tabular-nums">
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
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-[2px] bg-[#F4F1EA] hover:bg-[#D6B47C] text-[#141210] text-xs font-semibold uppercase tracking-[0.08em] transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Ask Foreman About Order {activeOrder.orderCode}</span>
              </a>
            </div>
          )}
        </div>

        {/* Right 7-Stage Vertical Workshop Stepper */}
        <div className="lg:col-span-7 bg-[#FCFBF8] dark:bg-[#151310] border border-[#DFD8CB] dark:border-white/10 rounded-[2px] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-[#EAE3D7] dark:border-white/10">
            <div className="flex items-center gap-2.5">
              <PackageCheck className="w-5 h-5 text-[#8C6937] dark:text-[#D6B47C]" aria-hidden="true" />
              <h3 className="font-serif text-2xl font-light text-[#141210] dark:text-[#F4F1EA]">
                Workshop Build Timeline
              </h3>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#736B60] dark:text-[#9F978C]">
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
                          isDone ? 'bg-[#3F6337]' : 'bg-[#DFD8CB] dark:bg-white/12'
                        }`}
                      />
                    )}

                    {/* Node square/circle */}
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 top-1 w-7 h-7 rounded-[2px] flex items-center justify-center text-xs font-mono ${
                        isDone
                          ? 'bg-[#3F6337] text-white'
                          : isCurrent
                          ? 'bg-[#8C6937] dark:bg-[#D6B47C] text-[#F4F1EA] dark:text-[#141210] font-semibold'
                          : 'bg-[#ECE6DC] dark:bg-[#221F1B] text-[#736B60] dark:text-[#9F978C]'
                      }`}
                    >
                      {isDone ? <Check className="w-3.5 h-3.5" /> : m.step}
                    </span>

                    <button
                      type="button"
                      onClick={() => setExpandedStep(isExpanded ? -1 : m.step)}
                      aria-expanded={isExpanded}
                      className={`w-full text-left p-4 rounded-[2px] border transition-colors cursor-pointer ${
                        isCurrent
                          ? 'border-[#8C6937] dark:border-[#D6B47C] bg-[#8C6937]/[0.05] dark:bg-[#D6B47C]/10'
                          : 'border-[#EAE3D7] dark:border-white/10 hover:border-[#8C6937]/50'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <span className="font-medium text-sm text-[#141210] dark:text-[#F4F1EA]">
                          {m.title}
                        </span>
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            isCurrent
                              ? 'text-[#8C6937] dark:text-[#D6B47C] font-medium'
                              : isDone
                              ? 'text-[#3F6337] dark:text-[#8EB57E]'
                              : 'text-[#736B60] dark:text-[#9F978C]'
                          }`}
                        >
                          {m.date}
                        </span>
                      </div>

                      <p className="text-xs text-[#5C554C] dark:text-[#ABA396]">{m.foremanNote}</p>

                      {isExpanded && (
                        <div className="mt-3 pt-3 border-t border-[#EAE3D7] dark:border-white/10 text-xs text-[#464038] dark:text-[#D1C9BC] leading-relaxed">
                          <strong className="font-medium text-[#141210] dark:text-[#F4F1EA]">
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

      {/* 2. YOUR SESSION ENQUIRY LOG */}
      <section aria-labelledby="enquiry-log-heading" className="border-t border-[#DFD8CB] dark:border-white/10 pt-14">
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
          <div>
            <h2
              id="enquiry-log-heading"
              className="font-serif text-3xl font-light text-[#141210] dark:text-[#F4F1EA]"
            >
              Your Submitted Requests &amp; Bookings
            </h2>
            <p className="text-sm text-[#5C554C] dark:text-[#ABA396] mt-1">
              Every estimate, callback, or measurement slot you submit appears here immediately for
              your reference.
            </p>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#736B60] dark:text-[#9F978C] tabular-nums">
            {enquiries.length} recorded in this browser
          </span>
        </div>

        {enquiries.length === 0 ? (
          <div className="p-6 rounded-[2px] border border-[#DFD8CB] dark:border-white/10 bg-[#ECE7DE] dark:bg-[#110F0D] text-sm text-[#5C554C] dark:text-[#ABA396] flex items-center gap-3">
            <Clock className="w-4 h-4 shrink-0 text-[#8C6937] dark:text-[#D6B47C]" aria-hidden="true" />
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
                className="p-5 rounded-[2px] bg-[#FCFBF8] dark:bg-[#151310] border border-[#DFD8CB] dark:border-white/10 space-y-2"
              >
                <div className="flex items-center justify-between text-xs text-[#736B60] dark:text-[#9F978C]">
                  <span className="font-mono text-[#8C6937] dark:text-[#D6B47C] font-medium">
                    {req.id} · {req.channel}
                  </span>
                  <span className="font-mono tabular-nums">{req.createdAt}</span>
                </div>
                <p className="text-sm font-medium text-[#141210] dark:text-[#F4F1EA]">
                  {req.summary}
                </p>
                <p className="text-xs text-[#5C554C] dark:text-[#ABA396]">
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
        className="border-t border-[#DFD8CB] dark:border-white/10 pt-14 grid grid-cols-1 lg:grid-cols-12 gap-10"
      >
        <div className="lg:col-span-5 space-y-4">
          <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#8C6937] dark:text-[#D6B47C]">
            <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>For Interior Designers, Offices &amp; Hospitality</span>
          </div>
          <h2
            id="trade-desk-heading"
            className="font-serif text-3xl sm:text-4xl font-light text-[#141210] dark:text-[#F4F1EA] leading-[1.08]"
          >
            Direct Bhiwandi production partner for{' '}
            <span className="italic text-[#8C6937] dark:text-[#D6B47C]">MMR trade projects.</span>
          </h2>
          <p className="text-sm text-[#524C44] dark:text-[#C4BCB0] leading-relaxed">
            Whether you are outfitting a Thane café, a Bhiwandi textile headquarters, or multiple
            residential flats—our workshop handles consistent multi-unit finish matching, bulk
            hardware &amp; table bases (HSN 9403), and full GST invoicing.
          </p>
          <ul className="space-y-2 text-sm text-[#524C44] dark:text-[#C4BCB0] list-disc pl-5">
            <li>Dedicated workshop batch scheduling for 5+ units</li>
            <li>Finish-matched sample blocks delivered before bulk cutting</li>
            <li>GST tax invoicing &amp; milestone SLA commitments</li>
          </ul>
        </div>

        <div className="lg:col-span-7 bg-[#FCFBF8] dark:bg-[#151310] border border-[#DFD8CB] dark:border-white/10 rounded-[2px] p-6 sm:p-8">
          {tradeSubmitted ? (
            <div className="space-y-4" role="status" aria-live="polite">
              <div className="flex items-center gap-2.5 text-[#3F6337] dark:text-[#8EB57E]">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                <h3 className="font-serif text-2xl font-light text-[#141210] dark:text-[#F4F1EA]">
                  Trade Brief Logged · {tradeSubmitted.id}
                </h3>
              </div>
              <p className="text-sm text-[#5C554C] dark:text-[#C4BCB0]">
                Thank you, {tradeSubmitted.name}. Ramesh Patel&apos;s commercial desk will reach out
                regarding your {tradeSubmitted.summary}.
              </p>
              <button
                type="button"
                onClick={() => setTradeSubmitted(null)}
                className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#8C6937] dark:text-[#D6B47C] underline underline-offset-4 cursor-pointer"
              >
                Submit another trade enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleTradeSubmit} noValidate className="space-y-4">
              <h3 className="font-serif text-2xl font-light text-[#141210] dark:text-[#F4F1EA]">
                Request Bulk / Trade Pricing
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="trade-name" className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#6A635A] dark:text-[#9F978C] mb-1.5">
                    Contact Name
                  </label>
                  <input
                    id="trade-name"
                    type="text"
                    value={tradeName}
                    onChange={(e) => setTradeName(e.target.value)}
                    placeholder="Architect / Procurement Lead"
                    className="w-full px-3.5 py-2.5 rounded-[2px] text-sm bg-[#F4F1EA] dark:bg-[#0E0D0B] border border-[#D8D0C2] dark:border-white/14 focus:outline-none focus:border-[#8C6937] dark:focus:border-[#D6B47C]"
                  />
                  {tradeErrors.name && (
                    <p role="alert" className="text-xs text-[#B42318] dark:text-[#F97066] mt-1">
                      {tradeErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="trade-phone" className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#6A635A] dark:text-[#9F978C] mb-1.5">
                    Mobile / WhatsApp
                  </label>
                  <input
                    id="trade-phone"
                    type="tel"
                    value={tradePhone}
                    onChange={(e) => setTradePhone(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full px-3.5 py-2.5 rounded-[2px] font-mono text-sm bg-[#F4F1EA] dark:bg-[#0E0D0B] border border-[#D8D0C2] dark:border-white/14 focus:outline-none focus:border-[#8C6937] dark:focus:border-[#D6B47C]"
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
                  <label htmlFor="trade-type" className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#6A635A] dark:text-[#9F978C] mb-1.5">
                    Buyer Category
                  </label>
                  <select
                    id="trade-type"
                    value={tradeType}
                    onChange={(e) => setTradeType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-[2px] text-sm bg-[#F4F1EA] dark:bg-[#0E0D0B] border border-[#D8D0C2] dark:border-white/14 focus:outline-none focus:border-[#8C6937] dark:focus:border-[#D6B47C]"
                  >
                    <option>Interior Designer / Architect</option>
                    <option>Office / Corporate Fit-Out</option>
                    <option>Café / Restaurant / Hospitality</option>
                    <option>Real Estate / Contractor</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="trade-units" className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#6A635A] dark:text-[#9F978C] mb-1.5">
                    Estimated Volume
                  </label>
                  <select
                    id="trade-units"
                    value={tradeUnits}
                    onChange={(e) => setTradeUnits(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-[2px] text-sm bg-[#F4F1EA] dark:bg-[#0E0D0B] border border-[#D8D0C2] dark:border-white/14 focus:outline-none focus:border-[#8C6937] dark:focus:border-[#D6B47C]"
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
                  <label htmlFor="trade-company" className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#6A635A] dark:text-[#9F978C] mb-1.5">
                    Studio / Firm Name (Optional)
                  </label>
                  <input
                    id="trade-company"
                    type="text"
                    value={tradeCompany}
                    onChange={(e) => setTradeCompany(e.target.value)}
                    placeholder="Firm or project site"
                    className="w-full px-3.5 py-2.5 rounded-[2px] text-sm bg-[#F4F1EA] dark:bg-[#0E0D0B] border border-[#D8D0C2] dark:border-white/14 focus:outline-none focus:border-[#8C6937] dark:focus:border-[#D6B47C]"
                  />
                </div>
                <div>
                  <label htmlFor="trade-gstin" className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#6A635A] dark:text-[#9F978C] mb-1.5">
                    GSTIN (Optional)
                  </label>
                  <input
                    id="trade-gstin"
                    type="text"
                    value={tradeGstin}
                    onChange={(e) => setTradeGstin(e.target.value.toUpperCase())}
                    placeholder="27XXXXX0000X1ZX"
                    className="w-full px-3.5 py-2.5 rounded-[2px] font-mono text-sm bg-[#F4F1EA] dark:bg-[#0E0D0B] border border-[#D8D0C2] dark:border-white/14 focus:outline-none focus:border-[#8C6937] dark:focus:border-[#D6B47C]"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-start gap-2.5 text-xs text-[#5C554C] dark:text-[#ABA396] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tradeConsent}
                    onChange={(e) => setTradeConsent(e.target.checked)}
                    className="mt-0.5 accent-[#8C6937] w-4 h-4 shrink-0"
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
                className="px-6 py-3.5 rounded-[2px] bg-[#141210] dark:bg-[#F4F1EA] hover:bg-[#8C6937] dark:hover:bg-[#D6B47C] text-[#F4F1EA] dark:text-[#141210] text-xs font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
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
