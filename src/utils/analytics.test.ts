import assert from 'node:assert/strict';
import test from 'node:test';
import {
  bindConversionAnalytics,
  MAX_STORED_EVENTS,
  MAX_TEXT_LENGTH,
  readAnalyticsConsent,
  readStoredConversionEvents,
  sanitizeConversionDetail,
  saveAnalyticsConsent,
  trackConversionEvent,
} from './analytics';

interface MockWindow {
  location: { hash: string };
  localStorage: {
    getItem: (key: string) => string | null;
    setItem: (key: string, value: string) => void;
    removeItem: (key: string) => void;
  };
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
}

function withMockWindow(run: (window: MockWindow) => void): void {
  const store = new Map<string, string>();
  const mockWindow: MockWindow = {
    location: { hash: '#/portfolio' },
    localStorage: {
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, value) => store.set(key, value),
      removeItem: (key) => store.delete(key),
    },
    dataLayer: [],
  };

  const previous = (globalThis as { window?: MockWindow }).window;
  (globalThis as { window?: MockWindow }).window = mockWindow;
  try {
    run(mockWindow);
  } finally {
    if (previous === undefined) {
      delete (globalThis as { window?: MockWindow }).window;
    } else {
      (globalThis as { window?: MockWindow }).window = previous;
    }
  }
}

test('analytics utilities are safe during server-side execution', () => {
  assert.equal(readAnalyticsConsent(), null);
  assert.deepEqual(readStoredConversionEvents(), []);
  assert.equal(trackConversionEvent('estimate_started'), false);
  assert.doesNotThrow(() => saveAnalyticsConsent('denied'));
  assert.doesNotThrow(() => bindConversionAnalytics()());
});

test('event details keep only approved, non-identifying fields', () => {
  const sanitized = sanitizeConversionDetail('estimate_saved', {
    route: 'estimator<script>',
    placement: 'Budget Estimator',
    projectType: 'dining',
    locality: 'Thane West',
    value: 125_499.6,
    name: 'Private Person',
    phone: '9967701992',
    summary: 'Do not store this free text',
    preferredSlot: 'Saturday 11am',
    orderCode: 'SW-PRIVATE-0001',
  });

  assert.deepEqual(sanitized, {
    event: 'estimate_saved',
    route: 'estimatorscript',
    placement: 'Budget Estimator',
    projectType: 'dining',
    locality: 'Thane West',
    value: 125_500,
  });
});

test('text and numeric analytics values are strictly bounded', () => {
  const sanitized = sanitizeConversionDetail('portfolio_project_viewed', {
    placement: 'x'.repeat(240),
    value: Number.POSITIVE_INFINITY,
  });

  assert.equal(sanitized.placement?.length, MAX_TEXT_LENGTH);
  assert.equal(sanitized.value, undefined);
  assert.equal(MAX_STORED_EVENTS, 100);
});

test('empty and non-string fields are dropped rather than sent blank', () => {
  const sanitized = sanitizeConversionDetail('callback_requested', {
    placement: '   ',
    projectType: 42,
    locality: null,
    value: -500,
  });

  assert.equal('placement' in sanitized, false);
  assert.equal('projectType' in sanitized, false);
  assert.equal('locality' in sanitized, false);
  assert.equal(sanitized.value, 0);
  assert.equal(sanitized.route, 'home');
});

test('denied consent blocks queueing and forwarding', () => {
  withMockWindow((mockWindow) => {
    saveAnalyticsConsent('denied');
    assert.equal(trackConversionEvent('portfolio_project_viewed', { placement: 'card' }), false);
    assert.deepEqual(readStoredConversionEvents(), []);
    assert.deepEqual(mockWindow.dataLayer, []);
  });
});

test('granted consent queues bounded events and forwards only sanitized data', () => {
  withMockWindow((mockWindow) => {
    saveAnalyticsConsent('granted');

    for (let index = 0; index < MAX_STORED_EVENTS + 5; index += 1) {
      assert.equal(
        trackConversionEvent('portfolio_project_viewed', {
          placement: `card-${index}`,
          projectType: 'Living Room',
          locality: 'Thane West',
          visitorName: 'must-not-leave-the-browser',
        }),
        true
      );
    }

    const events = readStoredConversionEvents();
    assert.equal(events.length, MAX_STORED_EVENTS);
    assert.equal(events.at(-1)?.placement, `card-${MAX_STORED_EVENTS + 4}`);
    assert.equal('visitorName' in (events.at(-1) ?? {}), false);
    assert.equal(mockWindow.dataLayer?.length, MAX_STORED_EVENTS + 5);
    assert.equal(
      'visitorName' in ((mockWindow.dataLayer?.at(-1) as Record<string, unknown>) ?? {}),
      false
    );
  });
});

test('unavailable storage fails closed without crashing', () => {
  const brokenWindow: MockWindow = {
    location: { hash: '#/estimator' },
    localStorage: {
      getItem: () => {
        throw new Error('storage disabled');
      },
      setItem: () => {
        throw new Error('storage disabled');
      },
      removeItem: () => {
        throw new Error('storage disabled');
      },
    },
  };

  const previous = (globalThis as { window?: MockWindow }).window;
  (globalThis as { window?: MockWindow }).window = brokenWindow;
  try {
    assert.equal(readAnalyticsConsent(), null);
    assert.doesNotThrow(() => saveAnalyticsConsent('granted'));
    assert.equal(trackConversionEvent('estimate_started'), false);
    assert.deepEqual(readStoredConversionEvents(), []);
  } finally {
    if (previous === undefined) {
      delete (globalThis as { window?: MockWindow }).window;
    } else {
      (globalThis as { window?: MockWindow }).window = previous;
    }
  }
});
