import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { PageRoute, WoodSpeciesId } from './data/catalog';
import { buildWhatsAppLink, EstimatorCategoryId, FinishId } from './utils/estimator';
import { loadSavedEnquiries, SubmittedEnquiry } from './utils/filters';
import { trackConversionEvent } from './utils/analytics';
import { useSmoothScroll } from './utils/useSmoothScroll';
import { AtelierIntroCurtain } from './components/AtelierIntroCurtain';
import { AtelierCursorHalo } from './components/AtelierCursorHalo';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { ConversionDrawer } from './components/ConversionDrawer';
import { WorkshopQuickPalette } from './components/WorkshopQuickPalette';
import { Footer } from './components/Footer';
import { ConsultationConcierge } from './components/ConsultationConcierge';
import { FloatingProjectConcierge } from './components/FloatingProjectConcierge';
import { RouteMetadata } from './components/RouteMetadata';

const PortfolioPage = lazy(() =>
  import('./components/PortfolioPage').then((module) => ({ default: module.PortfolioPage }))
);
const EstimatorPage = lazy(() =>
  import('./components/EstimatorPage').then((module) => ({ default: module.EstimatorPage }))
);
const MaterialsTrustPage = lazy(() =>
  import('./components/MaterialsTrustPage').then((module) => ({
    default: module.MaterialsTrustPage,
  }))
);
const OrderTrackerTradePage = lazy(() =>
  import('./components/OrderTrackerTradePage').then((module) => ({
    default: module.OrderTrackerTradePage,
  }))
);
const LocationsPage = lazy(() =>
  import('./components/LocationsPage').then((module) => ({ default: module.LocationsPage }))
);

const VALID_PAGES: PageRoute[] = [
  'home',
  'portfolio',
  'estimator',
  'materials',
  'tracker',
  'locations',
];

