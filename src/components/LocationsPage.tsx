import React, { useState } from 'react';
import { Clock, MapPin, Phone, Truck } from 'lucide-react';
import { BUSINESS_FACTS, LOCALITY_PROFILES } from '../data/catalog';
import { BrandLogo } from './BrandLogo';

interface LocationsPageProps {
  onOpenBooking: (context?: string) => void;
  onStartEstimate: () => void;
}

export function LocationsPage({ onOpenBooking, onStartEstimate }: LocationsPageProps) {
  const [selectedSlug, setSelectedSlug] = useState(LOCALITY_PROFILES[0].slug);
  const activeLocality =
    LOCALITY_PROFILES.find((l) => l.slug === selectedSlug) ?? LOCALITY_PROFILES[0];

  return (
    <div className="pt-24 sm:pt-28 pb-24 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 space-y-14">
      <header className="max-w-3xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#8C6937] dark:text-[#D6B47C] mb-3">
          Local Service Coverage · Kasheli &amp; Dargah Rd Workshop to MMR
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl font-light tracking-[-0.02em] text-[#141210] dark:text-[#F4F1EA] leading-[1.04] mb-4">
          Factory-direct solid wood across{' '}
          <span className="italic text-[#8C6937] dark:text-[#D6B47C]">
            Bhiwandi, Thane, Kalyan &amp; Mumbai.
          </span>
        </h1>
        <p className="text-[15px] text-[#524C44] dark:text-[#BDB5A8] leading-relaxed">
          Select your neighbourhood below to check measurement visit coverage, workshop drive time,
          delivery policies, and commonly requested builds.
        </p>
      </header>

      {/* Interactive Locality Selector Tabs */}
      <div
        role="tablist"
        aria-label="Service localities in Maharashtra"
        className="flex flex-wrap gap-2 pb-6 border-b border-[#DFD8CB] dark:border-white/10"
      >
        {LOCALITY_PROFILES.map((loc) => {
          const active = loc.slug === selectedSlug;
          return (
            <button
              key={loc.slug}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedSlug(loc.slug)}
              className={`px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.1em] rounded-[2px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#141210] text-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#141210] font-medium'
                  : 'bg-[#EBE6DC] dark:bg-[#171512] text-[#524C44] dark:text-[#ABA396] hover:text-[#141210] dark:hover:text-[#F4F1EA]'
              }`}
            >
              {loc.name}
            </button>
          );
        })}
      </div>

      {/* Selected Locality Detail Panel */}
      <section
        aria-live="polite"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        <div className="lg:col-span-7 bg-[#FCFBF8] dark:bg-[#151310] border border-[#DFD8CB] dark:border-white/10 rounded-[2px] p-6 sm:p-8 space-y-6">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8C6937] dark:text-[#D6B47C] mb-1.5">
              {activeLocality.zoneLabel} · Pincode {activeLocality.pincodeExample}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-[#141210] dark:text-[#F4F1EA]">
              Custom Solid Wood Furniture in {activeLocality.name}
            </h2>
          </div>

          <p className="text-[15px] text-[#524C44] dark:text-[#C4BCB0] leading-relaxed">
            {activeLocality.intro}
          </p>

          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-5 border-y border-[#EAE3D7] dark:border-white/10 text-xs">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#736B60] dark:text-[#9F978C] mb-1">
                Drive from Workshop
              </dt>
              <dd className="font-mono text-sm font-medium text-[#141210] dark:text-[#F4F1EA] tabular-nums">
                {activeLocality.driveFromWorkshop}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#736B60] dark:text-[#9F978C] mb-1">
                Doorstep Measurement
              </dt>
              <dd className="font-medium text-sm text-[#3F6337] dark:text-[#8EB57E]">
                {activeLocality.measurementFee}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#736B60] dark:text-[#9F978C] mb-1">
                Delivery &amp; Install
              </dt>
              <dd className="font-medium text-sm text-[#141210] dark:text-[#F4F1EA]">
                {activeLocality.deliveryWindow}
              </dd>
            </div>
          </dl>

          <div>
            <h3 className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#736B60] dark:text-[#9F978C] mb-3">
              Most Requested Builds in {activeLocality.name}
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#141210] dark:text-[#F4F1EA]">
              {activeLocality.popularBuilds.map((build) => (
                <li key={build} className="flex items-center gap-2">
                  <Truck className="w-3.5 h-3.5 text-[#8C6937] dark:text-[#D6B47C] shrink-0" aria-hidden="true" />
                  <span>{build}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-5 rounded-[2px] bg-[#F4F1EA] dark:bg-[#0E0D0B] border border-[#DFD8CB] dark:border-white/10 space-y-1.5">
            <p className="text-sm font-medium text-[#141210] dark:text-[#F4F1EA]">
              {activeLocality.faqQuestion}
            </p>
            <p className="text-sm text-[#5C554C] dark:text-[#BDB5A8] leading-relaxed">
              {activeLocality.faqAnswer}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-2">
            <button
              type="button"
              onClick={() => onOpenBooking(`Measurement Visit in ${activeLocality.name}`)}
              className="px-6 py-3.5 rounded-[2px] bg-[#141210] dark:bg-[#F4F1EA] hover:bg-[#8C6937] dark:hover:bg-[#D6B47C] text-[#F4F1EA] dark:text-[#141210] text-xs font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
            >
              Book Measurement in {activeLocality.name}
            </button>
            <button
              type="button"
              onClick={onStartEstimate}
              className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#141210] dark:text-[#F4F1EA] hover:text-[#8C6937] dark:hover:text-[#D6B47C] border-b border-[#141210]/30 dark:border-white/30 pb-0.5 cursor-pointer"
            >
              Check {activeLocality.pincodeExample} in Estimator →
            </button>
          </div>
        </div>

        {/* Verified Workshop & Showroom Address Card (NAP Consistency) */}
        <aside className="lg:col-span-5 bg-[#141210] text-[#F4F1EA] border border-white/12 rounded-[2px] p-6 sm:p-8 space-y-6">
          <div className="pb-4 border-b border-white/10">
            <BrandLogo variant="lockup" size="sm" tone="light" showTagline />
          </div>

          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D6B47C] mb-1.5">
              Verified Registered Workshop &amp; Showroom
            </p>
            <h2 className="font-serif text-3xl font-light">Visit Shreeji&apos;s Wood</h2>
          </div>

          <div className="space-y-4 text-sm text-[#CFC7BA]">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#D6B47C] shrink-0 mt-1" aria-hidden="true" />
              <div>
                <p className="font-medium text-[#F4F1EA]">Dargah Rd / Kasheli, Bhiwandi</p>
                <p className="mt-1 leading-relaxed">{BUSINESS_FACTS.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#D6B47C] shrink-0 mt-1" aria-hidden="true" />
              <div>
                <p className="font-medium text-[#F4F1EA]">Direct Contact ({BUSINESS_FACTS.contactPerson})</p>
                <p className="mt-1 font-mono">
                  <a href={`tel:${BUSINESS_FACTS.primaryPhoneRaw}`} className="hover:text-[#D6B47C]">
                    {BUSINESS_FACTS.primaryPhone}
                  </a>{' '}
                  (WhatsApp &amp; Calls)
                </p>
                <p className="font-mono text-xs text-[#9F978C] mt-0.5">
                  Alternate: {BUSINESS_FACTS.secondaryPhone}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#D6B47C] shrink-0 mt-1" aria-hidden="true" />
              <div>
                <p className="font-medium text-[#F4F1EA]">Workshop &amp; Callback Hours</p>
                <p className="mt-1">{BUSINESS_FACTS.hours}</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/12 text-xs text-[#B8B0A3] space-y-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#D6B47C]">
              Entity Clarification
            </p>
            <p className="leading-relaxed">
              Shreeji&apos;s Wood operates exclusively from Kasheli / Dargah Rd, Bhiwandi (Thane,
              Maharashtra 421302) for custom solid-wood furniture, furnishings, and polishing
              services—distinct from unrelated door companies in Mumbai.
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
}
