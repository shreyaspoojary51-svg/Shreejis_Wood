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
