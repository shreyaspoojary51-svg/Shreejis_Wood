import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import {
  PORTFOLIO_PROJECTS,
  PortfolioProject,
  RoomCategory,
  WoodSpeciesId,
} from '../data/catalog';
import { filterPortfolioProjects } from '../utils/filters';
import { ResilientImage } from './ResilientImage';
import { BeforeAfterSlider } from './BeforeAfterSlider';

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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="pt-24 sm:pt-28 pb-24 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="max-w-3xl mb-12">
        <p className="text-xs font-medium text-[#9A5616] dark:text-[#E29A52] mb-3">
          Documented Installations · Bhiwandi, Thane, Kalyan &amp; Mumbai
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl font-semibold tracking-tight text-[#1F1C18] dark:text-[#F0ECE4] leading-[1.08] mb-4">
          Real homes, disclosed wood species, honest budget ranges.
        </h1>
        <p className="text-base text-[#5A534A] dark:text-[#BDB5A8] leading-relaxed">
          Every build below states the exact timber species, plywood grade where used, realistic
          turnaround days, and cost band—so you judge craft with clarity before calling.
        </p>
      </div>

      {/* Interactive Filter Controls */}
      <div className="pb-8 mb-10 border-b border-[#E5DDD0] dark:border-[#2E2A24] space-y-5">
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
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1F1C18] text-[#FAF8F3] dark:bg-[#C8792A] dark:text-white'
                      : 'bg-[#F2EDE4] dark:bg-[#24201B] text-[#4E4840] dark:text-[#C4BCB0] hover:text-[#1F1C18] dark:hover:text-[#FAF8F3]'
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
              className="w-4 h-4 text-[#7A7267] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
              className="w-full pl-10 pr-4 py-2 text-sm rounded-md bg-white dark:bg-[#201D19] border border-[#DFD6C7] dark:border-[#342F28] text-[#1F1C18] dark:text-[#F0ECE4] placeholder:text-[#8A8277]"
            />
          </div>
        </div>

        {/* Wood Species Filter + Live Result Count */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by timber species">
            <span className="text-xs font-medium text-[#6B6257] dark:text-[#ABA396] mr-1">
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
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#C8792A] bg-[#C8792A]/10 text-[#9A5616] dark:text-[#E8B178]'
                      : 'border-[#E2D9C9] dark:border-[#342F28] text-[#5A534A] dark:text-[#ABA396] hover:border-[#C8792A]/60'
                  }`}
                >
                  {w.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-[#6B6257] dark:text-[#ABA396]">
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
                className="text-[#9A5616] dark:text-[#E29A52] underline underline-offset-4 cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid or Empty State */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center border border-[#E5DDD0] dark:border-[#2E2A24] rounded-md bg-white dark:bg-[#201D19]">
          <h2 className="font-serif text-2xl font-semibold text-[#1F1C18] dark:text-[#F0ECE4] mb-2">
            No matching documented builds found.
          </h2>
          <p className="text-sm text-[#5A534A] dark:text-[#ABA396] mb-6 max-w-md mx-auto">
            We fabricate bespoke pieces beyond our listed examples. Clear your filters or estimate
            your custom piece directly.
          </p>
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => {
                setRoom('All');
                setWood('all');
                setQuery('');
              }}
              className="px-4 py-2 text-sm font-medium rounded-md border border-[#D4C9B8] dark:border-[#3D372E] cursor-pointer"
            >
              Show All Projects
            </button>
            <button
              type="button"
              onClick={onStartEstimate}
              className="px-4 py-2 text-sm font-semibold rounded-md bg-[#C8792A] text-white cursor-pointer"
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
              className="flex flex-col bg-white dark:bg-[#201D19] border border-[#E5DDD0] dark:border-[#2E2A24] rounded-md overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
            >
              <button
                type="button"
                onClick={() => setActiveProject(project)}
                aria-label={`Inspect case study: ${project.title}`}
                className="aspect-[4/3] w-full overflow-hidden text-left cursor-pointer group"
              >
                <ResilientImage
                  src={project.image}
                  alt={project.alt}
                  className="w-full h-full group-hover:scale-[1.03] transition-transform duration-500"
                />
              </button>

              <div className="p-6 flex flex-col flex-1">
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#6B6257] dark:text-[#ABA396] mb-2">
                  <span>{project.room}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.location}</span>
                  {project.isBeforeAfter && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#9A5616] dark:text-[#E29A52] font-medium">
                        Before/After Available
                      </span>
                    </>
                  )}
                </div>

                <h2 className="font-serif text-2xl font-semibold text-[#1F1C18] dark:text-[#F0ECE4] leading-snug mb-2">
                  {project.title}
                </h2>

                <p className="text-xs text-[#4D6B42] dark:text-[#8EB57E] font-medium mb-4">
                  Disclosed material: {project.woodLabel}
                </p>

                <div className="mt-auto pt-4 border-t border-[#ECE4D8] dark:border-[#2E2A24] flex items-end justify-between gap-3">
                  <div>
                    <p className="font-mono text-sm font-medium text-[#1F1C18] dark:text-[#F0ECE4] tabular-nums">
                      {project.budgetRange}
                    </p>
                    <p className="text-xs text-[#6B6257] dark:text-[#ABA396] tabular-nums">
                      Completed in {project.timelineDays} days
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveProject(project)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A5616] dark:text-[#E29A52] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>View Case Study</span>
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
          className="fixed inset-0 z-50 bg-[#161411]/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveProject(null);
          }}
        >
          <div className="relative w-full max-w-4xl bg-[#FAF8F3] dark:bg-[#1B1815] text-[#1F1C18] dark:text-[#F0ECE4] rounded-md border border-[#E5DDD0] dark:border-[#342F28] overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[#E5DDD0] dark:border-[#2E2A24] flex items-center justify-between gap-4">
              <div className="text-xs text-[#6B6257] dark:text-[#ABA396]">
                {activeProject.room} · {activeProject.location} · {activeProject.timelineDays} Days
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close case study"
                className="w-9 h-9 inline-flex items-center justify-center rounded-md hover:bg-[#EFE8DC] dark:hover:bg-[#2A2620] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
              <div>
                <h2
                  id="case-study-modal-title"
                  className="font-serif text-3xl sm:text-4xl font-semibold leading-tight mb-2"
                >
                  {activeProject.title}
                </h2>
                <p className="font-mono text-base text-[#9A5616] dark:text-[#E29A52] tabular-nums">
                  Budget Band: {activeProject.budgetRange}
                </p>
              </div>

              {activeProject.isBeforeAfter ? (
                <BeforeAfterSlider imageSrc={activeProject.image} />
              ) : (
                <div className="aspect-[16/10] w-full rounded-md overflow-hidden">
                  <ResilientImage
                    src={activeProject.image}
                    alt={activeProject.alt}
                    className="w-full h-full"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div>
                  <h3 className="font-serif text-xl font-semibold mb-2">Homeowner Challenge</h3>
                  <p className="text-sm text-[#4E4840] dark:text-[#C4BCB0] leading-relaxed">
                    {activeProject.challenge}
                  </p>
                </div>
                <div>
                  <h3 className="font-serif text-xl font-semibold mb-2">Workshop Craft Solution</h3>
                  <p className="text-sm text-[#4E4840] dark:text-[#C4BCB0] leading-relaxed">
                    {activeProject.solution}
                  </p>
                </div>
              </div>

              <div className="p-5 rounded-md bg-white dark:bg-[#231F1A] border border-[#E5DDD0] dark:border-[#342F28] space-y-2 text-sm">
                <p className="font-semibold text-[#4D6B42] dark:text-[#8EB57E]">
                  Transparent Material Disclosure
                </p>
                <p className="text-[#1F1C18] dark:text-[#F0ECE4]">
                  {activeProject.materialDisclosure}
                </p>
                <p className="text-xs text-[#6B6257] dark:text-[#ABA396]">
                  Finish Applied: {activeProject.finishSpec}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#E5DDD0] dark:border-[#2E2A24]">
                <button
                  type="button"
                  onClick={() => {
                    const title = activeProject.title;
                    setActiveProject(null);
                    onOpenBooking(`Similar Quote Request: ${title}`);
                  }}
                  className="px-6 py-3 rounded-md bg-[#C8792A] hover:bg-[#A9621F] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Request a Similar Quote
                </button>
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  className="text-sm text-[#5A534A] dark:text-[#ABA396] hover:text-[#1F1C18] dark:hover:text-[#F0ECE4] cursor-pointer"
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
