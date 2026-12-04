export interface SunsetScrollState {
  warmOverlayOpacity: number;
  sunGlowTranslateY: number;
  sunGlowScale: number;
  glassShimmerPercent: number;
}

/**
 * Pure deterministic calculator for Golden-Hour Sunset scroll progression across the Hero.
 */
export function computeSunsetScrollState(progress: number): SunsetScrollState {
  const p = Math.max(0, Math.min(1, progress));
  return {
    warmOverlayOpacity: Number((0.12 + p * 0.42).toFixed(4)),
    sunGlowTranslateY: Number((-p * 36).toFixed(2)),
    sunGlowScale: Number((1 + p * 0.22).toFixed(4)),
    glassShimmerPercent: Number((15 + p * 70).toFixed(1)),
  };
}

export interface PourScrollState {
  pourScaleY: number;
  litStageCount: number;
}

/**
 * Pure deterministic calculator for the Liquid Amber Polish Pour Scroll spine
 * across the 5-chapter workshop process.
 */
export function computePourProgress(progress: number, totalStages = 5): PourScrollState {
  const clamped = Math.max(0, Math.min(1, progress));
  const safeStages = Math.max(1, totalStages);
  const litStageCount = Math.max(1, Math.min(safeStages, Math.ceil(clamped * safeStages)));
  return {
    pourScaleY: Number(Math.max(0.06, clamped).toFixed(4)),
    litStageCount,
  };
}

export interface GlassShard {
  id: number;
  clipPath: string;
  tx: number;
  ty: number;
  rot: number;
  delayMs: number;
}

/**
 * Generates deterministic polygonal frosted-glass shards covering a 100%x100% pane
 * with outward physics vectors for the "Shatter the Veneer Myth" interaction.
 */
export function generateGlassShards(): GlassShard[] {
  return [
    { id: 0, clipPath: 'polygon(0% 0%, 34% 0%, 26% 48%, 0% 38%)', tx: -72, ty: -58, rot: -24, delayMs: 0 },
    { id: 1, clipPath: 'polygon(34% 0%, 68% 0%, 58% 42%, 26% 48%)', tx: -12, ty: -82, rot: 14, delayMs: 25 },
    { id: 2, clipPath: 'polygon(68% 0%, 100% 0%, 100% 40%, 58% 42%)', tx: 78, ty: -62, rot: 28, delayMs: 15 },
    { id: 3, clipPath: 'polygon(0% 38%, 26% 48%, 32% 100%, 0% 100%)', tx: -84, ty: 66, rot: -32, delayMs: 35 },
    { id: 4, clipPath: 'polygon(26% 48%, 58% 42%, 64% 100%, 32% 100%)', tx: 8, ty: 88, rot: -11, delayMs: 45 },
    { id: 5, clipPath: 'polygon(58% 42%, 100% 40%, 100% 100%, 64% 100%)', tx: 86, ty: 72, rot: 26, delayMs: 20 },
  ];
}

/**
 * Clamps Book Flip spread transitions cleanly within [0, totalSpreads - 1].
 */
export function computeBookSpreadState(
  current: number,
  totalSpreads: number,
  action: 'next' | 'prev' | number
): number {
  const maxIdx = Math.max(0, totalSpreads - 1);
  if (action === 'next') return Math.min(maxIdx, current + 1);
  if (action === 'prev') return Math.max(0, current - 1);
  return Math.max(0, Math.min(maxIdx, Math.round(action)));
}

/**
 * Distance-gated spawning rule for the Studio Archive Photo Trail so trails stay rhythmic & refined.
 */
export function shouldSpawnTrailPhoto(
  prevX: number,
  prevY: number,
  x: number,
  y: number,
  minDistance = 115
): boolean {
  const dx = x - prevX;
  const dy = y - prevY;
  return Math.hypot(dx, dy) >= minDistance;
}

export type HomePackageId = '1bhk' | '2bhk' | '3bhk' | 'office';
export type HomePackageTimber = 'sheesham' | 'burma-teak';

export interface HomePackageLineItem {
  room: string;
  piece: string;
  spec: string;
  baseSheeshamPrice: number;
}

export interface HomePackageSpec {
  id: HomePackageId;
  label: string;
  tagline: string;
  timelineDays: string;
  items: HomePackageLineItem[];
}

