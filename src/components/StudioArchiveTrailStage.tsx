import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Images as ImagesIcon } from 'lucide-react';
import { BUSINESS_FACTS, IMAGES, PageRoute } from '../data/catalog';
import { shouldSpawnTrailPhoto } from '../utils/sensoryEffects';
import { ResilientImage } from './ResilientImage';

interface ArchivePhotoItem {
  src: string;
  label: string;
  locality: string;
}

const ARCHIVE_PHOTOS: ArchivePhotoItem[] = [
  { src: IMAGES.heroLiving, label: 'Burma Teak 3+1+1 Suite', locality: 'Kasheli, Bhiwandi' },
  { src: IMAGES.sheeshamBed, label: 'Slatted Sheesham King Bed', locality: 'Ghodbunder Rd, Thane' },
  { src: IMAGES.teakDining, label: 'Six-Seater Cane & Teak Dining', locality: 'Kalyan West' },
  { src: IMAGES.tvWardrobe, label: 'Fluted Wall Unit & Louvers', locality: 'Mira Road East' },
  { src: IMAGES.polishingTable, label: '5-Coat Satin Restoration', locality: 'Dargah Rd, Bhiwandi' },
  { src: IMAGES.workshopJoinery, label: 'Raw Heartwood Bench QC', locality: 'Kasheli Workshop' },
];

interface SpawnedTrailNode {
  id: number;
  x: number;
  y: number;
  rot: number;
  photo: ArchivePhotoItem;
}

interface StudioArchiveTrailStageProps {
  onNavigate: (page: PageRoute) => void;
}

