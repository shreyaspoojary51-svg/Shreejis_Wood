import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { PageRoute, WoodSpeciesId } from './data/catalog';
import { buildWhatsAppLink, EstimatorCategoryId, FinishId } from './utils/estimator';
import { loadSavedEnquiries, SubmittedEnquiry } from './utils/filters';
import { useSmoothScroll } from './utils/useSmoothScroll';
import { AtelierIntroCurtain } from './components/AtelierIntroCurtain';
import { AtelierCursorHalo } from './components/AtelierCursorHalo';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { PortfolioPage } from './components/PortfolioPage';
import { EstimatorPage } from './components/EstimatorPage';
import { MaterialsTrustPage } from './components/MaterialsTrustPage';
import { OrderTrackerTradePage } from './components/OrderTrackerTradePage';
import { LocationsPage } from './components/LocationsPage';
import { ConversionDrawer } from './components/ConversionDrawer';
import { WorkshopQuickPalette } from './components/WorkshopQuickPalette';
import { Footer } from './components/Footer';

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
  const hash = window.location.hash.replace(/^#\/?/, '').trim() as PageRoute;
  return VALID_PAGES.includes(hash) ? hash : 'home';
}

const CONTEXTUAL_WHATSAPP: Record<PageRoute, string> = {
  home: "Namaste Ramesh ji, I'm exploring Shreeji's Wood website and would like to enquire about custom solid-wood furniture.",
  portfolio:
    "Namaste Ramesh ji, I viewed your project case studies and would like pricing for a similar custom build.",
  estimator:
    "Namaste Ramesh ji, I'm using your 60-second Budget Estimator and would like to discuss my room dimensions.",
  materials:
    "Namaste Ramesh ji, I read your Sheesham vs Teak guide and warranty terms—can we book a timber sample visit?",
  tracker:
    "Namaste Ramesh ji, I'm checking on an order / trade requirement via Shreeji's Wood portal.",
  locations:
    "Namaste Ramesh ji, I'd like to schedule a free doorstep measurement visit in my locality.",
};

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
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('shreejis_theme') === 'dark';
  });
  const [silkKey, setSilkKey] = useState<number>(0);
  const [pastHeroFold, setPastHeroFold] = useState<boolean>(false);

  const scrollBarRef = useRef<HTMLDivElement | null>(null);
  useSmoothScroll({ disabled: drawerOpen || paletteOpen, progressBarRef: scrollBarRef });

  useEffect(() => {
    const onScroll = () => setPastHeroFold(window.scrollY > 240);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      window.localStorage.setItem('shreejis_theme', 'dark');
    } else {
      root.classList.remove('dark');
      window.localStorage.setItem('shreejis_theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    const onHashChange = () => {
      const next = getInitialRoute();
      setCurrentPage(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavigate = (page: PageRoute) => {
    if (page !== currentPage) {
      setSilkKey((prev) => prev + 1);
    }
    setCurrentPage(page);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', page === 'home' ? '#/' : `#/${page}`);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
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
    setEstimatorPreset((prev) => ({
      category: category ?? prev.category,
      wood: preset?.wood,
      finish: preset?.finish,
      lengthFt: preset?.lengthFt,
      depthFt: preset?.depthFt,
      nonce: prev.nonce + 1,
    }));
    handleNavigate('estimator');
  };

  const handleOpenBooking = (context?: string) => {
    setDrawerContext(context || 'Free Doorstep Measurement Visit');
    setDrawerOpen(true);
  };

  const handleEnquirySaved = (record: SubmittedEnquiry) => {
    setEnquiries((prev) => [record, ...prev]);
  };

  return (
    <div className="atelier-grain min-h-screen flex flex-col bg-[#F4F1EA] dark:bg-[#0E0D0B] text-[#141210] dark:text-[#F2EFE9] transition-colors duration-200">
      <AtelierIntroCurtain />
      <AtelierCursorHalo />

      <Header
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onOpenBooking={handleOpenBooking}
      />

      {/* Architectural Aged-Brass Scroll-Progress Hairline (GPU-composited scaleX, zero re-renders) */}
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

      {/* Silk Page Navigation Veil (GPU compositor glide on route switch; zero blocking) */}
      {silkKey > 0 && (
        <div
          key={silkKey}
          aria-hidden="true"
          className="silk-page-veil fixed inset-0 z-50 pointer-events-none bg-gradient-to-b from-[#0E0D0B] via-[#1C1813] to-[#B8925A]/30"
        />
      )}

      <main id="main-content" className="flex-1">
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
      </main>

      <Footer
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        onNavigate={handleNavigate}
        onOpenBooking={handleOpenBooking}
      />

      {/* Refined Architectural Obsidian WhatsApp Concierge (Glides in after hero fold so hero proof strip & scroll cue remain unobstructed) */}
      <a
        href={buildWhatsAppLink(CONTEXTUAL_WHATSAPP[currentPage])}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Shreeji's Wood on WhatsApp"
        aria-hidden={currentPage === 'home' && !pastHeroFold}
        tabIndex={currentPage === 'home' && !pastHeroFold ? -1 : 0}
        className={`print:hidden fixed bottom-5 right-5 z-30 inline-flex items-center gap-2.5 h-11 px-4 rounded-[2px] bg-[#141210]/94 hover:bg-[#1E1A15] border border-[#D2AF76]/40 hover:border-[#D2AF76] text-[#F4F1EA] text-[11px] font-mono tracking-[0.08em] uppercase shadow-[0_14px_34px_-12px_rgba(0,0,0,0.65)] transition-all duration-300 hover:-translate-y-0.5 ${
          currentPage !== 'home' || pastHeroFold
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-3 pointer-events-none'
        }`}
      >
        <MessageCircle className="w-4 h-4 text-[#5CC281] shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline whitespace-nowrap">WhatsApp · Desk</span>
      </a>

      <WorkshopQuickPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={handleNavigate}
        onStartEstimate={(cat) => handleStartEstimate(cat)}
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