function getInitialRoute(): PageRoute {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash.replace(/^#\/?/, '').split(/[?&]/)[0].trim() as PageRoute;
  return VALID_PAGES.includes(hash) ? hash : 'home';
}

function getInitialDarkMode() {
  if (typeof window === 'undefined') return false;
  try {
    const saved = window.localStorage.getItem('shreejis_theme');
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
  } catch {
    // Storage can be unavailable in privacy-restricted browsers.
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

const CONTEXTUAL_WHATSAPP: Record<PageRoute, string> = {
  home: "Namaste Ramesh ji, I'm exploring Shreeji's Wood website and would like to enquire about custom solid-wood furniture.",
  portfolio:
    'Namaste Ramesh ji, I viewed your project case studies and would like pricing for a similar custom build.',
  estimator:
    "Namaste Ramesh ji, I'm using your 60-second Budget Estimator and would like to discuss my room dimensions.",
  materials:
    'Namaste Ramesh ji, I read your Sheesham vs Teak guide and warranty terms. Can we book a timber sample visit?',
  tracker:
    "Namaste Ramesh ji, I'm checking on an order or trade requirement via the Shreeji's Wood portal.",
  locations:
    "Namaste Ramesh ji, I'd like to schedule a free doorstep measurement visit in my locality.",
};

function RouteLoadingState() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[62vh] px-5 pt-36 text-center sm:px-8"
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#8C6937] dark:text-[#D6B47C]">
        Opening workshop folio
      </p>
      <div className="mx-auto mt-5 h-px w-32 overflow-hidden bg-[#D9D0C2] dark:bg-[#302A23]">
        <span className="route-loader block h-full w-1/2 bg-[#B8925A]" />
      </div>
      <span className="sr-only">Loading page</span>
    </div>
  );
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>(getInitialRoute);
  const [estimatorPreset, setEstimatorPreset] = useState<{
    category: EstimatorCategoryId;
    wood?: WoodSpeciesId;
    finish?: FinishId;
    lengthFt?: number;
    depthFt?: number;
    nonce: number;
  }>({ category: 'sofa', nonce: 0 });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [drawerContext, setDrawerContext] = useState('Free Doorstep Measurement Visit');
  const [enquiries, setEnquiries] = useState<SubmittedEnquiry[]>(() => loadSavedEnquiries());
  const [darkMode, setDarkMode] = useState<boolean>(getInitialDarkMode);
  const [silkKey, setSilkKey] = useState<number>(0);
  const [pastHeroFold, setPastHeroFold] = useState<boolean>(false);

  const scrollBarRef = useRef<HTMLDivElement | null>(null);
  const estimatorStartTrackedRef = useRef(false);
  useSmoothScroll({ disabled: drawerOpen || paletteOpen, progressBarRef: scrollBarRef });

  useEffect(() => {
    const onScroll = () => setPastHeroFold(window.scrollY > 240);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', darkMode);
    root.style.colorScheme = darkMode ? 'dark' : 'light';
    try {
      window.localStorage.setItem('shreejis_theme', darkMode ? 'dark' : 'light');
    } catch {
      // Theme still works for the current session when storage is blocked.
    }
  }, [darkMode]);

  useEffect(() => {
    const onHashChange = () => {
      setCurrentPage(getInitialRoute());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((previous) => !previous);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavigate = (page: PageRoute) => {
    setDrawerOpen(false);
    setPaletteOpen(false);

    if (page === currentPage) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSilkKey((previous) => previous + 1);
    const nextHash = page === 'home' ? '#/' : `#/${page}`;
    window.location.hash = nextHash;
  };

  const handleStartEstimate = (
    category?: EstimatorCategoryId,
    preset?: {
      wood?: WoodSpeciesId;
      finish?: FinishId;
      lengthFt?: number;
      depthFt?: number;
    }
  ) => {
    // Measured once per session so repeat visits to the estimator do not
    // inflate the funnel. No customer detail is attached.
    if (!estimatorStartTrackedRef.current) {
      trackConversionEvent('estimate_started', {
        placement: currentPage,
        projectType: category ?? estimatorPreset.category,
      });
      estimatorStartTrackedRef.current = true;
    }

    setEstimatorPreset((previous) => ({
      category: category ?? previous.category,
      wood: preset?.wood,
      finish: preset?.finish,
      lengthFt: preset?.lengthFt,
      depthFt: preset?.depthFt,
      nonce: previous.nonce + 1,
    }));
    handleNavigate('estimator');
  };

  const handleOpenBooking = (context?: string) => {
    setDrawerContext(context || 'Free Doorstep Measurement Visit');
    setDrawerOpen(true);
  };

  const handleEnquirySaved = (record: SubmittedEnquiry) => {
    setEnquiries((previous) => [record, ...previous]);
  };

  return (
    <div className="atelier-grain min-h-screen flex flex-col bg-[#F4F1EA] dark:bg-[#0E0D0B] text-[#141210] dark:text-[#F2EFE9] transition-colors duration-200">
      <RouteMetadata currentPage={currentPage} />
      <a
        href="#main-content"
        className="fixed left-4 top-3 z-[120] -translate-y-20 rounded-sm bg-[#141210] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <AtelierIntroCurtain />
      <AtelierCursorHalo />

      <Header
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onOpenBooking={handleOpenBooking}
      />

      <div
        aria-hidden="true"
        className="fixed top-14 sm:top-16 inset-x-0 h-[1px] z-40 pointer-events-none bg-transparent"
      >
        <div
          ref={scrollBarRef}
          className="h-full w-full origin-left bg-[#B8925A] will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {silkKey > 0 && (
        <div
          key={silkKey}
          aria-hidden="true"
          className="silk-page-veil fixed inset-0 z-50 pointer-events-none bg-gradient-to-b from-[#0E0D0B] via-[#1C1813] to-[#B8925A]/30"
        />
      )}

      <main id="main-content" className="flex-1" tabIndex={-1}>
        <Suspense fallback={<RouteLoadingState />}>
          {currentPage === 'home' && (
            <HomePage
              onNavigate={handleNavigate}
              onStartEstimate={handleStartEstimate}
              onOpenBooking={handleOpenBooking}
            />
          )}

          {currentPage === 'portfolio' && (
            <PortfolioPage
              onOpenBooking={handleOpenBooking}
              onStartEstimate={() => handleStartEstimate('sofa')}
            />
          )}

          {currentPage === 'estimator' && (
            <EstimatorPage
              key={estimatorPreset.nonce}
              initialCategory={estimatorPreset.category}
              initialWood={estimatorPreset.wood}
              initialFinish={estimatorPreset.finish}
              initialLengthFt={estimatorPreset.lengthFt}
              initialDepthFt={estimatorPreset.depthFt}
              onEnquirySaved={handleEnquirySaved}
              onOpenBooking={handleOpenBooking}
            />
          )}

          {currentPage === 'materials' && (
            <MaterialsTrustPage
              onOpenBooking={handleOpenBooking}
              onStartEstimate={() => handleStartEstimate('bed')}
            />
          )}

          {currentPage === 'tracker' && (
            <OrderTrackerTradePage
              enquiries={enquiries}
              onEnquirySaved={handleEnquirySaved}
            />
          )}

          {currentPage === 'locations' && (
            <LocationsPage
              onOpenBooking={handleOpenBooking}
              onStartEstimate={() => handleStartEstimate('sofa')}
            />
          )}
        </Suspense>
      </main>

      {currentPage === 'home' && (
        <ConsultationConcierge
          onNavigate={handleNavigate}
          onOpenBooking={handleOpenBooking}
        />
      )}

      <Footer
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((previous) => !previous)}
        onNavigate={handleNavigate}
        onOpenBooking={handleOpenBooking}
      />

      <a
        href={buildWhatsAppLink(CONTEXTUAL_WHATSAPP[currentPage])}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Shreeji's Wood on WhatsApp"
        aria-hidden={currentPage === 'home' && !pastHeroFold}
        tabIndex={currentPage === 'home' && !pastHeroFold ? -1 : 0}
        data-analytics-placement={`floating-whatsapp-${currentPage}`}
        className={`print:hidden fixed bottom-5 left-4 z-30 inline-flex items-center gap-2.5 h-11 px-4 rounded-[2px] bg-[#141210]/94 hover:bg-[#1E1A15] border border-[#D2AF76]/40 hover:border-[#D2AF76] text-[#F4F1EA] text-[11px] font-mono tracking-[0.08em] uppercase shadow-[0_14px_34px_-12px_rgba(0,0,0,0.65)] transition-all duration-300 hover:-translate-y-0.5 sm:left-auto sm:right-5 lg:hidden ${
          currentPage !== 'home' || pastHeroFold
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-3 pointer-events-none'
        }`}
      >
        <MessageCircle className="w-4 h-4 text-[#5CC281] shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline whitespace-nowrap">WhatsApp · Desk</span>
      </a>

      <FloatingProjectConcierge
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onOpenBooking={handleOpenBooking}
      />

      <WorkshopQuickPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={handleNavigate}
        onStartEstimate={(category) => handleStartEstimate(category)}
        onOpenBooking={handleOpenBooking}
      />

      <ConversionDrawer
        open={drawerOpen}
        initialContext={drawerContext}
        onClose={() => setDrawerOpen(false)}
        onEnquirySaved={handleEnquirySaved}
      />
    </div>
  );
}