export function StudioArchiveTrailStage({ onNavigate }: StudioArchiveTrailStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const followTextRef = useRef<HTMLDivElement | null>(null);
  const lastSpawnRef = useRef<{ x: number; y: number } | null>(null);
  const photoIdxRef = useRef(0);
  const nodeIdRef = useRef(1);
  const timersRef = useRef<number[]>([]);

  const [trailNodes, setTrailNodes] = useState<SpawnedTrailNode[]>([]);
  const [pointerInside, setPointerInside] = useState(false);
  const [mobilePreviewIdx, setMobilePreviewIdx] = useState(0);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const spawnNode = (x: number, y: number) => {
    const photo = ARCHIVE_PHOTOS[photoIdxRef.current % ARCHIVE_PHOTOS.length];
    photoIdxRef.current += 1;
    const id = nodeIdRef.current++;
    const rot = ((id % 5) - 2) * 3.5;

    setTrailNodes((prev) => [...prev.slice(-6), { id, x, y, rot, photo }]);

    const timerId = window.setTimeout(() => {
      setTrailNodes((prev) => prev.filter((item) => item.id !== id));
    }, 1450);
    timersRef.current.push(timerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Follow-Text cursor tracker (GPU transform directly on DOM ref — zero React re-renders)
    if (followTextRef.current) {
      followTextRef.current.style.transform = `translate3d(${Math.round(x + 18)}px, ${Math.round(y - 16)}px, 0)`;
    }

    const prev = lastSpawnRef.current;
    if (!prev || shouldSpawnTrailPhoto(prev.x, prev.y, x, y, 115)) {
      lastSpawnRef.current = { x, y };
      spawnNode(x, y);
    }
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse') {
      setPointerInside(true);
    }
  };

  const handlePointerLeave = () => {
    setPointerInside(false);
    lastSpawnRef.current = null;
  };

  const activeMobilePhoto = ARCHIVE_PHOTOS[mobilePreviewIdx];

  return (
    <section
      id="studio-archive-stage"
      aria-labelledby="archive-stage-heading"
      className="py-16 sm:py-24 bg-[#181512] text-[#FAF8F3] border-t border-[#2E2A24]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div
          ref={stageRef}
          data-testid="photo-trail-stage"
          onPointerMove={handlePointerMove}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          onClick={() => onNavigate('portfolio')}
          className="relative min-h-[380px] sm:min-h-[450px] rounded-[2px] border border-white/12 overflow-hidden bg-gradient-to-br from-[#171411] via-[#0E0D0B] to-[#16130F] flex flex-col items-center justify-center text-center px-6 py-14 cursor-pointer select-none"
        >
          {/* Subtle Architectural Grid Hairlines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-15"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(232,177,120,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(232,177,120,0.22) 1px, transparent 1px)',
              backgroundSize: '84px 84px',
            }}
          />

          {/* Distance-Gated Blooming Photo Trail Cards (Desktop Mouse Interaction) */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-10">
            {trailNodes.map((node) => (
              <div
                key={node.id}
                className="photo-trail-card absolute w-40 sm:w-48 rounded-sm overflow-hidden border border-[#E8B178]/40 bg-[#161411] shadow-2xl"
                style={
                  {
                    left: `${node.x}px`,
                    top: `${node.y}px`,
                    '--trail-rot': `${node.rot}deg`,
                  } as React.CSSProperties
                }
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <img
                    src={node.photo.src}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="px-2.5 py-1.5 bg-[#161411]/95 text-left">
                  <p className="text-[11px] font-medium text-[#FAF8F3] truncate">{node.photo.label}</p>
                  <p className="text-[10px] font-mono text-[#E8B178] truncate">{node.photo.locality}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Cursor Follow-Text Editorial Label (Desktop Fine Pointer) */}
          <div
            ref={followTextRef}
            aria-hidden="true"
            className={`hidden md:flex pointer-events-none absolute top-0 left-0 z-30 items-center gap-1.5 px-3 py-1.5 rounded-sm liquid-glass border border-[#E8B178]/45 text-[11px] font-mono text-[#FAF8F3] whitespace-nowrap transition-opacity duration-200 ${
              pointerInside ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <span>Explore {BUSINESS_FACTS.justdialPhotoCount}+ Real Builds</span>
            <ArrowRight className="w-3 h-3 text-[#E8B178]" />
          </div>

          {/* Center Editorial Focal Typography */}
          <div className="relative z-20 max-w-2xl pointer-events-none">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] uppercase text-[#D6B47C] mb-4">
              <ImagesIcon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kasheli &amp; MMR Client Archive · Move Cursor Across Stage</span>
            </p>
            <h2
              id="archive-stage-heading"
              className="font-serif text-4xl sm:text-6xl font-light tracking-[-0.02em] text-[#F4F1EA] leading-[1.03] mb-5"
            >
              {BUSINESS_FACTS.justdialPhotoCount}+ real homes furnished —{' '}
              <span className="italic font-light text-[#D6B47C]">zero stock catalogues.</span>
            </h2>
            <p className="text-sm sm:text-base font-light text-[#D4CCC0] leading-relaxed mb-8">
              Glide across this stage to trail real workshop &amp; home installations, or open the
              filterable portfolio to inspect room budgets, timelines, and timber disclosures.
            </p>

            {/* Mobile Tap Preview Strip */}
            <div
              className="md:hidden mb-6 pointer-events-auto"
              onClick={(e) => {
                e.stopPropagation();
                setMobilePreviewIdx((prev) => (prev + 1) % ARCHIVE_PHOTOS.length);
              }}
            >
              <div className="mx-auto max-w-[260px] rounded-[2px] overflow-hidden border border-[#D6B47C]/35 bg-[#0E0D0B]">
                <div className="aspect-[16/10] w-full">
                  <ResilientImage
                    src={activeMobilePhoto.src}
                    alt={activeMobilePhoto.label}
                    className="w-full h-full"
                  />
                </div>
                <div className="px-3 py-2 flex items-center justify-between text-left">
                  <div>
                    <p className="text-xs font-medium text-[#F4F1EA]">{activeMobilePhoto.label}</p>
                    <p className="text-[10px] font-mono text-[#D6B47C]">{activeMobilePhoto.locality}</p>
                  </div>
                  <span className="text-[10px] font-mono text-[#BDB4A7]">Tap next</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNavigate('portfolio');
              }}
              className="pointer-events-auto inline-flex items-center gap-2.5 px-7 py-3.5 rounded-[2px] bg-[#F4F1EA] hover:bg-[#D6B47C] text-[#141210] text-xs font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Open Full Project Portfolio</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
