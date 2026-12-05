import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, MessageCircle, Printer } from 'lucide-react';
import { WoodSpeciesId } from '../data/catalog';
import {
  ADDON_OPTIONS,
  AddonId,
  buildWhatsAppLink,
  calculateEstimate,
  ESTIMATOR_CATEGORIES,
  EstimatorCategoryId,
  FINISH_COSTS,
  FinishId,
  formatINR,
  validateLeadContact,
  WOOD_MULTIPLIERS,
} from '../utils/estimator';
import { saveEnquiryRecord, SubmittedEnquiry } from '../utils/filters';
import { BrandLogo } from './BrandLogo';

interface EstimatorPageProps {
  initialCategory?: EstimatorCategoryId;
  initialWood?: WoodSpeciesId;
  initialFinish?: FinishId;
  initialLengthFt?: number;
  initialDepthFt?: number;
  onEnquirySaved: (enquiry: SubmittedEnquiry) => void;
  onOpenBooking: (context?: string) => void;
}

const STEPS = [
  { id: 1, label: 'Category' },
  { id: 2, label: 'Space & Pincode' },
  { id: 3, label: 'Timber & Finish' },
  { id: 4, label: 'Save Estimate' },
] as const;

export function EstimatorPage({
  initialCategory = 'sofa',
  initialWood,
  initialFinish,
  initialLengthFt,
  initialDepthFt,
  onEnquirySaved,
  onOpenBooking,
}: EstimatorPageProps) {
  const defaultCat =
    ESTIMATOR_CATEGORIES.find((c) => c.id === initialCategory) ?? ESTIMATOR_CATEGORIES[0];

  const [step, setStep] = useState<number>(
    initialWood || initialFinish ? 3 : initialLengthFt || initialDepthFt ? 2 : 1
  );
  const [category, setCategory] = useState<EstimatorCategoryId>(defaultCat.id);
  const [lengthFt, setLengthFt] = useState<number>(initialLengthFt ?? defaultCat.defaultLengthFt);
  const [depthOrHeightFt, setDepthOrHeightFt] = useState<number>(
    initialDepthFt ?? defaultCat.defaultDepthFt
  );
  const [pincode, setPincode] = useState<string>('421302');
  const [wood, setWood] = useState<WoodSpeciesId>(initialWood ?? 'sheesham');
  const [finish, setFinish] = useState<FinishId>(initialFinish ?? 'matte-melamine');
  const [addons, setAddons] = useState<AddonId[]>([]);

  // Step 4 contact capture
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [channel, setChannel] = useState<'whatsapp' | 'callback'>('whatsapp');
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; phone?: string; consent?: string }>({});
  const [submittedRecord, setSubmittedRecord] = useState<SubmittedEnquiry | null>(null);

  const activeCategoryConfig =
    ESTIMATOR_CATEGORIES.find((c) => c.id === category) ?? ESTIMATOR_CATEGORIES[0];

  const estimate = useMemo(
    () =>
      calculateEstimate({
        category,
        lengthFt,
        depthOrHeightFt,
        wood,
        finish,
        addons,
        pincode,
      }),
    [category, lengthFt, depthOrHeightFt, wood, finish, addons, pincode]
  );

  const handleSelectCategory = (nextCat: EstimatorCategoryId) => {
    const cfg = ESTIMATOR_CATEGORIES.find((c) => c.id === nextCat) ?? ESTIMATOR_CATEGORIES[0];
    setCategory(cfg.id);
    setLengthFt(cfg.defaultLengthFt);
    setDepthOrHeightFt(cfg.defaultDepthFt);
    setSubmittedRecord(null);
  };

  const toggleAddon = (id: AddonId) => {
    setAddons((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateLeadContact({ name, phone, pincode, consent });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});

    const summary = `${activeCategoryConfig.label} (${lengthFt}×${depthOrHeightFt} ft) · ${
      WOOD_MULTIPLIERS[wood].label
    } · Est. ${formatINR(estimate.minPrice)} – ${formatINR(estimate.maxPrice)}`;

    const saved = saveEnquiryRecord({
      channel: 'Budget Estimator',
      name: name.trim(),
      phone: phone.trim(),
      localityOrPincode: `${estimate.serviceability.zoneName} (${pincode})`,
      summary,
      preferredSlot: channel === 'callback' ? '2-Hour Callback Requested' : 'WhatsApp Estimate',
    });

    setSubmittedRecord(saved);
    onEnquirySaved(saved);
  };

  const whatsappSummaryUrl = buildWhatsAppLink(
    `Namaste Ramesh ji, I used Shreeji's Wood Budget Estimator:\n` +
      `• Item: ${activeCategoryConfig.label} (${lengthFt} ft × ${depthOrHeightFt} ft)\n` +
      `• Timber: ${WOOD_MULTIPLIERS[wood].label}\n` +
      `• Finish: ${FINISH_COSTS[finish].label}\n` +
      `• Pincode: ${pincode} (${estimate.serviceability.zoneName})\n` +
      `• Shown Range: ${formatINR(estimate.minPrice)} – ${formatINR(estimate.maxPrice)}\n` +
      `Can we schedule a free measurement visit?`
  );

  return (
    <div className="pt-24 sm:pt-28 pb-24 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
      <header className="max-w-3xl mb-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#8C6937] dark:text-[#D6B47C] mb-3">
          Transparent Custom Pricing · 60-Second Estimator
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl font-light tracking-[-0.02em] text-[#141210] dark:text-[#F4F1EA] leading-[1.04] mb-4">
          Know your realistic budget{' '}
          <span className="italic text-[#8C6937] dark:text-[#D6B47C]">
            before making a single call.
          </span>
        </h1>
        <p className="text-[15px] text-[#524C44] dark:text-[#BDB5A8] leading-relaxed">
          Select your furniture type, room dimensions, and wood species. Final pricing is locked in
          writing after our free doorstep measurement visit.
        </p>
      </header>

      {/* Stepper Bar */}
      <nav aria-label="Estimator Steps" className="mb-10 border-b border-[#DFD8CB] dark:border-white/10">
        <ol className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {STEPS.map((s) => {
            const isCurrent = step === s.id;
            const isDone = step > s.id;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => setStep(s.id)}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`w-full text-left pb-3.5 border-b-2 transition-colors cursor-pointer flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] ${
                    isCurrent
                      ? 'border-[#8C6937] dark:border-[#D6B47C] text-[#141210] dark:text-[#F4F1EA] font-medium'
                      : isDone
                      ? 'border-[#3F6337] text-[#3F6337] dark:text-[#8EB57E]'
                      : 'border-transparent text-[#736B60] dark:text-[#8E867B] hover:text-[#141210] dark:hover:text-[#F4F1EA]'
                  }`}
                >
                  <span className="tabular-nums">0{s.id}.</span>
                  <span className="truncate">{s.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Main 2-Column Interactive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Interactive Step Panel */}
        <div className="lg:col-span-7 bg-[#FCFBF8] dark:bg-[#151310] border border-[#DFD8CB] dark:border-white/10 rounded-[2px] p-6 sm:p-8">
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-light text-[#141210] dark:text-[#F4F1EA] mb-1">
                  01. What are we crafting for your home?
                </h2>
                <p className="text-sm text-[#5C554C] dark:text-[#ABA396]">
                  Choose a category to load workshop baseline dimensions and build timelines.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" role="radiogroup" aria-label="Furniture category">
                {ESTIMATOR_CATEGORIES.map((cat) => {
                  const selected = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleSelectCategory(cat.id)}
                      className={`text-left p-5 rounded-[2px] border transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#8C6937] dark:border-[#D6B47C] bg-[#8C6937]/[0.06] dark:bg-[#D6B47C]/10'
                          : 'border-[#DFD8CB] dark:border-white/10 hover:border-[#8C6937]/60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <span className="font-serif text-xl font-light text-[#141210] dark:text-[#F4F1EA]">
                          {cat.label}
                        </span>
                        {selected && (
                          <Check className="w-4 h-4 text-[#8C6937] dark:text-[#D6B47C] shrink-0 mt-1" aria-hidden="true" />
                        )}
                      </div>
                      <p className="text-xs text-[#5C554C] dark:text-[#ABA396] mb-3 leading-relaxed">
                        {cat.shortDesc}
                      </p>
                      <p className="font-mono text-xs text-[#8C6937] dark:text-[#D6B47C] tabular-nums">
                        Starts around {formatINR(cat.basePrice)}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[2px] bg-[#141210] dark:bg-[#F4F1EA] hover:bg-[#8C6937] dark:hover:bg-[#D6B47C] text-[#F4F1EA] dark:text-[#141210] text-xs font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
                >
                  <span>Next: Space &amp; Pincode</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-light text-[#141210] dark:text-[#F4F1EA] mb-1">
                  02. Approximate dimensions &amp; delivery pincode
                </h2>
                <p className="text-sm text-[#5C554C] dark:text-[#ABA396]">
                  Rough estimates in feet are fine—we verify exact millimeters on our free site visit.
                </p>
              </div>

              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <label htmlFor="est-length" className="font-medium text-[#141210] dark:text-[#F4F1EA]">
                      Length / Width Span (ft)
                    </label>
                    <span className="font-mono text-base font-medium text-[#8C6937] dark:text-[#D6B47C] tabular-nums">
                      {lengthFt.toFixed(1)} ft
                    </span>
                  </div>
                  <input
                    id="est-length"
                    type="range"
                    min={activeCategoryConfig.minLengthFt}
                    max={activeCategoryConfig.maxLengthFt}
                    step={0.5}
                    value={lengthFt}
                    onChange={(e) => setLengthFt(parseFloat(e.target.value))}
                    className="w-full wood-slider"
                  />
                  <div className="flex justify-between text-xs text-[#736B60] font-mono tabular-nums mt-1">
                    <span>{activeCategoryConfig.minLengthFt} ft</span>
                    <span>{activeCategoryConfig.maxLengthFt} ft</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <label htmlFor="est-depth" className="font-medium text-[#141210] dark:text-[#F4F1EA]">
                      {activeCategoryConfig.depthLabel}
                    </label>
                    <span className="font-mono text-base font-medium text-[#8C6937] dark:text-[#D6B47C] tabular-nums">
                      {depthOrHeightFt.toFixed(1)} ft
                    </span>
                  </div>
                  <input
                    id="est-depth"
                    type="range"
                    min={activeCategoryConfig.minDepthFt}
                    max={activeCategoryConfig.maxDepthFt}
                    step={0.5}
                    value={depthOrHeightFt}
                    onChange={(e) => setDepthOrHeightFt(parseFloat(e.target.value))}
                    className="w-full wood-slider"
                  />
                  <div className="flex justify-between text-xs text-[#736B60] font-mono tabular-nums mt-1">
                    <span>{activeCategoryConfig.minDepthFt} ft</span>
                    <span>{activeCategoryConfig.maxDepthFt} ft</span>
                  </div>
                </div>

                <div className="pt-2">
                  <label
                    htmlFor="est-pincode"
                    className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#6A635A] dark:text-[#9F978C] mb-2"
                  >
                    Delivery Pincode (e.g., 421302 Bhiwandi, 400607 Thane, 421301 Kalyan)
                  </label>
                  <input
                    id="est-pincode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="421302"
                    className="w-full sm:w-56 px-3.5 py-2.5 rounded-[2px] font-mono text-sm bg-[#F4F1EA] dark:bg-[#0E0D0B] border border-[#D8D0C2] dark:border-white/14 text-[#141210] dark:text-[#F4F1EA] focus:outline-none focus:border-[#8C6937] dark:focus:border-[#D6B47C]"
                  />

                  <div
                    aria-live="polite"
                    className={`mt-3 p-4 rounded-[2px] border text-xs space-y-1 ${
                      estimate.serviceability.serviceable
                        ? 'border-[#3F6337]/35 bg-[#3F6337]/[0.06] text-[#2B4725] dark:text-[#A8CFA0]'
                        : 'border-[#8C6937]/40 bg-[#8C6937]/[0.07] text-[#6E4D22] dark:text-[#D6B47C]'
                    }`}
                  >
                    <p className="font-semibold text-sm">{estimate.serviceability.zoneName}</p>
                    <p>{estimate.serviceability.measurementNote}</p>
                    <p>{estimate.serviceability.deliveryNote}</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#5C554C] dark:text-[#ABA396] hover:text-[#141210] dark:hover:text-[#F4F1EA] cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[2px] bg-[#141210] dark:bg-[#F4F1EA] hover:bg-[#8C6937] dark:hover:bg-[#D6B47C] text-[#F4F1EA] dark:text-[#141210] text-xs font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
                >
                  <span>Next: Timber &amp; Finish</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-7">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-light text-[#141210] dark:text-[#F4F1EA] mb-1">
                  03. Timber species, finish &amp; craft options
                </h2>
                <p className="text-sm text-[#5C554C] dark:text-[#ABA396]">
                  We disclose exact species and board grade on every estimate—zero hidden swaps.
                </p>
              </div>

              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6A635A] dark:text-[#9F978C] mb-3">
                  Wood Species
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="radiogroup" aria-label="Select wood species">
                  {(Object.keys(WOOD_MULTIPLIERS) as WoodSpeciesId[]).map((wId) => {
                    const selected = wood === wId;
                    return (
                      <button
                        key={wId}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setWood(wId)}
                        className={`text-left p-4 rounded-[2px] border transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#8C6937] dark:border-[#D6B47C] bg-[#8C6937]/[0.07] dark:bg-[#D6B47C]/12'
                            : 'border-[#DFD8CB] dark:border-white/10 hover:border-[#8C6937]/60'
                        }`}
                      >
                        <p className="text-sm font-medium text-[#141210] dark:text-[#F4F1EA] mb-1">
                          {WOOD_MULTIPLIERS[wId].label}
                        </p>
                        <p className="text-xs text-[#6A635A] dark:text-[#ABA396]">
                          {wId === 'burma-teak'
                            ? '+34% · Premier monsoon resistance'
                            : wId === 'sheesham'
                            ? 'Baseline · Dense solid hardwood'
                            : 'Best for flat tall panels'}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="est-finish"
                  className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#6A635A] dark:text-[#9F978C] mb-2"
                >
                  Surface Finish &amp; Polish
                </label>
                <select
                  id="est-finish"
                  value={finish}
                  onChange={(e) => setFinish(e.target.value as FinishId)}
                  className="w-full px-3.5 py-2.5 rounded-[2px] text-sm bg-[#F4F1EA] dark:bg-[#0E0D0B] border border-[#D8D0C2] dark:border-white/14 text-[#141210] dark:text-[#F4F1EA] focus:outline-none focus:border-[#8C6937] dark:focus:border-[#D6B47C]"
                >
                  {(Object.keys(FINISH_COSTS) as FinishId[]).map((fId) => (
                    <option key={fId} value={fId}>
                      {FINISH_COSTS[fId].label}
                      {FINISH_COSTS[fId].surcharge > 0
                        ? ` (+${formatINR(FINISH_COSTS[fId].surcharge)})`
                        : ' (Included)'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6A635A] dark:text-[#9F978C] mb-3">
                  Optional Craft Upgrades
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(Object.keys(ADDON_OPTIONS) as AddonId[]).map((aId) => {
                    const checked = addons.includes(aId);
                    const opt = ADDON_OPTIONS[aId];
                    return (
                      <label
                        key={aId}
                        className={`flex items-start gap-3 p-3.5 rounded-[2px] border cursor-pointer transition-colors ${
                          checked
                            ? 'border-[#8C6937] dark:border-[#D6B47C] bg-[#8C6937]/[0.06] dark:bg-[#D6B47C]/10'
                            : 'border-[#DFD8CB] dark:border-white/10'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddon(aId)}
                          className="mt-1 accent-[#8C6937] w-4 h-4"
                        />
                        <div className="text-xs">
                          <span className="block font-medium text-[#141210] dark:text-[#F4F1EA]">
                            {opt.label}
                          </span>
                          <span className="font-mono text-[#6A635A] dark:text-[#ABA396] tabular-nums">
                            +{formatINR(opt.price)}
                          </span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#5C554C] dark:text-[#ABA396] hover:text-[#141210] dark:hover:text-[#F4F1EA] cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-[2px] bg-[#141210] dark:bg-[#F4F1EA] hover:bg-[#8C6937] dark:hover:bg-[#D6B47C] text-[#F4F1EA] dark:text-[#141210] text-xs font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
                >
                  <span>Next: Save &amp; Lock Quote</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              {submittedRecord ? (
                <div className="space-y-5 py-2" role="status" aria-live="polite">
                  <div className="flex items-center gap-3 text-[#3F6337] dark:text-[#8EB57E]">
                    <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
                    <h2 className="font-serif text-3xl font-light text-[#141210] dark:text-[#F4F1EA]">
                      Estimate Saved · Ref {submittedRecord.id}
                    </h2>
                  </div>

                  <p className="text-sm text-[#524C44] dark:text-[#C4BCB0] leading-relaxed">
                    Thank you, <strong className="font-medium text-[#141210] dark:text-[#F4F1EA]">{submittedRecord.name}</strong>. Your custom estimate for{' '}
                    <strong className="font-medium text-[#141210] dark:text-[#F4F1EA]">{submittedRecord.summary}</strong> has been logged for Ramesh Patel&apos;s
                    Kasheli workshop desk.
                  </p>

                  <div className="p-4 rounded-[2px] bg-[#F4F1EA] dark:bg-[#0E0D0B] border border-[#DFD8CB] dark:border-white/10 text-xs space-y-1.5">
                    <p>
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#736B60] dark:text-[#9F978C]">Service Zone: </span>
                      <strong>{submittedRecord.localityOrPincode}</strong>
                    </p>
                    <p>
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#736B60] dark:text-[#9F978C]">Response SLA: </span>
                      Within 2 hours (10:00 AM – 8:00 PM IST)
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <a
                      href={whatsappSummaryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-[2px] bg-[#1F6B3E] hover:bg-[#185631] text-white text-xs font-semibold uppercase tracking-[0.08em] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Send Summary on WhatsApp Now</span>
                    </a>

                    <button
                      type="button"
                      onClick={() =>
                        onOpenBooking(`Measurement Visit for ${submittedRecord.summary}`)
                      }
                      className="px-5 py-3 rounded-[2px] border border-[#D4CBB9] dark:border-white/15 font-mono text-[11px] uppercase tracking-[0.1em] cursor-pointer"
                    >
                      Pick Measurement Slot
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div>
                    <h2 className="font-serif text-2xl sm:text-3xl font-light text-[#141210] dark:text-[#F4F1EA] mb-1">
                      04. Save your estimate &amp; request exact measurement
                    </h2>
                    <p className="text-sm text-[#5C554C] dark:text-[#ABA396]">
                      No spam calls. Ramesh Patel&apos;s team replies within 2 hours (10 AM – 8 PM).
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="est-name"
                        className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#6A635A] dark:text-[#9F978C] mb-1.5"
                      >
                        Your Full Name
                      </label>
                      <input
                        id="est-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., Priya Kulkarni"
                        aria-invalid={Boolean(errors.name)}
                        className="w-full px-3.5 py-2.5 rounded-[2px] text-sm bg-[#F4F1EA] dark:bg-[#0E0D0B] border border-[#D8D0C2] dark:border-white/14 focus:outline-none focus:border-[#8C6937] dark:focus:border-[#D6B47C]"
                      />
                      {errors.name && (
                        <p role="alert" className="text-xs text-[#B42318] dark:text-[#F97066] mt-1">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="est-phone"
                        className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#6A635A] dark:text-[#9F978C] mb-1.5"
                      >
                        Mobile / WhatsApp Number
                      </label>
                      <input
                        id="est-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        aria-invalid={Boolean(errors.phone)}
                        className="w-full px-3.5 py-2.5 rounded-[2px] font-mono text-sm bg-[#F4F1EA] dark:bg-[#0E0D0B] border border-[#D8D0C2] dark:border-white/14 focus:outline-none focus:border-[#8C6937] dark:focus:border-[#D6B47C]"
                      />
                      {errors.phone && (
                        <p role="alert" className="text-xs text-[#B42318] dark:text-[#F97066] mt-1">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <fieldset>
                    <legend className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#6A635A] dark:text-[#9F978C] mb-2">
                      Preferred Follow-Up Channel
                    </legend>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setChannel('whatsapp')}
                        aria-pressed={channel === 'whatsapp'}
                        className={`py-2.5 px-3 font-mono text-[11px] uppercase tracking-[0.08em] rounded-[2px] border cursor-pointer transition-colors ${
                          channel === 'whatsapp'
                            ? 'border-[#8C6937] dark:border-[#D6B47C] bg-[#8C6937]/10 dark:bg-[#D6B47C]/12 text-[#8C6937] dark:text-[#D6B47C]'
                            : 'border-[#DFD8CB] dark:border-white/12 text-[#5C554C] dark:text-[#ABA396]'
                        }`}
                      >
                        Send via WhatsApp
                      </button>
                      <button
                        type="button"
                        onClick={() => setChannel('callback')}
                        aria-pressed={channel === 'callback'}
                        className={`py-2.5 px-3 font-mono text-[11px] uppercase tracking-[0.08em] rounded-[2px] border cursor-pointer transition-colors ${
                          channel === 'callback'
                            ? 'border-[#8C6937] dark:border-[#D6B47C] bg-[#8C6937]/10 dark:bg-[#D6B47C]/12 text-[#8C6937] dark:text-[#D6B47C]'
                            : 'border-[#DFD8CB] dark:border-white/12 text-[#5C554C] dark:text-[#ABA396]'
                        }`}
                      >
                        Call Me Within 2 Hours
                      </button>
                    </div>
                  </fieldset>

                  {/* DPDP Act 2023 Unchecked-By-Default Explicit Consent */}
                  <div>
                    <label className="flex items-start gap-2.5 text-xs text-[#5C554C] dark:text-[#ABA396] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                        className="mt-0.5 accent-[#8C6937] w-4 h-4 shrink-0"
                      />
                      <span>
                        I agree to receive a call or WhatsApp message from Shreeji&apos;s Wood
                        strictly regarding this custom furniture estimate (DPDP Act 2023 compliant;
                        we never share your number with third-party directories).
                      </span>
                    </label>
                    {errors.consent && (
                      <p role="alert" className="text-xs text-[#B42318] dark:text-[#F97066] mt-1">
                        {errors.consent}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#5C554C] dark:text-[#ABA396] hover:text-[#141210] dark:hover:text-[#F4F1EA] cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Back</span>
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-3.5 rounded-[2px] bg-[#141210] dark:bg-[#F4F1EA] hover:bg-[#8C6937] dark:hover:bg-[#D6B47C] text-[#F4F1EA] dark:text-[#141210] text-xs font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
                    >
                      Save Estimate &amp; Request Quote
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Right Sticky Transparent Estimate Ledger */}
        <aside
          aria-label="Live Budget Estimate Summary"
          className="lg:col-span-5 lg:sticky lg:top-24 bg-[#141210] border border-white/12 text-[#F4F1EA] rounded-[2px] p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
            <BrandLogo variant="lockup" size="sm" tone="light" />
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#D6B47C]">
              Workshop Ledger
            </span>
          </div>

          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D6B47C] mb-2">
              Live Workshop Estimate Range
            </p>
            <p
              aria-live="polite"
              data-testid="estimator-price-range"
              className="font-mono text-3xl sm:text-4xl font-medium tracking-tight tabular-nums text-[#F4F1EA]"
            >
              {formatINR(estimate.minPrice)} – {formatINR(estimate.maxPrice)}
            </p>
            <p className="text-xs text-[#C6BEB2] mt-2 tabular-nums">
              Typical build &amp; polish time: {estimate.minDays} – {estimate.maxDays} days
            </p>
          </div>

          <div className="border-t border-white/12 pt-5 space-y-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D6B47C]">
              Itemized Cost Drivers
            </p>
            <dl className="space-y-2.5 text-sm">
              {estimate.breakdown.map((row) => (
                <div key={row.label} className="flex items-baseline justify-between gap-4">
                  <dt className="text-[#CFC7BA]">{row.label}</dt>
                  <dd className="font-mono tabular-nums text-[#F4F1EA] shrink-0">
                    {row.amount >= 0 ? formatINR(row.amount) : `-${formatINR(Math.abs(row.amount))}`}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="border-t border-white/12 pt-5 space-y-2 text-xs text-[#C6BEB2]">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#F4F1EA]">
              Included at zero extra surprise:
            </p>
            <ul className="space-y-1.5 list-disc pl-4">
              <li>Raw sanded wood inspection before polish at Kasheli workshop</li>
              <li>Written 5-year structural frame warranty card</li>
              <li>{estimate.serviceability.measurementNote}</li>
              <li>Line-by-line wood &amp; hardware specification on final GST quote</li>
            </ul>
          </div>

          <div className="pt-2 space-y-2.5 print:hidden">
            <a
              href={whatsappSummaryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-[2px] bg-[#1F6B3E] hover:bg-[#185631] text-xs font-semibold uppercase tracking-[0.08em] text-white transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Discuss This Range on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => window.print()}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-[2px] border border-white/18 hover:border-[#D6B47C] font-mono text-[11px] uppercase tracking-[0.1em] text-[#EAE4DA] hover:text-[#D6B47C] transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print / Save Architectural Quote Sheet</span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
