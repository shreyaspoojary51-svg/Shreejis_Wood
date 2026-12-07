import assert from 'node:assert/strict';
import test from 'node:test';
import {
  deliverEnquiryRecord,
  flushLeadOutbox,
  readPendingLeadCount,
} from './leadDelivery';
import type { SubmittedEnquiry } from './filters';

interface MockWindow {
  location: { hash: string };
  navigator: { userAgent: string };
  localStorage: {
    getItem: (key: string) => string | null;
    setItem: (key: string, value: string) => void;
    removeItem: (key: string) => void;
  };
  dispatchEvent: (event: unknown) => boolean;
  setTimeout: typeof setTimeout;
  clearTimeout: typeof clearTimeout;
  fetch?: (input: string, init?: Record<string, unknown>) => Promise<{ ok: boolean }>;
}

const sampleLead: SubmittedEnquiry = {
  id: 'SW-REQ-1234',
  createdAt: '2026-12-07T10:00:00.000Z',
  channel: 'Measurement Booking',
  name: 'Ramesh Client',
  phone: '+91 98765 43210',
  localityOrPincode: 'Thane West',
  summary: 'Need a custom wardrobe measurement visit.',
  preferredSlot: 'Saturday morning',
};

function useWindow(mockWindow: MockWindow, run: () => Promise<void>): Promise<void> {
  const previousWindow = (globalThis as { window?: MockWindow }).window;
  const previousFetch = (globalThis as { fetch?: typeof mockWindow.fetch }).fetch;
  (globalThis as { window?: MockWindow }).window = mockWindow;
  if (mockWindow.fetch) {
    (globalThis as { fetch?: typeof mockWindow.fetch }).fetch = mockWindow.fetch;
  }

  return run().finally(() => {
    if (previousWindow === undefined) {
      delete (globalThis as { window?: MockWindow }).window;
    } else {
      (globalThis as { window?: MockWindow }).window = previousWindow;
    }

    if (previousFetch === undefined) {
      delete (globalThis as { fetch?: typeof mockWindow.fetch }).fetch;
    } else {
      (globalThis as { fetch?: typeof mockWindow.fetch }).fetch = previousFetch;
    }
  });
}

function createMockWindow(fetchImpl: MockWindow['fetch']): MockWindow {
  const store = new Map<string, string>();
  return {
    location: { hash: '#/estimator' },
    navigator: { userAgent: 'node-test' },
    localStorage: {
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, value) => store.set(key, value),
      removeItem: (key) => store.delete(key),
    },
    dispatchEvent: () => true,
    setTimeout: globalThis.setTimeout,
    clearTimeout: globalThis.clearTimeout,
    fetch: fetchImpl,
  };
}

test('lead delivery posts enquiries without queueing on success', async () => {
  let body = '';
  const mockWindow = createMockWindow(async (_input, init) => {
    body = String(init?.body || '');
    return { ok: true };
  });

  await useWindow(mockWindow, async () => {
    assert.equal(await deliverEnquiryRecord(sampleLead), true);
    assert.equal(readPendingLeadCount(), 0);
  });

  const parsed = JSON.parse(body);
  assert.equal(parsed.id, 'SW-REQ-1234');
  assert.equal(parsed.route, 'estimator');
  assert.equal(parsed.name, 'Ramesh Client');
});

test('lead delivery queues failed submissions and flushes later', async () => {
  let shouldPass = false;
  const mockWindow = createMockWindow(async () => ({ ok: shouldPass }));

  await useWindow(mockWindow, async () => {
    assert.equal(await deliverEnquiryRecord(sampleLead), false);
    assert.equal(readPendingLeadCount(), 1);

    shouldPass = true;
    assert.equal(await flushLeadOutbox(), 1);
    assert.equal(readPendingLeadCount(), 0);
  });
});
