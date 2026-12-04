import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, MessageCircle, PhoneCall, X } from 'lucide-react';
import { BUSINESS_FACTS } from '../data/catalog';
import { buildWhatsAppLink, validateLeadContact } from '../utils/estimator';
import { saveEnquiryRecord, SubmittedEnquiry } from '../utils/filters';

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
      className="fixed inset-0 z-50 bg-[#161411]/70 backdrop-blur-sm flex justify-end"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-[#FAF8F3] dark:bg-[#181512] text-[#1F1C18] dark:text-[#F0ECE4] h-full flex flex-col border-l border-[#E5DDD0] dark:border-[#2E2A24] shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E5DDD0] dark:border-[#2E2A24] flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#9A5616] dark:text-[#E29A52]">
              Shreeji&apos;s Wood · Direct to Kasheli Workshop
            </p>
            <h2 id="conversion-drawer-title" className="font-serif text-2xl font-semibold">
              Connect With Ramesh Patel&apos;s Team
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking panel"
            className="w-10 h-10 inline-flex items-center justify-center rounded-md hover:bg-[#EFE8DC] dark:hover:bg-[#26221C] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Channel Switcher Tabs */}
        <div
          role="tablist"
          aria-label="Enquiry channels"
          className="px-6 pt-4 pb-3 border-b border-[#E5DDD0] dark:border-[#2E2A24] grid grid-cols-3 gap-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'measurement'}
            onClick={() => {
              setTab('measurement');
              setSubmitted(null);
            }}
            className={`py-2 px-2 text-xs font-medium rounded-md flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              tab === 'measurement'
                ? 'bg-[#1F1C18] text-white dark:bg-[#C8792A]'
                : 'bg-[#F2EDE4] dark:bg-[#24201B] text-[#5A534A] dark:text-[#ABA396]'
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
            className={`py-2 px-2 text-xs font-medium rounded-md flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              tab === 'callback'
                ? 'bg-[#1F1C18] text-white dark:bg-[#C8792A]'
                : 'bg-[#F2EDE4] dark:bg-[#24201B] text-[#5A534A] dark:text-[#ABA396]'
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
            className={`py-2 px-2 text-xs font-medium rounded-md flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              tab === 'whatsapp'
                ? 'bg-[#257B46] text-white'
                : 'bg-[#F2EDE4] dark:bg-[#24201B] text-[#5A534A] dark:text-[#ABA396]'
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
              <p className="text-sm text-[#4E4840] dark:text-[#C4BCB0] leading-relaxed">
                Prefer WhatsApp? Message <strong>{BUSINESS_FACTS.contactPerson}</strong> directly
                with your room photos or rough sketch. Your enquiry context is pre-filled below.
              </p>

              <div className="p-4 rounded-md bg-white dark:bg-[#201D19] border border-[#E5DDD0] dark:border-[#2E2A24] space-y-2 text-xs">
                <p className="font-semibold text-[#1F1C18] dark:text-[#F0ECE4]">
                  Pre-filled Message Preview
                </p>
                <p className="text-[#5A534A] dark:text-[#ABA396] leading-relaxed">
                  &ldquo;Namaste Ramesh ji, I am enquiring from Shreeji&apos;s Wood website
                  regarding: {notes.trim() || 'Custom Solid Wood Furniture'}. Locality: {locality}
                  .&rdquo;
                </p>
              </div>

              <div>
                <label htmlFor="wa-locality" className="block text-xs font-medium mb-1">
                  Your Locality
                </label>
                <select
                  id="wa-locality"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md text-sm bg-white dark:bg-[#201D19] border border-[#DFD6C7] dark:border-[#342F28]"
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
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-md bg-[#257B46] hover:bg-[#1D6338] text-white text-sm font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Open WhatsApp ({BUSINESS_FACTS.primaryPhone})</span>
              </a>

              <p className="text-xs text-[#6B6257] dark:text-[#ABA396]">
                Hours: {BUSINESS_FACTS.hours} · Alternate phone: {BUSINESS_FACTS.secondaryPhone}
              </p>
            </div>
          ) : submitted ? (
            <div className="space-y-5 py-4" role="status" aria-live="polite">
              <div className="flex items-center gap-2.5 text-[#4D6B42] dark:text-[#8EB57E]">
                <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
                <h3 className="font-serif text-3xl font-semibold text-[#1F1C18] dark:text-[#F0ECE4]">
                  Request Confirmed · {submitted.id}
                </h3>
              </div>
              <p className="text-sm text-[#4E4840] dark:text-[#C4BCB0] leading-relaxed">
                Thank you, <strong>{submitted.name}</strong>. Your{' '}
                <strong>{submitted.channel.toLowerCase()}</strong> for{' '}
                <strong>{submitted.localityOrPincode}</strong> ({submitted.preferredSlot}) has been
                logged.
              </p>
              <div className="p-4 rounded-md bg-white dark:bg-[#201D19] border border-[#E5DDD0] dark:border-[#2E2A24] text-xs space-y-1">
                <p>
                  <strong>Requirement:</strong> {submitted.summary}
                </p>
                <p>
                  <strong>Workshop Contact:</strong> {BUSINESS_FACTS.contactPerson} ·{' '}
                  {BUSINESS_FACTS.primaryPhone}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href={whatsappDirect}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#257B46] text-white text-xs font-semibold"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Share Room Photo on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-md border border-[#DFD6C7] dark:border-[#342F28] text-xs font-medium cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <p className="text-sm text-[#4E4840] dark:text-[#C4BCB0] leading-relaxed">
                {tab === 'measurement'
                  ? 'Our carpenter visits your home across Bhiwandi, Thane, Kalyan, or Mira Road with physical Sheesham & Teak polish blocks—at zero cost or obligation.'
                  : 'Enter your mobile number and Ramesh Patel’s team will call you within 2 hours during working hours (10:00 AM – 8:00 PM).'}
              </p>

              <div>
                <label htmlFor="drawer-name" className="block text-xs font-medium mb-1">
                  Your Name
                </label>
                <input
                  id="drawer-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-3.5 py-2.5 rounded-md text-sm bg-white dark:bg-[#201D19] border border-[#DFD6C7] dark:border-[#342F28]"
                />
                {errors.name && (
                  <p role="alert" className="text-xs text-[#B42318] dark:text-[#F97066] mt-1">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="drawer-phone" className="block text-xs font-medium mb-1">
                  Mobile / WhatsApp Number
                </label>
                <input
                  id="drawer-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="w-full px-3.5 py-2.5 rounded-md font-mono text-sm bg-white dark:bg-[#201D19] border border-[#DFD6C7] dark:border-[#342F28]"
                />
                {errors.phone && (
                  <p role="alert" className="text-xs text-[#B42318] dark:text-[#F97066] mt-1">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="drawer-locality" className="block text-xs font-medium mb-1">
                    Locality
                  </label>
                  <select
                    id="drawer-locality"
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-md text-sm bg-white dark:bg-[#201D19] border border-[#DFD6C7] dark:border-[#342F28]"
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
                    <label htmlFor="drawer-slot" className="block text-xs font-medium mb-1">
                      Preferred Visit Slot
                    </label>
                    <select
                      id="drawer-slot"
                      value={preferredDay}
                      onChange={(e) => setPreferredDay(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-md text-sm bg-white dark:bg-[#201D19] border border-[#DFD6C7] dark:border-[#342F28]"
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
                <label htmlFor="drawer-notes" className="block text-xs font-medium mb-1">
                  What are you planning to build or polish?
                </label>
                <textarea
                  id="drawer-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Solid Sheesham king bed + TV unit for 2BHK in Thane"
                  className="w-full px-3.5 py-2.5 rounded-md text-sm bg-white dark:bg-[#201D19] border border-[#DFD6C7] dark:border-[#342F28]"
                />
              </div>

              <div>
                <label className="flex items-start gap-2.5 text-xs text-[#5A534A] dark:text-[#ABA396] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 accent-[#C8792A] w-4 h-4 shrink-0"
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
                className="w-full py-3.5 px-5 rounded-md bg-[#C8792A] hover:bg-[#A9621F] text-white text-sm font-semibold transition-colors cursor-pointer"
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
