import React, { useState } from 'react';
import { Clock, MapPin, Phone, Truck } from 'lucide-react';
import { BUSINESS_FACTS, LOCALITY_PROFILES } from '../data/catalog';

interface LocationsPageProps {
  onOpenBooking: (context?: string) => void;
  onStartEstimate: () => void;
}

export function LocationsPage({ onOpenBooking, onStartEstimate }: LocationsPageProps) {
  const [selectedSlug, setSelectedSlug] = useState(LOCALITY_PROFILES[0].slug);
  const activeLocality =
    LOCALITY_PROFILES.find((l) => l.slug === selectedSlug) ?? LOCALITY_PROFILES[0];

  return (
    <div className="pt-24 sm:pt-28 pb-24 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
      <header className="max-w-3xl">
        <p className="text-xs font-medium text-[#9A5616] dark:text-[#E29A52] mb-3">
          Local Service Coverage · Kasheli &amp; Dargah Rd Workshop to MMR
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl font-semibold tracking-tight text-[#1F1C18] dark:text-[#F0ECE4] leading-[1.08] mb-4">
          Factory-direct solid wood across Bhiwandi, Thane, Kalyan &amp; Mumbai.
        </h1>
        <p className="text-base text-[#5A534A] dark:text-[#BDB5A8] leading-relaxed">
          Select your neighbourhood below to check measurement visit coverage, workshop drive time,
          delivery policies, and commonly requested builds.
        </p>
      </header>

      {/* Interactive Locality Selector Tabs */}
      <div
        role="tablist"
        aria-label="Service localities in Maharashtra"
        className="flex flex-wrap gap-2 pb-6 border-b border-[#E5DDD0] dark:border-[#2E2A24]"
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
              className={`px-4 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#1F1C18] text-[#FAF8F3] dark:bg-[#C8792A] dark:text-white'
                  : 'bg-[#F2EDE4] dark:bg-[#24201B] text-[#4E4840] dark:text-[#C4BCB0] hover:text-[#1F1C18] dark:hover:text-[#FAF8F3]'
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
        <div className="lg:col-span-7 bg-white dark:bg-[#201D19] border border-[#E5DDD0] dark:border-[#2E2A24] rounded-md p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#9A5616] dark:text-[#E29A52] mb-1">
              {activeLocality.zoneLabel} · Pincode {activeLocality.pincodeExample}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1F1C18] dark:text-[#F0ECE4]">
              Custom Solid Wood Furniture in {activeLocality.name}
            </h2>
          </div>

          <p className="text-[15px] text-[#4E4840] dark:text-[#C4BCB0] leading-relaxed">
            {activeLocality.intro}
          </p>

          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-5 border-y border-[#ECE4D8] dark:border-[#2E2A24] text-xs">
            <div>
              <dt className="text-[#6B6257] dark:text-[#ABA396] mb-1">Drive from Workshop</dt>
              <dd className="font-mono text-sm font-medium text-[#1F1C18] dark:text-[#F0ECE4] tabular-nums">
                {activeLocality.driveFromWorkshop}
              </dd>
            </div>
            <div>
              <dt className="text-[#6B6257] dark:text-[#ABA396] mb-1">Doorstep Measurement</dt>
              <dd className="font-medium text-sm text-[#4D6B42] dark:text-[#8EB57E]">
                {activeLocality.measurementFee}
              </dd>
            </div>
            <div>
              <dt className="text-[#6B6257] dark:text-[#ABA396] mb-1">Delivery &amp; Install</dt>
              <dd className="font-medium text-sm text-[#1F1C18] dark:text-[#F0ECE4]">
                {activeLocality.deliveryWindow}
              </dd>
            </div>
          </dl>

          <div>
            <h3 className="text-xs font-semibold text-[#6B6257] dark:text-[#ABA396] mb-2.5">
              Most Requested Builds in {activeLocality.name}
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-[#1F1C18] dark:text-[#F0ECE4]">
              {activeLocality.popularBuilds.map((build) => (
                <li key={build} className="flex items-center gap-2">
                  <Truck className="w-3.5 h-3.5 text-[#C8792A] shrink-0" aria-hidden="true" />
                  <span>{build}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-5 rounded-md bg-[#FAF8F3] dark:bg-[#161411] border border-[#E5DDD0] dark:border-[#2E2A24] space-y-1.5">
            <p className="text-sm font-semibold text-[#1F1C18] dark:text-[#F0ECE4]">
              {activeLocality.faqQuestion}
            </p>
            <p className="text-sm text-[#5A534A] dark:text-[#BDB5A8] leading-relaxed">
              {activeLocality.faqAnswer}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onOpenBooking(`Measurement Visit in ${activeLocality.name}`)}
              className="px-6 py-3 rounded-md bg-[#C8792A] hover:bg-[#A9621F] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Book Measurement in {activeLocality.name}
            </button>
            <button
              type="button"
              onClick={onStartEstimate}
              className="text-sm font-medium text-[#1F1C18] dark:text-[#F0ECE4] hover:text-[#9A5616] dark:hover:text-[#E29A52] underline underline-offset-4 cursor-pointer"
            >
              Check {activeLocality.pincodeExample} in Estimator →
            </button>
          </div>
        </div>

        {/* Verified Workshop & Showroom Address Card (NAP Consistency) */}
        <aside className="lg:col-span-5 bg-[#1F1C18] text-[#FAF8F3] rounded-md p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#E8B178] mb-2">
              Verified Registered Workshop &amp; Showroom
            </p>
            <h2 className="font-serif text-3xl font-semibold">Visit Shreeji&apos;s Wood</h2>
          </div>

          <div className="space-y-4 text-sm text-[#D4CCC0]">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#E8B178] shrink-0 mt-1" aria-hidden="true" />
              <div>
                <p className="font-semibold text-white">Dargah Rd / Kasheli, Bhiwandi</p>
                <p className="mt-1 leading-relaxed">{BUSINESS_FACTS.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#E8B178] shrink-0 mt-1" aria-hidden="true" />
              <div>
                <p className="font-semibold text-white">Direct Contact ({BUSINESS_FACTS.contactPerson})</p>
                <p className="mt-1 font-mono">
                  <a href={`tel:${BUSINESS_FACTS.primaryPhoneRaw}`} className="hover:text-[#E8B178]">
                    {BUSINESS_FACTS.primaryPhone}
                  </a>{' '}
                  (WhatsApp &amp; Calls)
                </p>
                <p className="font-mono text-xs text-[#ABA396] mt-0.5">
                  Alternate: {BUSINESS_FACTS.secondaryPhone}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#E8B178] shrink-0 mt-1" aria-hidden="true" />
              <div>
                <p className="font-semibold text-white">Workshop &amp; Callback Hours</p>
                <p className="mt-1">{BUSINESS_FACTS.hours}</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/15 text-xs text-[#BDB4A7] space-y-2">
            <p className="font-medium text-white">Entity Clarification:</p>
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
