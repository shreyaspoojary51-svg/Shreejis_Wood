import { readAnalyticsConsent } from './analytics';

const GA_SCRIPT_ID = 'shreejis-ga4-script';

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown> | IArguments>;
    gtag?: (...args: unknown[]) => void;
  }
}

function measurementId(): string {
  return String(import.meta.env.VITE_GA4_MEASUREMENT_ID || '').trim();
}

function ensureDataLayer(): void {
  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function gtagShim() {
      window.dataLayer?.push(arguments);
    };
}

function updateConsent(granted: boolean): void {
  ensureDataLayer();
  window.gtag?.('consent', 'update', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: granted ? 'granted' : 'denied',
  });
}

function pagePath(): string {
  const hashRoute = window.location.hash.replace(/^#\/?/, '').trim();
  return hashRoute ? `/${hashRoute}` : window.location.pathname || '/';
}

function sendPageView(id: string): void {
  window.gtag?.('event', 'page_view', {
    page_title: document.title,
    page_location: window.location.href,
    page_path: pagePath(),
    send_to: id,
  });
}

function loadGa4Script(id: string): void {
  if (document.getElementById(GA_SCRIPT_ID)) return;
  const script = document.createElement('script');
  script.id = GA_SCRIPT_ID;
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
}

function initialiseGa4(): void {
  const id = measurementId();
  if (!id || readAnalyticsConsent() !== 'granted') return;

  ensureDataLayer();
  window.gtag?.('js', new Date());
  updateConsent(true);
  window.gtag?.('config', id, { send_page_view: false });
  loadGa4Script(id);
  sendPageView(id);
}

export function bindConsentGatedGa4(): () => void {
  if (typeof window === 'undefined') return () => undefined;

  const id = measurementId();
  if (!id) return () => undefined;

  ensureDataLayer();
  window.gtag?.('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    wait_for_update: 500,
  });

  const onConsent = () => {
    const granted = readAnalyticsConsent() === 'granted';
    updateConsent(granted);
    if (granted) initialiseGa4();
  };

  const onRoute = () => {
    if (readAnalyticsConsent() === 'granted') sendPageView(id);
  };

  window.addEventListener('shreejis:analytics-consent', onConsent);
  window.addEventListener('hashchange', onRoute);

  if (readAnalyticsConsent() === 'granted') initialiseGa4();

  return () => {
    window.removeEventListener('shreejis:analytics-consent', onConsent);
    window.removeEventListener('hashchange', onRoute);
  };
}
