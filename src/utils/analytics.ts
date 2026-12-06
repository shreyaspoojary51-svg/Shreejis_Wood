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
    route: cleanText(detail.route) || (isBrowser() ? window.location.hash || '#/' : '#/'),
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
    const key = '__shreejis_storage_test__';
    window.localStorage.setItem(key, key);
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function readAnalyticsConsent(): ConsentChoice | null {
  if (!storageAvailable()) return null;
  const value = window.localStorage.getItem(CONSENT_KEY);
  return value === 'granted' || value === 'denied' ? value : null;
}

export function saveAnalyticsConsent(choice: ConsentChoice): void {
  if (!storageAvailable()) return;
  window.localStorage.setItem(CONSENT_KEY, choice);
  window.dispatchEvent(new CustomEvent('shreejis:analytics-consent', { detail: choice }));
}

export function readStoredConversionEvents(): StoredConversionEvent[] {
  if (!storageAvailable()) return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(EVENT_QUEUE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.slice(-MAX_STORED_EVENTS) : [];
  } catch {
    return [];
  }
}

export function trackConversionEvent(
  event: ConversionEventName,
  detail: Record<string, unknown> = {}
): boolean {
  if (!isBrowser() || readAnalyticsConsent() !== 'granted') return false;
  const safe = sanitizeConversionDetail(event, detail);
  const record: StoredConversionEvent = { ...safe, occurredAt: new Date().toISOString() };
  if (storageAvailable()) {
    try {
      const next = [...readStoredConversionEvents(), record].slice(-MAX_STORED_EVENTS);
      window.localStorage.setItem(EVENT_QUEUE_KEY, JSON.stringify(next));
    } catch {
      // Storage failure must never block an enquiry.
    }
  }
  const analyticsWindow = window as typeof window & {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  };
  analyticsWindow.dataLayer?.push({ event: safe.event, ...safe });
  analyticsWindow.gtag?.('event', safe.event, safe);
  return true;
}

export function bindConversionAnalytics(): () => void {
  if (!isBrowser()) return () => undefined;
  const onClick = (event: MouseEvent) => {
    const target = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
    if (!target) return;
    const href = target.getAttribute('href') || '';
    const placement = target.dataset.analyticsPlacement || target.getAttribute('aria-label') || target.textContent || 'link';
    if (href.startsWith('tel:')) trackConversionEvent('phone_clicked', { placement });
    if (href.includes('wa.me') || href.includes('whatsapp.com')) {
      trackConversionEvent('whatsapp_clicked', { placement });
    }
  };
  document.addEventListener('click', onClick, { capture: true });
  return () => document.removeEventListener('click', onClick, { capture: true });
}
