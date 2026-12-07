import type { SubmittedEnquiry } from './filters';

export type LeadDeliveryState = 'sent' | 'queued' | 'failed' | 'flushed';

export interface LeadDeliveryEventDetail {
  state: LeadDeliveryState;
  leadId?: string;
  pendingCount?: number;
  message?: string;
}

const OUTBOX_KEY = 'shreejis_wood_lead_outbox_v1';
const MAX_OUTBOX_ITEMS = 50;
const REQUEST_TIMEOUT_MS = 8000;

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

function currentRoute(): string {
  if (!isBrowser()) return 'home';
  return window.location.hash.replace(/^#\/?/, '').split(/[?&]/)[0].trim() || 'home';
}

function emitLeadDelivery(detail: LeadDeliveryEventDetail): void {
  if (!isBrowser()) return;
  window.dispatchEvent(new CustomEvent('shreejis:lead-delivery', { detail }));
}

function safeReadOutbox(): SubmittedEnquiry[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(OUTBOX_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SubmittedEnquiry[]).slice(-MAX_OUTBOX_ITEMS) : [];
  } catch {
    return [];
  }
}

function safeWriteOutbox(records: SubmittedEnquiry[]): boolean {
  if (!isBrowser()) return false;
  try {
    window.localStorage.setItem(OUTBOX_KEY, JSON.stringify(records.slice(-MAX_OUTBOX_ITEMS)));
    return true;
  } catch {
    return false;
  }
}

function queueLead(record: SubmittedEnquiry): boolean {
  const existing = safeReadOutbox().filter((item) => item.id !== record.id);
  return safeWriteOutbox([record, ...existing].slice(0, MAX_OUTBOX_ITEMS));
}

export function readPendingLeadCount(): number {
  return safeReadOutbox().length;
}

async function postLead(record: SubmittedEnquiry): Promise<boolean> {
  if (!isBrowser()) return false;

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch('/api/lead', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        ...record,
        route: currentRoute(),
        userAgent: window.navigator.userAgent,
      }),
    });
    return response.ok;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timeout);
  }
}

export async function deliverEnquiryRecord(record: SubmittedEnquiry): Promise<boolean> {
  const delivered = await postLead(record);
  if (delivered) {
    emitLeadDelivery({ state: 'sent', leadId: record.id, pendingCount: readPendingLeadCount() });
    return true;
  }

  const queued = queueLead(record);
  emitLeadDelivery({
    state: queued ? 'queued' : 'failed',
    leadId: record.id,
    pendingCount: readPendingLeadCount(),
    message: queued
      ? 'Saved locally. The website will retry when the connection or lead destination is available.'
      : 'Saved in this browser, but the retry queue is unavailable.',
  });
  return false;
}

export async function flushLeadOutbox(): Promise<number> {
  const outbox = safeReadOutbox();
  if (outbox.length === 0) return 0;

  const stillPending: SubmittedEnquiry[] = [];
  let delivered = 0;

  for (const record of outbox) {
    const ok = await postLead(record);
    if (ok) {
      delivered += 1;
    } else {
      stillPending.push(record);
    }
  }

  safeWriteOutbox(stillPending);

  if (delivered > 0) {
    emitLeadDelivery({
      state: 'flushed',
      pendingCount: stillPending.length,
      message: `${delivered} enquiry${delivered === 1 ? '' : 'ies'} delivered.`,
    });
  }

  return delivered;
}

export function bindLeadOutboxFlusher(): () => void {
  if (!isBrowser()) return () => undefined;

  let disposed = false;
  let flushing = false;

  const run = () => {
    if (disposed || flushing || readPendingLeadCount() === 0) return;
    flushing = true;
    flushLeadOutbox().finally(() => {
      flushing = false;
    });
  };

  const onVisibilityChange = () => {
    if (document.visibilityState === 'visible') run();
  };

  window.addEventListener('online', run);
  document.addEventListener('visibilitychange', onVisibilityChange);
  const interval = window.setInterval(run, 60_000);
  window.setTimeout(run, 1200);

  return () => {
    disposed = true;
    window.removeEventListener('online', run);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.clearInterval(interval);
  };
}
