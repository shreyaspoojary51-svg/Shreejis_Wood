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