export const HOME_PACKAGE_SPECS: Record<HomePackageId, HomePackageSpec> = {
  '1bhk': {
    id: '1bhk',
    label: '1BHK Essentials',
    tagline: 'Solid-wood living & master bedroom anchors built for compact Thane & Bhiwandi flats.',
    timelineDays: '22 – 28 days',
    items: [
      { room: 'Living', piece: 'Kasheli 3-Seater Solid Sofa + Center Table', spec: '7 ft · 40-density HR linen', baseSheeshamPrice: 54000 },
      { room: 'Bedroom', piece: 'Slatted Queen Storage Bed + 2 Side Tables', spec: '6.5 × 5 ft · Hydraulic BWR base', baseSheeshamPrice: 46000 },
      { room: 'Dining', piece: 'Compact 4-Seater Solid Wood Dining', spec: '4.5 × 3 ft · 4 cushioned chairs', baseSheeshamPrice: 36000 },
    ],
  },
  '2bhk': {
    id: '2bhk',
    label: '2BHK Complete Home',
    tagline: 'Our most requested MMR handover suite—coordinated timber grain across every room.',
    timelineDays: '28 – 36 days',
    items: [
      { room: 'Living', piece: '3+1+1 Solid Frame Sofa Suite & Coffee Table', spec: 'Custom wall fit · removable linen', baseSheeshamPrice: 74000 },
      { room: 'Master', piece: 'Slatted King Hydraulic Bed + Nightstands', spec: '6.5 × 6 ft · 125kg gas-lift', baseSheeshamPrice: 56000 },
      { room: 'Dining', piece: '6-Seater Chamfered Dining & Cane Chairs', spec: '6 × 3.5 ft · 1.5" solid plank top', baseSheeshamPrice: 54000 },
      { room: 'Media Wall', piece: 'Fluted TV Console & Louvered Credenza', spec: '9 ft · BWP ply + solid teak flutes', baseSheeshamPrice: 48000 },
    ],
  },
  '3bhk': {
    id: '3bhk',
    label: '3BHK Heirloom Residence',
    tagline: 'Full architectural timber furnishing with bespoke wardrobes, dining, and two solid beds.',
    timelineDays: '35 – 45 days',
    items: [
      { room: 'Living', piece: 'Bespoke L-Shape or 3+2 Solid Sofa + Center Table', spec: '9 × 7 ft · solid heartwood rails', baseSheeshamPrice: 92000 },
      { room: 'Master + Guest', piece: '1 King + 1 Queen Solid Storage Beds', spec: 'Mortise-and-tenon · zero MDF', baseSheeshamPrice: 98000 },
      { room: 'Dining', piece: '6-Seater Architectural Plinth Dining Set', spec: '6.5 × 3.5 ft · hand-woven cane', baseSheeshamPrice: 62000 },
      { room: 'Storage', piece: 'Louvered Master Wardrobe + Fluted TV Wall', spec: 'IS:710 BWP carcass + solid teak trim', baseSheeshamPrice: 108000 },
    ],
  },
  office: {
    id: 'office',
    label: 'Office / Trade Fit-Out',
    tagline: 'Bhiwandi textile offices, studios & boutiques—commercial PU finish with full GST billing.',
    timelineDays: '20 – 30 days',
    items: [
      { room: 'Boardroom', piece: '10-Seater Solid Conference Slab Table', spec: '10 × 4 ft · concealed wire tray', baseSheeshamPrice: 78000 },
      { room: 'Cabins', piece: '2 Executive Solid-Wood Director Desks', spec: '6 × 3 ft · brass pulls + credenza', baseSheeshamPrice: 68000 },
      { room: 'Reception', piece: 'Fluted Timber Reception Counter & Lounge', spec: 'Commercial high-wear matte PU', baseSheeshamPrice: 58000 },
    ],
  },
};

export interface HomePackageQuoteResult {
  packageSpec: HomePackageSpec;
  timberLabel: string;
  minTotal: number;
  maxTotal: number;
  showroomEquivalentMid: number;
  estimatedSavings: number;
  lineItems: { room: string; piece: string; spec: string; minPrice: number; maxPrice: number }[];
}

export function computeHomePackageQuote(
  planId: HomePackageId,
  timber: HomePackageTimber
): HomePackageQuoteResult {
  const spec = HOME_PACKAGE_SPECS[planId] ?? HOME_PACKAGE_SPECS['2bhk'];
  const mult = timber === 'burma-teak' ? 1.32 : 1.0;

  const lineItems = spec.items.map((item) => {
    const center = Math.round((item.baseSheeshamPrice * mult) / 1000) * 1000;
    const minPrice = Math.round((center * 0.94) / 1000) * 1000;
    const maxPrice = Math.round((center * 1.12) / 1000) * 1000;
    return {
      room: item.room,
      piece: item.piece,
      spec: item.spec,
      minPrice,
      maxPrice,
    };
  });

  const minTotal = lineItems.reduce((acc, row) => acc + row.minPrice, 0);
  const maxTotal = lineItems.reduce((acc, row) => acc + row.maxPrice, 0);
  const directMid = Math.round(((minTotal + maxTotal) / 2) / 1000) * 1000;
  // Mumbai retail showrooms carry 36% typical showroom rental & dealer markup
  const showroomEquivalentMid = Math.round((directMid * 1.36) / 1000) * 1000;
  const estimatedSavings = showroomEquivalentMid - directMid;

  return {
    packageSpec: spec,
    timberLabel: timber === 'burma-teak' ? 'Solid Burma / CP Teak' : 'Seasoned Solid Sheesham',
    minTotal,
    maxTotal,
    showroomEquivalentMid,
    estimatedSavings,
    lineItems,
  };
}

