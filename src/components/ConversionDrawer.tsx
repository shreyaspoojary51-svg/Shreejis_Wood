import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, MessageCircle, PhoneCall, X } from 'lucide-react';
import { BUSINESS_FACTS } from '../data/catalog';
import { buildWhatsAppLink, validateLeadContact } from '../utils/estimator';
import { saveEnquiryRecord, SubmittedEnquiry } from '../utils/filters';
import { BrandLogo } from './BrandLogo';

interface ConversionDrawerProps {
  open: boolean;
  initialContext: string;
  onClose: () => void;
  onEnquirySaved: (enquiry: SubmittedEnquiry) => void;
}

type DrawerTab = 'measurement' | 'callback' | 'whatsapp';

export function ConversionDrawer({
  open,
  initialContext,
  onClose,
  onEnquirySaved,
}: ConversionDrawerProps) {
  const [tab, setTab] = useState<DrawerTab>('measurement');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [locality, setLocality] = useState('Thane West');
  const [preferredDay, setPreferredDay] = useState('This Weekend (11 AM – 2 PM)');
  const [notes, setNotes] = useState(initialContext);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; phone?: string; consent?: string }>({});
  const [submitted, setSubmitted] = useState<SubmittedEnquiry | null>(null);

  useEffect(() => {
    setNotes(initialContext);
    setSubmitted(null);
    setErrors({});
  }, [initialContext, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateLeadContact({ name, phone, consent });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});

    const saved = saveEnquiryRecord({
      channel: tab === 'measurement' ? 'Measurement Booking' : '2-Hour Callback',
      name: name.trim(),
      phone: phone.trim(),
      localityOrPincode: locality,
      summary: notes.trim() || 'Custom Solid Wood Furniture Consultation',
      preferredSlot: tab === 'measurement' ? preferredDay : 'Within 2 Hours (10 AM – 8 PM)',
    });

    setSubmitted(saved);
    onEnquirySaved(saved);
  };

  const whatsappDirect = buildWhatsAppLink(
    `Namaste Ramesh ji, I am enquiring from Shreeji's Wood website regarding: ${
      notes.trim() || 'Custom Solid Wood Furniture'
    }. Locality: ${locality}.`
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="conversion-drawer-title"
      className="fixed inset-0 z-50 bg-[#0E0D0B]/74 backdrop-blur-sm flex justify-end"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-[#F4F1EA] dark:bg-[#12100E] text-[#141210] dark:text-[#F4F1EA] h-full flex flex-col border-l border-[#DFD8CB] dark:border-white/12 shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#DFD8CB] dark:border-white/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo variant="mark" size="sm" tone="auto" />
            <div className="min-w-0">
              <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#8C6937] dark:text-[#D6B47C]">
                Direct to Kasheli Workshop
              </p>
              <h2
                id="conversion-drawer-title"
                className="font-serif text-2xl font-light tracking-[-0.015em] leading-tight mt-0.5"
              >
                Connect With Ramesh Patel&apos;s Team
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking panel"
            className="w-10 h-10 inline-flex items-center justify-center rounded-[2px] hover:bg-[#EAE4D8] dark:hover:bg-white/10 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Channel Switcher Tabs */}
        <div
          role="tablist"
          aria-label="Enquiry channels"
          className="px-6 pt-4 pb-3 border-b border-[#DFD8CB] dark:border-white/10 grid grid-cols-3 gap-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'measurement'}
            onClick={() => {
              setTab('measurement');
              setSubmitted(null);
            }}
            className={`py-2.5 px-2 font-mono text-[11px] uppercase tracking-[0.08em] rounded-[2px] flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              tab === 'measurement'
                ? 'bg-[#141210] text-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#141210] font-medium'
                : 'bg-[#EBE6DC] dark:bg-[#1B1815] text-[#5C554C] dark:text-[#ABA396] hover:text-[#141210] dark:hover:text-[#F4F1EA]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Measurement</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'callback'}
            onClick={() => {
              setTab('callback');
              setSubmitted(null);
            }}
            className={`py-2.5 px-2 font-mono text-[11px] uppercase tracking-[0.08em] rounded-[2px] flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              tab === 'callback'
                ? 'bg-[#141210] text-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#141210] font-medium'
                : 'bg-[#EBE6DC] dark:bg-[#1B1815] text-[#5C554C] dark:text-[#ABA396] hover:text-[#141210] dark:hover:text-[#F4F1EA]'
            }`}
          >
            <PhoneCall className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>2-Hr Call</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'whatsapp'}
            onClick={() => {
              setTab('whatsapp');
              setSubmitted(null);
            }}
            className={`py-2.5 px-2 font-mono text-[11px] uppercase tracking-[0.08em] rounded-[2px] flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              tab === 'whatsapp'
                ? 'bg-[#1F6B3E] text-white font-medium'
                : 'bg-[#EBE6DC] dark:bg-[#1B1815] text-[#5C554C] dark:text-[#ABA396] hover:text-[#141210] dark:hover:text-[#F4F1EA]'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>WhatsApp</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {tab === 'whatsapp' ? (
            <div className="space-y-5">
              <p className="text-sm text-[#524C44] dark:text-[#BDB5A8] leading-relaxed">
                Prefer WhatsApp? Message <strong className="font-medium text-[#141210] dark:text-[#F4F1EA]">{BUSINESS_FACTS.contactPerson}</strong> directly
                with your room photos or rough sketch. Your enquiry context is pre-filled below.
              </p>

              <div className="p-4 rounded-[2px] bg-[#FCFBF8] dark:bg-[#181512] border border-[#DFD8CB] dark:border-white/10 space-y-2 text-xs">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8C6937] dark:text-[#D6B47C]">
                  Pre-filled Message Preview
                </p>
                <p className="text-[#524C44] dark:text-[#C4BCB0] leading-relaxed">
                  &ldquo;Namaste Ramesh ji, I am enquiring from Shreeji&apos;s Wood website
                  regarding: {notes.trim() || 'Custom Solid Wood Furniture'}. Locality: {locality}
                  .&rdquo;
                </p>
              </div>

              <div>
                <label htmlFor="wa-locality" className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#6A635A] dark:text-[#9F978C] mb-1.5">
                  Your Locality
                </label>
                <select
                  id="wa-locality"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-[2px] text-sm bg-[#FCFBF8] dark:bg-[#181512] border border-[#D8D0C2] dark:border-white/14 focus:outline-none focus:border-[#8C6937] dark:focus:border-[#D6B47C]"
                >
                  <option>Bhiwandi / Kasheli / Kalher</option>
                  <option>Thane West</option>
                  <option>Kalyan / Dombivli</option>
                  <option>Mira Road</option>
                  <option>Mumbai Suburbs</option>
                </select>
              </div>

              <a
                href={whatsappDirect}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-[2px] bg-[#1F6B3E] hover:bg-[#185631] text-white text-xs font-semibold uppercase tracking-[0.08em] transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Open WhatsApp ({BUSINESS_FACTS.primaryPhone})</span>
              </a>

              <p className="text-xs text-[#6A635A] dark:text-[#9F978C]">
                Hours: {BUSINESS_FACTS.hours} · Alternate phone: {BUSINESS_FACTS.secondaryPhone}
              </p>
            </div>
          ) : submitted ? (
            <div className="space-y-5 py-4" role="status" aria-live="polite">
              <div className="flex items-center gap-2.5 text-[#3F6337] dark:text-[#8EB57E]">
                <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                <h3 className="font-serif text-3xl font-light text-[#141210] dark:text-[#F4F1EA]">
                  Request Confirmed · {submitted.id}
                </h3>
              </div>
              <p className="text-sm text-[#524C44] dark:text-[#C4BCB0] leading-relaxed">
                Thank you, <strong className="font-medium text-[#141210] dark:text-[#F4F1EA]">{submitted.name}</strong>. Your{' '}
                <strong className="font-medium text-[#141210] dark:text-[#F4F1EA]">{submitted.channel.toLowerCase()}</strong> for{' '}
                <strong className="font-medium text-[#141210] dark:text-[#F4F1EA]">{submitted.localityOrPincode}</strong> ({submitted.preferredSlot}) has been
                logged.
              </p>
              <div className="p-4 rounded-[2px] bg-[#FCFBF8] dark:bg-[#181512] border border-[#DFD8CB] dark:border-white/10 text-xs space-y-1.5">
                <p>
                  <span className="font-mono uppercase text-[10px] tracking-[0.12em] text-[#736B60] dark:text-[#9F978C]">Requirement: </span>
                  {submitted.summary}
                </p>
                <p>
                  <span className="font-mono uppercase text-[10px] tracking-[0.12em] text-[#736B60] dark:text-[#9F978C]">Workshop Contact: </span>
                  {BUSINESS_FACTS.contactPerson} · {BUSINESS_FACTS.primaryPhone}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href={whatsappDirect}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[2px] bg-[#1F6B3E] hover:bg-[#185631] text-white text-xs font-semibold uppercase tracking-[0.06em]"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Share Room Photo on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-[2px] border border-[#D8D0C2] dark:border-white/15 text-xs font-mono uppercase tracking-[0.1em] cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <p className="text-sm text-[#524C44] dark:text-[#BDB5A8] leading-relaxed">
                {tab === 'measurement'
                  ? 'Our carpenter visits your home across Bhiwandi, Thane, Kalyan, or Mira Road with physical Sheesham & Teak polish blocks—at zero cost or obligation.'
                  : 'Enter your mobile number and Ramesh Patel’s team will call you within 2 hours during working hours (10:00 AM – 8:00 PM).'}
              </p>

              <div>
                <label htmlFor="drawer-name" className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#6A635A] dark:text-[#9F978C] mb-1.5">
                  Your Name
                </label>
                <input
                  id="drawer-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-3.5 py-2.5 rounded-[2px] text-sm bg-[#FCFBF8] dark:bg-[#181512] border border-[#D8D0C2] dark:border-white/14 focus:outline-none focus:border-[#8C6937] dark:focus:border-[#D6B47C]"
                />
                {errors.name && (
                  <p role="alert" className="text-xs text-[#B42318] dark:text-[#F97066] mt-1">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="drawer-phone" className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#6A635A] dark:text-[#9F978C] mb-1.5">
                  Mobile / WhatsApp Number
                </label>
                <input
                  id="drawer-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="w-full px-3.5 py-2.5 rounded-[2px] font-mono text-sm bg-[#FCFBF8] dark:bg-[#181512] border border-[#D8D0C2] dark:border-white/14 focus:outline-none focus:border-[#8C6937] dark:focus:border-[#D6B47C]"
                />
                {errors.phone && (
                  <p role="alert" className="text-xs text-[#B42318] dark:text-[#F97066] mt-1">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="drawer-locality" className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#6A635A] dark:text-[#9F978C] mb-1.5">
                    Locality
                  </label>
                  <select
                    id="drawer-locality"
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-[2px] text-sm bg-[#FCFBF8] dark:bg-[#181512] border border-[#D8D0C2] dark:border-white/14 focus:outline-none focus:border-[#8C6937] dark:focus:border-[#D6B47C]"
                  >
                    <option>Bhiwandi / Kasheli</option>
                    <option>Kalher</option>
                    <option>Thane West</option>
                    <option>Kalyan / Dombivli</option>
                    <option>Mira Road</option>
                    <option>Mumbai Suburbs</option>
                  </select>
                </div>

                {tab === 'measurement' && (
                  <div>
                    <label htmlFor="drawer-slot" className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#6A635A] dark:text-[#9F978C] mb-1.5">
                      Preferred Visit Slot
                    </label>
                    <select
                      id="drawer-slot"
                      value={preferredDay}
                      onChange={(e) => setPreferredDay(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-[2px] text-sm bg-[#FCFBF8] dark:bg-[#181512] border border-[#D8D0C2] dark:border-white/14 focus:outline-none focus:border-[#8C6937] dark:focus:border-[#D6B47C]"
                    >
                      <option>Tomorrow (11 AM – 2 PM)</option>
                      <option>Tomorrow (4 PM – 7 PM)</option>
                      <option>This Weekend (11 AM – 2 PM)</option>
                      <option>This Weekend (4 PM – 7 PM)</option>
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="drawer-notes" className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#6A635A] dark:text-[#9F978C] mb-1.5">
                  What are you planning to build or polish?
                </label>
                <textarea
                  id="drawer-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Solid Sheesham king bed + TV unit for 2BHK in Thane"
                  className="w-full px-3.5 py-2.5 rounded-[2px] text-sm bg-[#FCFBF8] dark:bg-[#181512] border border-[#D8D0C2] dark:border-white/14 focus:outline-none focus:border-[#8C6937] dark:focus:border-[#D6B47C]"
                />
              </div>

              <div>
                <label className="flex items-start gap-2.5 text-xs text-[#5C554C] dark:text-[#ABA396] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 accent-[#8C6937] w-4 h-4 shrink-0"
                  />
                  <span>
                    I consent to Shreeji&apos;s Wood calling or messaging me on WhatsApp regarding
                    this furniture enquiry (DPDP Act 2023).
                  </span>
                </label>
                {errors.consent && (
                  <p role="alert" className="text-xs text-[#B42318] dark:text-[#F97066] mt-1">
                    {errors.consent}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-[2px] bg-[#141210] dark:bg-[#F4F1EA] hover:bg-[#8C6937] dark:hover:bg-[#D6B47C] text-[#F4F1EA] dark:text-[#141210] text-xs font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
              >
                {tab === 'measurement'
                  ? 'Confirm Free Measurement Slot'
                  : 'Request 2-Hour Callback'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
