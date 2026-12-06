export type ConsentChoice = 'granted' | 'denied';

export type ConversionEventName =
  | 'estimate_started'
  | 'estimate_saved'
  | 'measurement_requested'
  | 'callback_requested'
  | 'trade_enquiry_saved'
  | 'whatsapp_clicked'
  | 'phone_clicked'
  | 'portfolio_project_viewed';

export interface ConversionEventDetail {
  event: ConversionEventName;
  route: string;
  placement?: string;
  projectType?: string;
  locality?: string;
  value?: number;
}

export interface StoredConversionEvent extends ConversionEventDetail {
  occurredAt: string;
}

const CONSENT_KEY = 'shreejis_wood_analytics_consent_v1';
const EVENT_QUEUE_KEY = 'shreejis_wood_conversion_events_v1';
const MAX_STORED_EVENTS = 100;

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

export function readAnalyticsConsent(): ConsentChoice | null {
  if (!isBrowser()) return null;

  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === 'granted' || value === 'denied' ? value : null;
  } catch {
    return null;
  }
}

export function saveAnalyticsConsent(choice: ConsentChoice): void {
  if (!isBrowser()) return;

  try {
    window.localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Consent still applies for the active session when storage is unavailable.
  }

  window.dispatchEvent(new CustomEvent('shreejis:analytics-consent', { detail: choice }));
}

export function readStoredConversionEvents(): StoredConversionEvent[] {
  if (!isBrowser()) return [];

  try {
    const raw = window.localStorage.getItem(EVENT_QUEUE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredConversionEvent[]) : [];
  } catch {
    return [];
  }
}

function storeEvent(event: StoredConversionEvent): void {
  if (!isBrowser()) return;

  try {
    const next = [...readStoredConversionEvents(), event].slice(-MAX_STORED_EVENTS);
    window.localStorage.setItem(EVENT_QUEUE_KEY, JSON.stringify(next));
  } catch {
    // Do not interrupt a conversion when storage is unavailable.
  }
}

function forwardToConfiguredAnalytics(event: StoredConversionEvent): void {
  if (!isBrowser()) return;

  const analyticsWindow = window as Window & {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  };

  if (Array.isArray(analyticsWindow.dataLayer)) {
    analyticsWindow.dataLayer.push({ event: event.event, ...event });
  }

  if (typeof analyticsWindow.gtag === 'function') {
    analyticsWindow.gtag('event', event.event, {
      route: event.route,
      placement: event.placement,
      project_type: event.projectType,
      locality: event.locality,
      value: event.value,
    });
  }
}

export function trackConversionEvent(
  event: ConversionEventName,
  detail: Omit<ConversionEventDetail, 'event' | 'route'> & { route?: string } = {}
): boolean {
  if (!isBrowser() || readAnalyticsConsent() !== 'granted') return false;

  const record: StoredConversionEvent = {
    event,
    route: detail.route || window.location.hash.replace(/^#\/?/, '') || 'home',
    placement: detail.placement,
    projectType: detail.projectType,
    locality: detail.locality,
    value: detail.value,
    occurredAt: new Date().toISOString(),
  };

  storeEvent(record);
  forwardToConfiguredAnalytics(record);
  window.dispatchEvent(new CustomEvent('shreejis:conversion', { detail: record }));
  return true;
}

export function bindConversionAnalytics(): () => void {
  if (!isBrowser()) return () => undefined;

  const onClick = (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const anchor = target.closest('a[href]');
    if (!(anchor instanceof HTMLAnchorElement)) return;

    const href = anchor.getAttribute('href') || '';
    const placement = anchor.dataset.analyticsPlacement || anchor.getAttribute('aria-label') || 'link';

    if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href)) {
      trackConversionEvent('whatsapp_clicked', { placement });
    } else if (/^tel:/i.test(href)) {
      trackConversionEvent('phone_clicked', { placement });
    }
  };

  document.addEventListener('click', onClick, true);
  return () => document.removeEventListener('click', onClick, true);
}
