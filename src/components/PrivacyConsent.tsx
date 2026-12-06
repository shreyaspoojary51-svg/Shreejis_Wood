import { useEffect, useState } from 'react';
import { BarChart3, ShieldCheck, X } from 'lucide-react';
import {
  ConsentChoice,
  readAnalyticsConsent,
  saveAnalyticsConsent,
} from '../utils/analytics';

export function PrivacyConsent() {
  const [choice, setChoice] = useState<ConsentChoice | null>(() => readAnalyticsConsent());
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    const onOpenSettings = () => setSettingsOpen(true);
    window.addEventListener('shreejis:privacy-settings', onOpenSettings);
    return () => window.removeEventListener('shreejis:privacy-settings', onOpenSettings);
  }, []);

  const choose = (nextChoice: ConsentChoice) => {
    saveAnalyticsConsent(nextChoice);
    setChoice(nextChoice);
    setSettingsOpen(false);
  };

  if (choice && !settingsOpen) return null;

  return (
    <aside
      aria-label="Privacy preferences"
      className="fixed inset-x-3 bottom-[5.65rem] z-[110] sm:inset-x-auto sm:bottom-5 sm:left-5 sm:w-[min(430px,calc(100vw-2.5rem))]"
    >
      <div className="overflow-hidden rounded-2xl border border-[#B8925A]/35 bg-[#15120F]/[0.97] text-[#F7F1E8] shadow-[0_24px_80px_rgba(0,0,0,0.42)] backdrop-blur-xl">
        <div className="flex items-start gap-3 px-4 pb-3 pt-4 sm:px-5 sm:pt-5">
          <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#D6B47C]/35 bg-[#D6B47C]/10 text-[#D6B47C]">
            <BarChart3 size={16} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D6B47C]">
              Privacy-first measurement
            </p>
            <h2 className="mt-1 font-serif text-[22px] leading-tight">Help improve the workshop journey?</h2>
          </div>
          {choice && (
            <button
              type="button"
              aria-label="Close privacy settings"
              onClick={() => setSettingsOpen(false)}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/10 text-white/70 transition hover:border-white/25 hover:text-white"
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        <p className="px-4 text-[12px] leading-relaxed text-[#C9C0B4] sm:px-5">
          With permission, this demo records anonymous actions such as estimator starts, calls and
          WhatsApp clicks. It does not record form text, phone numbers or room notes.
        </p>

        <div className="mt-4 flex items-center gap-2 border-t border-white/10 px-4 py-3 sm:px-5">
          <ShieldCheck size={15} className="text-[#D6B47C]" aria-hidden="true" />
          <p className="text-[10px] leading-relaxed text-[#AFA69B]">
            Your choice is stored in this browser and can be changed from the footer.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 px-4 pb-4 sm:px-5 sm:pb-5">
          <button
            type="button"
            onClick={() => choose('denied')}
            className="rounded-xl border border-white/15 px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E8E1D8] transition hover:border-white/30"
          >
            Essential only
          </button>
          <button
            type="button"
            onClick={() => choose('granted')}
            className="rounded-xl bg-[#B8925A] px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#17120D] transition hover:bg-[#D6B47C]"
          >
            Allow analytics
          </button>
        </div>
      </div>
    </aside>
  );
}
