import { useEffect } from 'react';
import { bindConversionAnalytics } from '../utils/analytics';
import { PrivacyConsent } from './PrivacyConsent';

export function GlobalExperience() {
  useEffect(() => bindConversionAnalytics(), []);

  useEffect(() => {
    if (!('serviceWorker' in navigator) || import.meta.env.DEV) return;

    const register = () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // The website remains fully usable when registration is blocked.
      });
    };

    window.addEventListener('load', register, { once: true });
    return () => window.removeEventListener('load', register);
  }, []);

  return <PrivacyConsent />;
}
