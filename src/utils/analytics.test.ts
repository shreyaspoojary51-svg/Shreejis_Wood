import assert from 'node:assert/strict';
import test from 'node:test';
import {
  bindConversionAnalytics,
  readAnalyticsConsent,
  readStoredConversionEvents,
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
