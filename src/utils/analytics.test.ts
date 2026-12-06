import assert from 'node:assert/strict';
import test from 'node:test';
import {
  bindConversionAnalytics,
  MAX_STORED_EVENTS,
  readAnalyticsConsent,
  readStoredConversionEvents,
  sanitizeConversionDetail,
  saveAnalyticsConsent,
  trackConversionEvent,
} from './analytics';

test('analytics utilities are safe during server-side execution', () => {
  assert.equal(readAnalyticsConsent(), null);
  assert.deepEqual(readStoredConversionEvents(), []);
  assert.equal(trackConversionEvent('estimate_started'), false);
  assert.doesNotThrow(() => saveAnalyticsConsent('denied'));
  assert.doesNotThrow(() => bindConversionAnalytics()());
});

test('event details keep only approved, bounded, non-identifying fields', () => {
  const sanitized = sanitizeConversionDetail('estimate_saved', {
    route: '#/estimator<script>',
    placement: 'Save estimate',
    projectType: 'Dining table',
    locality: 'Thane West',
    value: 125_499.6,
    name: 'Private Person',
    phone: '9999999999',
    notes: 'Do not store this',
    orderCode: 'SW-PRIVATE',
  });

  assert.deepEqual(sanitized, {
    event: 'estimate_saved',
    route: '#/estimatorscript',
    placement: 'Save estimate',
    projectType: 'Dining table',
    locality: 'Thane West',
    value: 125_500,
  });
  assert.equal('name' in sanitized, false);
  assert.equal('phone' in sanitized, false);
  assert.equal('notes' in sanitized, false);
  assert.equal('orderCode' in sanitized, false);
});

test('numeric values and text are constrained before forwarding', () => {
  const sanitized = sanitizeConversionDetail('estimate_saved', {
    route: '/',
    placement: 'x'.repeat(140),
    value: Number.POSITIVE_INFINITY,
  });

  assert.equal(sanitized.placement?.length, 80);
  assert.equal(sanitized.value, undefined);
  assert.equal(MAX_STORED_EVENTS, 100);
});
