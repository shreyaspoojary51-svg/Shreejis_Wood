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
export const MAX_STORED_EVENTS = 100;
const MAX_TEXT_LENGTH = 80;

const ALLOWED_FIELDS = new Set<keyof ConversionEventDetail>([
  'event',
  'route',
  'placement',
  'projectType',
  'locality',
  'value',
]);

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

function cleanText(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const cleaned = value.replace(/[<>\u0000-\u001F\u007F]/g, '').trim().slice(0, MAX_TEXT_LENGTH);
  return cleaned || undefined;
}

function cleanValue(value: unknown): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined;
  return Math.max(0, Math.min(Math.round(value), 100_000_000));
}

export function sanitizeConversionDetail(
  event: ConversionEventName,
  detail: Record<string, unknown> = {}
): ConversionEventDetail {
  const safe: ConversionEventDetail = {
    event,
    route: cleanText(detail.route) || (isBrowser() ? window.location.hash || '/' : '/'),
  };

  for (const key of ALLOWED_FIELDS) {
    if (key === 'event' || key === 'route') continue;
    const value = detail[key];
    if (key === 'value') {
      const cleanedValue = cleanValue(value);
      if (cleanedValue !== undefined) safe.value = cleanedValue;
      continue;
    }
    const cleanedText = cleanText(value);
    if (cleanedText) safe[key] = cleanedText;
  }

  return safe;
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
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function forwardToApprovedDestination(event: StoredConversionEvent): void {
  if (!isBrowser()) return;

  const browserWindow = window as Window & {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  };
  const payload = { ...event, event: `shreejis_${event.event}` };

  if (Array.isArray(browserWindow.dataLayer)) browserWindow.dataLayer.push(payload);
  if (typeof browserWindow.gtag === 'function') {
    const { event: eventName, occurredAt: _occurredAt, ...parameters } = event;
    browserWindow.gtag('event', eventName, parameters);
  }
}

export function trackConversionEvent(
  event: ConversionEventName,
  detail: Record<string, unknown> = {}
): boolean {
  if (!isBrowser() || readAnalyticsConsent() !== 'granted') return false;

  const storedEvent: StoredConversionEvent = {
    ...sanitizeConversionDetail(event, detail),
    occurredAt: new Date().toISOString(),
  };

  try {
    const updated = [...readStoredConversionEvents(), storedEvent].slice(-MAX_STORED_EVENTS);
    window.localStorage.setItem(EVENT_QUEUE_KEY, JSON.stringify(updated));
  } catch {
    // Forwarding can continue for this session when persistent storage is unavailable.
  }

  forwardToApprovedDestination(storedEvent);
  return true;
}

function linkPlacement(link: HTMLAnchorElement): string {
  return (
    link.dataset.analyticsPlacement ||
    link.getAttribute('aria-label') ||
    link.textContent?.trim().slice(0, MAX_TEXT_LENGTH) ||
    'link'
  );
}

export function bindConversionAnalytics(): () => void {
  if (!isBrowser()) return () => undefined;

  const onClick = (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const link = target.closest('a');
    if (!(link instanceof HTMLAnchorElement)) return;

    if (/^https:\/\/wa\.me\//i.test(link.href)) {
      trackConversionEvent('whatsapp_clicked', { placement: linkPlacement(link) });
      return;
    }

    if (link.protocol === 'tel:') {
      trackConversionEvent('phone_clicked', { placement: linkPlacement(link) });
    }
  };

  document.addEventListener('click', onClick);
  return () => document.removeEventListener('click', onClick);
}
