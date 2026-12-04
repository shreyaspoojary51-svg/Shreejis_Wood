import { WoodSpeciesId } from '../data/catalog';
import { EstimatorCategoryId, FinishId, formatINR } from './estimator';

export type AtelierPieceId = 'table' | 'bed' | 'sofa';
export type AtelierTimberId = 'burma-teak' | 'sheesham' | 'rosewood' | 'smoked-walnut';
export type AtelierFinishId = 'natural-oil' | 'matte-melamine' | 'pu-satin';
export type AtelierCameraPresetId = 'architectural' | 'joinery-macro' | 'top-grain';

export interface AtelierPieceSpec {
  id: AtelierPieceId;
  code: string;
  name: string;
  shortLabel: string;
  dimensionsLabel: string;
  estimatorCategory: EstimatorCategoryId;
  basePrice: number;
  leadTime: string;
  joineryHighlight: string;
}

export const ATELIER_PIECES: AtelierPieceSpec[] = [
  {
    id: 'table',
    code: '01',
    name: 'Mortise & Tenon Dining Table',
    shortLabel: 'Dining Table',
    dimensionsLabel: '6.0 × 3.5 ft · 1.5" Solid Slab',
    estimatorCategory: 'dining',
    basePrice: 52000,
    leadTime: '21 – 26 days',
    joineryHighlight: 'Drawbore hardwood dowels + sliding dovetail battens',
  },
  {
    id: 'bed',
    code: '02',
    name: 'Slatted Headboard King Bed',
    shortLabel: 'Slatted King Bed',
    dimensionsLabel: '6.5 × 6.0 ft · Solid Rails + BWR Base',
    estimatorCategory: 'bed',
    basePrice: 48000,
    leadTime: '18 – 22 days',
    joineryHighlight: 'Solid timber perimeter rails + central load spine (zero MDF)',
  },
  {
    id: 'sofa',
    code: '03',
    name: 'Kasheli Solid-Frame 3-Seater Sofa',
    shortLabel: 'Kasheli Sofa',
    dimensionsLabel: '7.0 × 3.0 ft · 40-Density Linen',
    estimatorCategory: 'sofa',
    basePrice: 46000,
    leadTime: '21 – 25 days',
    joineryHighlight: 'Exposed heartwood rear dowel slats + mortised arm frames',
  },
];

export function getAtelierPieceSpec(id: AtelierPieceId): AtelierPieceSpec {
  return ATELIER_PIECES.find((p) => p.id === id) ?? ATELIER_PIECES[0];
}

export function computeAtelierLivePriceRange(
  pieceId: AtelierPieceId,
  timberId: AtelierTimberId,
  finishId: AtelierFinishId
): { minPrice: number; maxPrice: number; rangeText: string } {
  const piece = getAtelierPieceSpec(pieceId);
  const timberMultiplier =
    timberId === 'burma-teak'
      ? 1.32
      : timberId === 'rosewood'
      ? 1.38
      : timberId === 'smoked-walnut'
      ? 1.12
      : 1.0;
  const finishAdd = finishId === 'pu-satin' ? 6500 : finishId === 'matte-melamine' ? 3000 : 0;
  const center = Math.round((piece.basePrice * timberMultiplier + finishAdd) / 500) * 500;
  const minPrice = Math.round((center * 0.92) / 500) * 500;
  const maxPrice = Math.round((center * 1.14) / 500) * 500;
  return {
    minPrice,
    maxPrice,
    rangeText: `${formatINR(minPrice)} – ${formatINR(maxPrice)}`,
  };
}

export interface AtelierTimberSpec {
  id: AtelierTimberId;
  name: string;
  origin: string;
  densityKgM3: string;
  moistureSpec: string;
  baseHex: string;
  grainHex: string;
  poreHex: string;
  swatchHex: string;
  ringScale: number;
  grainContrast: number;
  estimatorWood: WoodSpeciesId;
  note: string;
}

export interface AtelierFinishSpec {
  id: AtelierFinishId;
  label: string;
  shortLabel: string;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  envMapIntensity: number;
  estimatorFinish: FinishId;
  tactileNote: string;
}

