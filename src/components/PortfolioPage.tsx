import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import {
  PORTFOLIO_PROJECTS,
  PortfolioProject,
  RoomCategory,
  WoodSpeciesId,
} from '../data/catalog';
import { filterPortfolioProjects } from '../utils/filters';
import { trackConversionEvent } from '../utils/analytics';
import { ResilientImage } from './ResilientImage';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { BrandLogo } from './BrandLogo';

interface PortfolioPageProps {
  onOpenBooking: (context?: string) => void;
  onStartEstimate: () => void;
}

const ROOM_FILTERS: RoomCategory[] = [
  'All',
  'Living Room',
  'Bedroom',
  'Dining',
  'TV & Wall Units',
  'Wardrobes',
  'Polishing & Restoration',
  'Office & Trade',
];

const WOOD_FILTERS: { id: WoodSpeciesId | 'all'; label: string }[] = [
  { id: 'all', label: 'All Timbers' },
  { id: 'sheesham', label: 'Solid Sheesham' },
  { id: 'burma-teak', label: 'Indian / Burma Teak' },
  { id: 'bwr-veneer', label: 'BWR Ply + Veneer' },
];

export function PortfolioPage({ onOpenBooking, onStartEstimate }: PortfolioPageProps) {
  const [room, setRoom] = useState<RoomCategory>('All');
  const [wood, setWood] = useState<WoodSpeciesId | 'all'>('all');
  const [query, setQuery] = useState('');
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(null);

  const filtered = useMemo(
    () => filterPortfolioProjects(PORTFOLIO_PROJECTS, { room, wood, query }),
    [room, wood, query]
  );

  // Only catalogue-level facts are sent. Nothing a visitor types is included.
  const openProject = useCallback((project: PortfolioProject, placement: string) => {
    setActiveProject(project);
    trackConversionEvent('portfolio_project_viewed', {
      placement,
      projectType: project.room,
      locality: project.location,
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="pt-24 sm:pt-28 pb-24 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
      {/* Editorial Header */}
      <header className="max-w-3xl mb-12">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#8C6937] dark:text-[#D6B47C] mb-3">
          Documented Installations · Bhiwandi, Thane, Kalyan &amp; Mumbai
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl font-light tracking-[-0.02em] text-[#141210] dark:text-[#F4F1EA] leading-[1.04] mb-4">
          Real homes, disclosed wood species,{' '}
          <span className="italic text-[#8C6937] dark:text-[#D6B47C]">honest budget ranges.</span>
        </h1>
        <p className="text-[15px] text-[#524C44] dark:text-[#BDB5A8] leading-relaxed">
          Every build below states the exact timber species, plywood grade where used, realistic
          turnaround days, and cost band—so you judge craft with clarity before calling.
        </p>
      </header>

      {/* Interactive Filter Controls */}
      <div className="pb-8 mb-10 border-b border-[#DFD8CB] dark:border-white/10 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Room Tabs */}
          <div
            role="tablist"
            aria-label="Filter projects by room"
            className="flex flex-wrap items-center gap-1.5"
          >
            {ROOM_FILTERS.map((r) => {
              const active = room === r;
              return (
                <button
                  key={r}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setRoom(r)}
                  className={`px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.08em] rounded-[2px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#141210] text-[#F4F1EA] dark:bg-[#F4F1EA] dark:text-[#141210] font-medium'
                      : 'bg-[#EBE6DC] dark:bg-[#171512] text-[#524C44] dark:text-[#ABA396] hover:text-[#141210] dark:hover:text-[#F4F1EA]'
                  }`}
                >
                  {r}
                </button>
              );
            })}
          </div>

          {/* Search Field */}
          <div className="relative w-full lg:w-72 shrink-0">
            <Search
              className="w-4 h-4 text-[#8C6937] dark:text-[#D6B47C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="portfolio-search" className="sr-only">
              Search projects by city, furniture type, or timber
            </label>
            <input
              id="portfolio-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Thane, Teak, TV unit..."
              className="w-full pl-10 pr-4 py-2 text-sm rounded-[2px] bg-[#FCFBF8] dark:bg-[#151310] border border-[#D8D0C2] dark:border-white/14 text-[#141210] dark:text-[#F4F1EA] placeholder:text-[#8A8277] focus:outline-none focus:border-[#8C6937] dark:focus:border-[#D6B47C]"
            />
          </div>
        </div>

        {/* Wood Species Filter + Live Result Count */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by timber species">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#736B60] dark:text-[#9F978C] mr-1">
              Timber:
            </span>
            {WOOD_FILTERS.map((w) => {
              const active = wood === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setWood(w.id)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 font-mono text-[11px] rounded-[2px] border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#8C6937] dark:border-[#D6B47C] bg-[#8C6937]/10 dark:bg-[#D6B47C]/12 text-[#8C6937] dark:text-[#D6B47C]'
                      : 'border-[#DFD8CB] dark:border-white/12 text-[#5C554C] dark:text-[#ABA396] hover:border-[#8C6937]/60'
                  }`}
                >
                  {w.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 font-mono text-[11px] text-[#736B60] dark:text-[#9F978C]">
            <span className="tabular-nums">
              Showing {filtered.length} of {PORTFOLIO_PROJECTS.length} case studies
            </span>
            {(room !== 'All' || wood !== 'all' || query.trim() !== '') && (
              <button
                type="button"
                onClick={() => {
                  setRoom('All');
                  setWood('all');
                  setQuery('');
                }}
                className="text-[#8C6937] dark:text-[#D6B47C] underline underline-offset-4 cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid or Empty State */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center border border-[#DFD8CB] dark:border-white/12 rounded-[2px] bg-[#FCFBF8] dark:bg-[#151310] px-6">
          <h2 className="font-serif text-3xl font-light text-[#141210] dark:text-[#F4F1EA] mb-2">
            No matching documented builds found.
          </h2>
          <p className="text-sm text-[#5C554C] dark:text-[#ABA396] mb-6 max-w-md mx-auto">
            We fabricate bespoke pieces beyond our listed examples. Clear your filters or estimate
            your custom piece directly.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => {
                setRoom('All');
                setWood('all');
                setQuery('');
              }}
              className="px-5 py-2.5 text-xs font-mono uppercase tracking-[0.1em] rounded-[2px] border border-[#D4CBB9] dark:border-white/15 cursor-pointer"
            >
              Show All Projects
            </button>
            <button
              type="button"
              onClick={onStartEstimate}
              className="px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] rounded-[2px] bg-[#141210] dark:bg-[#F4F1EA] hover:bg-[#8C6937] dark:hover:bg-[#D6B47C] text-[#F4F1EA] dark:text-[#141210] transition-colors cursor-pointer"
            >
              Open Budget Estimator
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((project) => (
            <article
              key={project.id}
              className="flex flex-col bg-[#FCFBF8] dark:bg-[#151310] border border-[#DFD8CB] dark:border-white/10 rounded-[2px] overflow-hidden transition-all duration-300 hover:border-[#8C6937]/60 dark:hover:border-[#D6B47C]/50"
            >
              <button
                type="button"
                onClick={() => openProject(project, 'portfolio-card-image')}
                aria-label={`Inspect case study: ${project.title}`}
                data-cursor="INSPECT"
                className="aspect-[4/3] w-full overflow-hidden text-left cursor-pointer group bg-[#0E0D0B]"
              >
                <ResilientImage
                  src={project.image}
                  alt={project.alt}
                  className="w-full h-full group-hover:scale-[1.03] transition-transform duration-700"
                />
              </button>

              <div className="p-6 flex flex-col flex-1">
                <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#736B60] dark:text-[#9F978C] mb-2.5">
                  <span>{project.room}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.location}</span>
                  {project.isBeforeAfter && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#8C6937] dark:text-[#D6B47C]">
                        Before / After
                      </span>
                    </>
                  )}
                </div>

                <h2 className="font-serif text-2xl font-light text-[#141210] dark:text-[#F4F1EA] leading-snug mb-2">
                  {project.title}
                </h2>

                <p className="text-xs text-[#3F6337] dark:text-[#8EB57E] font-medium mb-5">
                  Disclosed material: {project.woodLabel}
                </p>

                <div className="mt-auto pt-4 border-t border-[#EAE3D7] dark:border-white/10 flex items-end justify-between gap-3">
                  <div>
                    <p className="font-mono text-sm font-medium text-[#141210] dark:text-[#F4F1EA] tabular-nums">
                      {project.budgetRange}
                    </p>
                    <p className="text-[11px] font-mono text-[#736B60] dark:text-[#9F978C] tabular-nums mt-0.5">
                      Completed in {project.timelineDays} days
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openProject(project, 'portfolio-card-link')}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#8C6937] dark:text-[#D6B47C] hover:text-[#141210] dark:hover:text-[#F4F1EA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Case Study</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Case Study Lightbox Modal */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-modal-title"
          className="fixed inset-0 z-50 bg-[#0E0D0B]/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveProject(null);
          }}
        >
          <div className="relative w-full max-w-4xl bg-[#F4F1EA] dark:bg-[#141210] text-[#141210] dark:text-[#F4F1EA] rounded-[2px] border border-[#DFD8CB] dark:border-white/14 overflow-hidden max-h-[90vh] flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-[#DFD8CB] dark:border-white/10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <BrandLogo variant="mark" size="sm" tone="auto" />
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#736B60] dark:text-[#9F978C] truncate">
                  {activeProject.room} · {activeProject.location} · {activeProject.timelineDays} Days
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close case study"
                className="w-9 h-9 inline-flex items-center justify-center rounded-[2px] hover:bg-[#EAE4D8] dark:hover:bg-white/10 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
              <div>
                <h2
                  id="case-study-modal-title"
                  className="font-serif text-3xl sm:text-4xl font-light leading-tight mb-2"
                >
                  {activeProject.title}
                </h2>
                <p className="font-mono text-sm text-[#8C6937] dark:text-[#D6B47C] tabular-nums">
                  Budget Band: {activeProject.budgetRange}
                </p>
              </div>

              {activeProject.isBeforeAfter ? (
                <BeforeAfterSlider imageSrc={activeProject.image} />
              ) : (
                <div className="aspect-[16/10] w-full rounded-[2px] overflow-hidden bg-[#0E0D0B]">
                  <ResilientImage
                    src={activeProject.image}
                    alt={activeProject.alt}
                    className="w-full h-full"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div>
                  <h3 className="font-serif text-xl font-light text-[#141210] dark:text-[#F4F1EA] mb-2">
                    Homeowner Challenge
                  </h3>
                  <p className="text-sm text-[#524C44] dark:text-[#BDB5A8] leading-relaxed">
                    {activeProject.challenge}
                  </p>
                </div>
                <div>
                  <h3 className="font-serif text-xl font-light text-[#141210] dark:text-[#F4F1EA] mb-2">
                    Workshop Craft Solution
                  </h3>
                  <p className="text-sm text-[#524C44] dark:text-[#BDB5A8] leading-relaxed">
                    {activeProject.solution}
                  </p>
                </div>
              </div>

              <div className="p-5 rounded-[2px] bg-[#FCFBF8] dark:bg-[#191714] border border-[#DFD8CB] dark:border-white/10 space-y-2 text-sm">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#3F6337] dark:text-[#8EB57E]">
                  Transparent Material Disclosure
                </p>
                <p className="text-[#141210] dark:text-[#F4F1EA]">
                  {activeProject.materialDisclosure}
                </p>
                <p className="text-xs text-[#6A635A] dark:text-[#9F978C]">
                  Finish Applied: {activeProject.finishSpec}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#DFD8CB] dark:border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    const title = activeProject.title;
                    setActiveProject(null);
                    onOpenBooking(`Similar Quote Request: ${title}`);
                  }}
                  className="px-6 py-3.5 rounded-[2px] bg-[#141210] dark:bg-[#F4F1EA] hover:bg-[#8C6937] dark:hover:bg-[#D6B47C] text-[#F4F1EA] dark:text-[#141210] text-xs font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
                >
                  Request a Similar Quote
                </button>
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#6A635A] dark:text-[#ABA396] hover:text-[#141210] dark:hover:text-[#F4F1EA] cursor-pointer"
                >
                  Back to Portfolio
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
