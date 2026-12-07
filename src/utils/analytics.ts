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
export const MAX_TEXT_LENGTH = 80;

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

/**
 * Personal data must never reach analytics. Only short, bounded, non-identifying
 * strings survive this function.
 */
function cleanText(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const cleaned = value
    .replace(/[<>\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, MAX_TEXT_LENGTH);
  return cleaned.length > 0 ? cleaned : undefined;
}

function cleanValue(value: unknown): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined;
  return Math.max(0, Math.min(Math.round(value), 100_000_000));
}

function currentRoute(): string {
  if (!isBrowser()) return 'home';
  return window.location.hash.replace(/^#\/?/, '').split(/[?&]/)[0].trim() || 'home';
}

/**
 * Builds the only shape allowed to leave the browser. Any field that is not on
 * the allow-list below is dropped, including name, phone, notes and order code.
 */
export function sanitizeConversionDetail(
  event: ConversionEventName,
  detail: Record<string, unknown> = {}
): ConversionEventDetail {
  const safe: ConversionEventDetail = {
    event,
    route: cleanText(detail.route) ?? currentRoute(),
  };

  const placement = cleanText(detail.placement);
  const projectType = cleanText(detail.projectType);
  const locality = cleanText(detail.locality);
  const value = cleanValue(detail.value);

  if (placement) safe.placement = placement;
  if (projectType) safe.projectType = projectType;
  if (locality) safe.locality = locality;
  if (value !== undefined) safe.value = value;

  return safe;
}

function storageAvailable(): boolean {
  if (!isBrowser()) return false;
  try {
    const probe = '__shreejis_storage_probe__';
    window.localStorage.setItem(probe, probe);
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

export function readAnalyticsConsent(): ConsentChoice | null {
  if (!storageAvailable()) return null;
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
    // Consent still applies for this session when storage is unavailable.
  }

  window.dispatchEvent(new CustomEvent('shreejis:analytics-consent', { detail: choice }));
}

export function readStoredConversionEvents(): StoredConversionEvent[] {
  if (!storageAvailable()) return [];

  try {
    const raw = window.localStorage.getItem(EVENT_QUEUE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as StoredConversionEvent[]).slice(-MAX_STORED_EVENTS);
  } catch {
    return [];
  }
}

export function clearStoredConversionEvents(): void {
  if (!storageAvailable()) return;
  try {
    window.localStorage.removeItem(EVENT_QUEUE_KEY);
  } catch {
    // Nothing further to do when storage refuses writes.
  }
}

function storeEvent(record: StoredConversionEvent): void {
  if (!storageAvailable()) return;
  try {
    const next = [...readStoredConversionEvents(), record].slice(-MAX_STORED_EVENTS);
    window.localStorage.setItem(EVENT_QUEUE_KEY, JSON.stringify(next));
  } catch {
    // A storage failure must never block an enquiry.
  }
}

function forwardToConfiguredAnalytics(record: StoredConversionEvent): void {
  if (!isBrowser()) return;

  const analyticsWindow = window as Window & {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  };

  if (Array.isArray(analyticsWindow.dataLayer)) {
    analyticsWindow.dataLayer.push({ ...record });
  }

  if (typeof analyticsWindow.gtag === 'function') {
    analyticsWindow.gtag('event', record.event, {
      route: record.route,
      placement: record.placement,
      project_type: record.projectType,
      locality: record.locality,
      value: record.value,
    });
  }
}

export function trackConversionEvent(
  event: ConversionEventName,
  detail: Record<string, unknown> = {}
): boolean {
  if (!isBrowser() || readAnalyticsConsent() !== 'granted') return false;

  const record: StoredConversionEvent = {
    ...sanitizeConversionDetail(event, detail),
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
    const placement =
      anchor.dataset.analyticsPlacement || anchor.getAttribute('aria-label') || 'link';

    if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href)) {
      trackConversionEvent('whatsapp_clicked', { placement });
    } else if (/^tel:/i.test(href)) {
      trackConversionEvent('phone_clicked', { placement });
    }
  };

  document.addEventListener('click', onClick, true);
  return () => document.removeEventListener('click', onClick, true);
}
