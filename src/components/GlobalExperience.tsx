import { useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw, Send, WifiOff, X } from 'lucide-react';
import { bindConversionAnalytics } from '../utils/analytics';
import { bindConsentGatedGa4 } from '../utils/analyticsLoader';
import { bindLeadOutboxFlusher, LeadDeliveryEventDetail } from '../utils/leadDelivery';
import { PrivacyConsent } from './PrivacyConsent';

export function GlobalExperience() {
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const [leadNotice, setLeadNotice] = useState<LeadDeliveryEventDetail | null>(null);

  useEffect(() => bindConversionAnalytics(), []);
  useEffect(() => bindConsentGatedGa4(), []);
  useEffect(() => bindLeadOutboxFlusher(), []);

  useEffect(() => {
    const onLeadDelivery = (event: Event) => {
      const detail = (event as CustomEvent<LeadDeliveryEventDetail>).detail;
      if (!detail) return;
      setLeadNotice(detail);
      if (detail.state === 'sent' || detail.state === 'flushed') {
        window.setTimeout(() => setLeadNotice(null), 6000);
      }
    };

    window.addEventListener('shreejis:lead-delivery', onLeadDelivery);
    return () => window.removeEventListener('shreejis:lead-delivery', onLeadDelivery);
  }, []);

  useEffect(() => {
    if (typeof navigator === 'undefined') return;
    if (!('serviceWorker' in navigator) || import.meta.env.DEV) return;

    let disposed = false;
    let refreshing = false;

    const onControllerChange = () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    };

    const register = () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          if (disposed) return;

          if (registration.waiting && navigator.serviceWorker.controller) {
            setWaitingWorker(registration.waiting);
          }

          registration.addEventListener('updatefound', () => {
            const installing = registration.installing;
            if (!installing) return;
            installing.addEventListener('statechange', () => {
              if (
                installing.state === 'installed' &&
                navigator.serviceWorker.controller &&
                !disposed
              ) {
                setWaitingWorker(installing);
              }
            });
          });
        })
        .catch(() => {
          // The website remains fully usable when registration is blocked.
        });
    };

    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
    window.addEventListener('load', register, { once: true });
    if (document.readyState === 'complete') register();

    return () => {
      disposed = true;
      window.removeEventListener('load', register);
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
    };
  }, []);

  const leadIsQueued = leadNotice?.state === 'queued' || leadNotice?.state === 'failed';

  return (
    <>
      <PrivacyConsent />
      {leadNotice && (
        <aside
          role="status"
          aria-live="polite"
          className={`print:hidden fixed right-5 top-24 z-[91] w-[min(92vw,390px)] rounded-[2px] border px-4 py-3 shadow-[0_22px_60px_-24px_rgba(0,0,0,0.7)] backdrop-blur-xl ${
            leadIsQueued
              ? 'border-[#D6B47C]/35 bg-[#17120D]/95 text-[#F4F1EA]'
              : 'border-emerald-400/25 bg-[#102117]/95 text-[#ECFFF3]'
          }`}
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 shrink-0 text-[#D6B47C]">
              {leadIsQueued ? <WifiOff className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-serif text-base font-light">
                {leadIsQueued ? 'Enquiry saved locally' : 'Enquiry delivered'}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-current/75">
                {leadNotice.message ||
                  (leadIsQueued
                    ? 'The website will retry automatically when the connection is available.'
                    : 'The workshop desk has received the enquiry.')}
              </p>
              {typeof leadNotice.pendingCount === 'number' && leadNotice.pendingCount > 0 && (
                <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#D6B47C]">
                  Pending retry queue: {leadNotice.pendingCount}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setLeadNotice(null)}
              aria-label="Dismiss enquiry delivery notice"
              className="shrink-0 p-1 text-current/65 hover:text-current cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </aside>
      )}
      {waitingWorker && (
        <aside
          role="status"
          aria-live="polite"
          className="print:hidden fixed bottom-5 left-1/2 z-[92] flex w-[min(92vw,620px)] -translate-x-1/2 items-center gap-4 rounded-[2px] border border-[#D6B47C]/35 bg-[#141210] px-5 py-4 text-[#F4F1EA] shadow-[0_24px_60px_-18px_rgba(0,0,0,0.75)]"
        >
          <RefreshCw className="h-5 w-5 shrink-0 text-[#D6B47C]" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="font-serif text-lg font-light">A workshop update is ready.</p>
            <p className="mt-0.5 text-xs text-[#BDB5A8]">
              Refresh once to load the latest version of the website.
            </p>
          </div>
          <button
            type="button"
            onClick={() => waitingWorker.postMessage({ type: 'SKIP_WAITING' })}
            className="shrink-0 rounded-[2px] bg-[#F4F1EA] px-4 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#141210] cursor-pointer"
          >
            Update now
          </button>
          <button
            type="button"
            onClick={() => setWaitingWorker(null)}
            aria-label="Dismiss update notice"
            className="shrink-0 p-1 text-[#BDB5A8] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </aside>
      )}
    </>
  );
}
