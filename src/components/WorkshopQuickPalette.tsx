import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Compass, Search, X } from 'lucide-react';
import { BUSINESS_FACTS, PageRoute } from '../data/catalog';
import { EstimatorCategoryId } from '../utils/estimator';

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

  const jumpToHomeSection = (sectionId: string) => {
    onNavigate('home');
    onClose();
    window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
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
        run: () => jumpToHomeSection('room-fit-blueprint'),
      },
      {
        id: 'packages',
        label: '1BHK / 2BHK / 3BHK Full-Home Solid-Wood Packages',
        section: 'Pricing & Value',
        keywords: '1bhk 2bhk 3bhk office full home package savings comparison',
        run: () => jumpToHomeSection('full-home-packages'),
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
      className="fixed inset-0 z-[70] bg-[#161411]/72 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl rounded-md bg-[#FAF8F3] dark:bg-[#1B1815] text-[#1F1C18] dark:text-[#F0ECE4] border border-[#DDD3C3] dark:border-[#342F28] shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E5DDD0] dark:border-[#2E2A24]">
          <Search className="w-4 h-4 text-[#9A5616] dark:text-[#E8B178] shrink-0" aria-hidden="true" />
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
            className="flex-1 bg-transparent text-sm text-[#1F1C18] dark:text-[#FAF8F3] placeholder:text-[#8A8277] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick finder"
            className="p-1.5 rounded hover:bg-[#EFE8DC] dark:hover:bg-[#2A2620] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[360px] overflow-y-auto divide-y divide-[#EFE8DC] dark:divide-[#27231E]">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#6B6257] dark:text-[#ABA396]">
              No matching workshop sections. Try &ldquo;3D&rdquo;, &ldquo;Teak&rdquo;, &ldquo;2BHK&rdquo;, or &ldquo;Lift&rdquo;.
            </div>
          ) : (
            filtered.map((cmd) => (
              <button
                key={cmd.id}
                type="button"
                onClick={cmd.run}
                className="w-full px-4 py-3 text-left flex items-center justify-between gap-4 hover:bg-[#F2EDE4] dark:hover:bg-[#25201B] transition-colors cursor-pointer group"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-mono text-[#9A5616] dark:text-[#E8B178]">
                    {cmd.section}
                  </p>
                  <p className="text-sm font-medium text-[#1F1C18] dark:text-[#F0ECE4] truncate">
                    {cmd.label}
                  </p>
                </div>
                <ArrowRight
                  className="w-4 h-4 text-[#8A8277] group-hover:text-[#C8792A] shrink-0 transition-colors"
                  aria-hidden="true"
                />
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2.5 bg-[#F2EDE4] dark:bg-[#151310] border-t border-[#E5DDD0] dark:border-[#2E2A24] flex items-center justify-between text-[11px] text-[#6B6257] dark:text-[#ABA396]">
          <span className="inline-flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-[#C8792A]" aria-hidden="true" />
            <span>Direct Desk: {BUSINESS_FACTS.primaryPhone}</span>
          </span>
          <span className="font-mono">ESC to close · Enter to open</span>
        </div>
      </div>
    </div>
  );
}
