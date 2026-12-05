import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { BUSINESS_FACTS, PageRoute } from '../data/catalog';
import { EstimatorCategoryId } from '../utils/estimator';
import { BrandLogo } from './BrandLogo';

interface QuickCommand {
  id: string;
  label: string;
  section: string;
  keywords: string;
  run: () => void;
}

interface WorkshopQuickPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (page: PageRoute) => void;
  onStartEstimate: (category?: EstimatorCategoryId) => void;
  onOpenBooking: (context?: string) => void;
}

export function WorkshopQuickPalette({
  open,
  onClose,
  onNavigate,
  onStartEstimate,
  onOpenBooking,
}: WorkshopQuickPaletteProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const jumpToHomeSection = (sectionId: string, planningMode?: 'packages' | 'blueprint') => {
    onNavigate('home');
    onClose();
    window.setTimeout(() => {
      if (planningMode) {
        window.dispatchEvent(
          new CustomEvent('shreejis:set-planning-mode', { detail: planningMode })
        );
      }
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const commands = useMemo<QuickCommand[]>(
    () => [
      {
        id: '3d-atelier',
        label: 'Inspect 3D Joinery & Timber Studio (Table, Bed, Sofa)',
        section: 'Interactive 3D',
        keywords: '3d threejs mortise tenon xray teak sheesham sofa bed table',
        run: () => jumpToHomeSection('timber-atelier-3d'),
      },
      {
        id: 'room-fit',
        label: 'Check Room Walkways & Apartment Lift Clearance',
        section: 'Architecture Tool',
        keywords: 'blueprint floorplan lift elevator clearance dimension fit thane flat',
        run: () => jumpToHomeSection('bespoke-planning-atelier', 'blueprint'),
      },
      {
        id: 'packages',
        label: '1BHK / 2BHK / 3BHK Full-Home Solid-Wood Packages',
        section: 'Pricing & Value',
        keywords: '1bhk 2bhk 3bhk office full home package savings comparison',
        run: () => jumpToHomeSection('bespoke-planning-atelier', 'packages'),
      },
      {
        id: 'estimator',
        label: 'Open 60-Second Custom Furniture Budget Estimator',
        section: 'Pricing & Value',
        keywords: 'price cost quote calculator budget estimator pincode',
        run: () => {
          onStartEstimate('sofa');
          onClose();
        },
      },
      {
        id: 'portfolio',
        label: 'Browse Real Installations & Case Studies (133+ Photos)',
        section: 'Portfolio',
        keywords: 'projects photos gallery real homes kasheli bhiwandi thane kalyan',
        run: () => {
          onNavigate('portfolio');
          onClose();
        },
      },
      {
        id: 'materials',
        label: 'Sheesham vs Burma Teak Guide & Written 5-Year Warranty',
        section: 'Trust & Materials',
        keywords: 'wood species warranty gst invoice mdf engineered wood monsoon care',
        run: () => {
          onNavigate('materials');
          onClose();
        },
      },
      {
        id: 'polishing',
        label: 'Heirloom Wood Polishing & Restoration Before/After',
        section: 'Services',
        keywords: 'polish polishing restore restoration varnish oil satin',
        run: () => jumpToHomeSection('restoration-showcase'),
      },
      {
        id: 'tracker',
        label: 'Track Live Order Milestones (Demo: SW-2026-1042) & B2B Trade',
        section: 'Client Portal',
        keywords: 'track order status milestone sw-2026-1042 trade b2b wholesale',
        run: () => {
          onNavigate('tracker');
          onClose();
        },
      },
      {
        id: 'locations',
        label: 'MMR Service Areas (Bhiwandi, Kasheli, Kalher, Thane, Kalyan, Mira Road)',
        section: 'Locations',
        keywords: 'address dargah road showroom kasheli bhiwandi thane kalyan mira road',
        run: () => {
          onNavigate('locations');
          onClose();
        },
      },
      {
        id: 'book-measurement',
        label: 'Book Free Doorstep Measurement & Timber Swatch Visit',
        section: 'Direct Action',
        keywords: 'book visit measurement carpenter call callback ramesh patel',
        run: () => {
          onClose();
          onOpenBooking('Free Doorstep Measurement via Quick Finder');
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.section.toLowerCase().includes(q) ||
        c.keywords.includes(q)
    );
  }, [commands, query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shreeji's Wood Quick Workshop Finder"
      data-testid="quick-palette-modal"
      className="fixed inset-0 z-[70] bg-[#0E0D0B]/78 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl rounded-[2px] bg-[#FCFBF8] dark:bg-[#141210] text-[#141210] dark:text-[#F4F1EA] border border-[#D8D0C2] dark:border-white/14 shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E4DDD1] dark:border-white/10">
          <Search className="w-4 h-4 text-[#8C6937] dark:text-[#D6B47C] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'Enter' && filtered[0]) filtered[0].run();
            }}
            placeholder="Jump to 3D Studio, 2BHK Packages, Lift Check, Teak Guide, Order Tracker..."
            className="flex-1 bg-transparent text-sm text-[#141210] dark:text-[#F4F1EA] placeholder:text-[#8A8277] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick finder"
            className="p-1.5 rounded-[2px] hover:bg-[#ECE6DC] dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[360px] overflow-y-auto divide-y divide-[#ECE6DC] dark:divide-white/8">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#6A635A] dark:text-[#ABA396]">
              No matching workshop sections. Try &ldquo;3D&rdquo;, &ldquo;Teak&rdquo;, &ldquo;2BHK&rdquo;, or &ldquo;Lift&rdquo;.
            </div>
          ) : (
            filtered.map((cmd) => (
              <button
                key={cmd.id}
                type="button"
                onClick={cmd.run}
                className="w-full px-4 py-3 text-left flex items-center justify-between gap-4 hover:bg-[#F4F1EA] dark:hover:bg-white/[0.04] transition-colors cursor-pointer group"
              >
                <div className="min-w-0">
                  <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#8C6937] dark:text-[#D6B47C]">
                    {cmd.section}
                  </p>
                  <p className="text-sm font-medium text-[#141210] dark:text-[#F4F1EA] truncate mt-0.5">
                    {cmd.label}
                  </p>
                </div>
                <ArrowRight
                  className="w-4 h-4 text-[#8A8277] group-hover:text-[#8C6937] dark:group-hover:text-[#D6B47C] shrink-0 transition-colors"
                  aria-hidden="true"
                />
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2.5 bg-[#F4F1EA] dark:bg-[#0E0D0B] border-t border-[#E4DDD1] dark:border-white/10 flex items-center justify-between text-[11px] text-[#6A635A] dark:text-[#ABA396]">
          <span className="inline-flex items-center gap-2">
            <BrandLogo variant="mark" size="sm" tone="auto" />
            <span>Direct Desk: {BUSINESS_FACTS.primaryPhone}</span>
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.1em]">ESC · Enter</span>
        </div>
      </div>
    </div>
  );
}
