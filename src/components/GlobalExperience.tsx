import { useEffect, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { bindConversionAnalytics } from '../utils/analytics';
import { PrivacyConsent } from './PrivacyConsent';

export function GlobalExperience() {
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);

  useEffect(() => bindConversionAnalytics(), []);

  useEffect(() => {
    if (!('serviceWorker' in navigator) || import.meta.env.DEV) return;

    let disposed = false;
    let refreshing = false;

    const onControllerChange = () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    };

    const register = async () => {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js');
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
      } catch {
        // The website remains fully usable when registration is blocked.
      }
    };

    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
    window.addEventListener('load', register, { once: true });
    return () => {
      disposed = true;
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      window.removeEventListener('load', register);
    };
  }, []);

  const applyUpdate = () => {
    waitingWorker?.postMessage({ type: 'SKIP_WAITING' });
  };

  return (
    <>
      <PrivacyConsent />
      {waitingWorker && (
        <aside
          role="status"
          className="fixed bottom-5 right-4 z-[112] w-[min(390px,calc(100vw-2rem))] rounded-2xl border border-[#B8925A]/35 bg-[#15120F]/[0.98] p-4 text-[#F7F1E8] shadow-[0_24px_80px_rgba(0,0,0,0.42)] backdrop-blur-xl sm:right-5"
        >
          <button
            type="button"
            onClick={() => setWaitingWorker(null)}
            aria-label="Dismiss website update"
            className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full text-[#ABA396] hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
          <p className="pr-10 font-serif text-xl">A refined website update is ready.</p>
          <p className="mt-1.5 pr-8 text-xs leading-relaxed text-[#BDB5A8]">
            Refresh once to use the newest performance and enquiry-flow improvements.
          </p>
          <button
            type="button"
            onClick={applyUpdate}
            className="mt-4 inline-flex items-center gap-2 rounded-sm bg-[#F4F1EA] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#141210]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh website
          </button>
        </aside>
      )}
    </>
  );
}
