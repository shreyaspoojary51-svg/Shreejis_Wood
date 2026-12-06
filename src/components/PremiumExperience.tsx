import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { PageRoute } from '../data/catalog';
import { buildWhatsAppLink } from '../utils/estimator';
import { ConsultationConcierge } from './ConsultationConcierge';
import { FloatingProjectConcierge } from './FloatingProjectConcierge';
import { RouteMetadata } from './RouteMetadata';

const VALID_ROUTES: PageRoute[] = [
  'home',
  'portfolio',
  'estimator',
  'materials',
  'tracker',
  'locations',
];

function readRoute(): PageRoute {
  const route = window.location.hash.replace(/^#\/?/, '').split(/[?&]/)[0] as PageRoute;
  return VALID_ROUTES.includes(route) ? route : 'home';
}

function navigateTo(page: PageRoute) {
  const nextHash = page === 'home' ? '#/' : `#/${page}`;
  if (window.location.hash !== nextHash) {
    window.location.hash = nextHash;
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function openExistingBooking(context = 'Premium project consultation') {
  const candidates = Array.from(document.querySelectorAll<HTMLButtonElement>('button'));
  const trigger = candidates.find((button) => {
    if (button.closest('#consultation-concierge, aside[aria-label="Project concierge"]')) return false;
    const label = `${button.textContent || ''} ${button.getAttribute('aria-label') || ''}`;
    return /book.*(measurement|visit|consultation)|free.*measurement|schedule.*visit/i.test(label);
  });

  if (trigger) {
    trigger.click();
    return;
  }

  window.open(
    buildWhatsAppLink(
      `Namaste Ramesh ji, I would like to book a free measurement visit. Project note: ${context}`
    ),
    '_blank',
    'noopener,noreferrer'
  );
}

export function PremiumExperience() {
  const [currentPage, setCurrentPage] = useState<PageRoute>(() => readRoute());
  const [consultationTarget, setConsultationTarget] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const onHashChange = () => setCurrentPage(readRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const anchor = document.createElement('div');
    anchor.id = 'premium-consultation-anchor';
    anchor.dataset.premiumExperience = 'true';

    const placeAnchor = () => {
      const footer = document.querySelector('footer');
      if (footer?.parentElement && anchor.parentElement !== footer.parentElement) {
        footer.parentElement.insertBefore(anchor, footer);
      } else if (footer?.parentElement && anchor.nextElementSibling !== footer) {
        footer.parentElement.insertBefore(anchor, footer);
      }
    };

    placeAnchor();
    const observer = new MutationObserver(placeAnchor);
    observer.observe(document.getElementById('root') || document.body, {
      childList: true,
      subtree: true,
    });
    setConsultationTarget(anchor);

    return () => {
      observer.disconnect();
      anchor.remove();
    };
  }, []);

  return (
    <>
      <RouteMetadata currentPage={currentPage} />
      {currentPage === 'home' &&
        consultationTarget &&
        createPortal(
          <ConsultationConcierge
            onNavigate={navigateTo}
            onOpenBooking={openExistingBooking}
          />,
          consultationTarget
        )}
      <FloatingProjectConcierge
        currentPage={currentPage}
        onNavigate={navigateTo}
        onOpenBooking={openExistingBooking}
      />
    </>
  );
}
