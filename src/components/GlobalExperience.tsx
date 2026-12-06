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
        // The website remains fully usable without offline support.
      }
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

  const activateUpdate = () => waitingWorker?.postMessage({ type: 'SKIP_WAITING' });

  return (
    <>
      <PrivacyConsent />
      {waitingWorker && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-[92] flex w-[min(92vw,620px)] -translate-x-1/2 items-center gap-4 border border-[#D6B47C]/35 bg-[#141210] px-5 py-4 text-[#F4F1EA] shadow-2xl"
        >
          <RefreshCw className="h-5 w-5 shrink-0 text-[#D6B47C]" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="font-serif text-lg">A workshop update is ready.</p>
            <p className="mt-0.5 text-xs text-[#BDB5A8]">Refresh once to use the latest website.</p>
          </div>
          <button
            type="button"
            onClick={activateUpdate}
            className="shrink-0 bg-[#F4F1EA] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#141210]"
          >
            Update now
          </button>
          <button
            type="button"
            onClick={() => setWaitingWorker(null)}
            aria-label="Dismiss update notice"
            className="shrink-0 p-1 text-[#BDB5A8] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </aside>
      )}
    </>
  );
}