export interface AtelierCameraPreset {
  id: AtelierCameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export const ATELIER_TIMBERS: AtelierTimberSpec[] = [
  {
    id: 'burma-teak',
    name: 'Burma Teak',
    origin: 'Kiln-Seasoned Heartwood',
    densityKgM3: '660 kg/m³',
    moistureSpec: '10–12% MC',
    baseHex: '#9C6937',
    grainHex: '#633C19',
    poreHex: '#42250E',
    swatchHex: '#9A6533',
    ringScale: 6.2,
    grainContrast: 0.42,
    estimatorWood: 'burma-teak',
    note: 'Rich natural silica oils resist Mumbai monsoon humidity for decades.',
  },
  {
    id: 'sheesham',
    name: 'Seasoned Sheesham',
    origin: 'North Indian Rosewood',
    densityKgM3: '780 kg/m³',
    moistureSpec: '9–11% MC',
    baseHex: '#7A4626',
    grainHex: '#42200E',
    poreHex: '#281106',
    swatchHex: '#764324',
    ringScale: 8.5,
    grainContrast: 0.58,
    estimatorWood: 'sheesham',
    note: 'Dramatic interlocked grain with exceptional load-bearing strength.',
  },
  {
    id: 'rosewood',
    name: 'Heritage Rosewood',
    origin: 'Deep Claret Heartwood',
    densityKgM3: '820 kg/m³',
    moistureSpec: '10% MC',
    baseHex: '#5B2B1D',
    grainHex: '#2D110A',
    poreHex: '#180704',
    swatchHex: '#5A2A1C',
    ringScale: 7.4,
    grainContrast: 0.52,
    estimatorWood: 'burma-teak',
    note: 'Heirloom burgundy-brown depth prized for statement dining tables.',
  },
  {
    id: 'smoked-walnut',
    name: 'Smoked Walnut',
    origin: 'Hand-Stained Solid Teak',
    densityKgM3: '660 kg/m³',
    moistureSpec: '10–12% MC',
    baseHex: '#4E3929',
    grainHex: '#281B11',
    poreHex: '#170E08',
    swatchHex: '#483424',
    ringScale: 6.8,
    grainContrast: 0.46,
    estimatorWood: 'sheesham',
    note: 'Architectural dark espresso tone with open tactile wood grain.',
  },
];

export const ATELIER_FINISHES: AtelierFinishSpec[] = [
  {
    id: 'natural-oil',
    label: 'Hand-Rubbed Matte Oil',
    shortLabel: 'Matte Oil',
    roughness: 0.72,
    clearcoat: 0.05,
    clearcoatRoughness: 0.7,
    envMapIntensity: 0.65,
    estimatorFinish: 'natural-oil',
    tactileNote: 'Open-pore raw timber touch · zero plastic sheen',
  },
  {
    id: 'matte-melamine',
    label: 'Satin Melamine',
    shortLabel: 'Satin',
    roughness: 0.38,
    clearcoat: 0.42,
    clearcoatRoughness: 0.32,
    envMapIntensity: 0.95,
    estimatorFinish: 'matte-melamine',
    tactileNote: 'Silky diffused luster · daily spill & heat resistant',
  },
  {
    id: 'pu-satin',
    label: 'Architectural High-Gloss PU',
    shortLabel: 'Gloss PU',
    roughness: 0.16,
    clearcoat: 0.92,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.35,
    estimatorFinish: 'pu-satin',
    tactileNote: 'Mirror-grade polyurethane depth · luxury sheen',
  },
];

export const ATELIER_CAMERA_PRESETS: AtelierCameraPreset[] = [
  {
    id: 'architectural',
    label: '3/4 Studio',
    position: [3.25, 2.05, 3.65],
    target: [0, 0.48, 0],
  },
  {
    id: 'joinery-macro',
    label: 'Joinery Close-Up',
    position: [1.95, 1.05, 1.95],
    target: [0.55, 0.62, 0.32],
  },
  {
    id: 'top-grain',
    label: 'Top Grain',
    position: [0.08, 3.65, 1.35],
    target: [0, 0.72, 0],
  },
];

export interface ExplodedOffsets {
  topSlabY: number;
  battensY: number;
  frontBackApronZ: number;
  sideApronX: number;
  drawerZ: number;
  dowelOutward: number;
  stretcherY: number;
  ferruleDropY: number;
}

/**
 * Pure deterministic calculation for exploded mortise-and-tenon joinery view.
 * `factor` is clamped to [0, 1].
 */
export function computeExplodedOffsets(factor: number): ExplodedOffsets {
  const t = Math.max(0, Math.min(1, factor));
  return {
    topSlabY: t * 0.56,
    battensY: t * 0.34,
    frontBackApronZ: t * 0.28,
    sideApronX: t * 0.32,
    drawerZ: t * 0.62,
    dowelOutward: t * 0.24,
    stretcherY: -t * 0.16,
    ferruleDropY: -t * 0.14,
  };
}

export interface HeroScrollTransforms {
  imageScale: number;
  imageTranslateY: number;
  contentOpacity: number;
  contentTranslateY: number;
}

/**
 * Pure deterministic transform math for scroll-scrubbed architectural hero.
 * `progress` is clamped to [0, 1].
 */
export function computeHeroScrollTransforms(progress: number): HeroScrollTransforms {
  const p = Math.max(0, Math.min(1, progress));
  return {
    imageScale: Number((1 + p * 0.12).toFixed(4)),
    imageTranslateY: Number((p * 42).toFixed(2)),
    contentOpacity: Number((1 - p * 0.45).toFixed(4)),
    contentTranslateY: Number((-p * 26).toFixed(2)),
  };
}

/**
 * Pure deterministic calculation for horizontal gallery scroll track.
 */
export function computeHorizontalTrackState(progress: number, slideCount: number): {
  clampedProgress: number;
  activeSlideIndex: number;
} {
  const clampedProgress = Math.max(0, Math.min(1, progress));
  const safeCount = Math.max(1, slideCount);
  const rawIdx = Math.round(clampedProgress * (safeCount - 1));
  return {
    clampedProgress,
    activeSlideIndex: Math.max(0, Math.min(safeCount - 1, rawIdx)),
  };
}

export function getAtelierTimberSpec(id: AtelierTimberId): AtelierTimberSpec {
  return ATELIER_TIMBERS.find((t) => t.id === id) ?? ATELIER_TIMBERS[0];
}

export function getAtelierFinishSpec(id: AtelierFinishId): AtelierFinishSpec {
  return ATELIER_FINISHES.find((f) => f.id === id) ?? ATELIER_FINISHES[1];
}
