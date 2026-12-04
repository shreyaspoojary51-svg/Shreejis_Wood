import { EstimatorCategoryId } from './estimator';

export type RoomBlueprintPresetId = 'living-sofa' | 'master-bed' | 'dining-alcove';

export interface RoomBlueprintPreset {
  id: RoomBlueprintPresetId;
  label: string;
  estimatorCategory: EstimatorCategoryId;
  furnitureName: string;
  defaultRoomW: number; // ft
  defaultRoomL: number; // ft
  defaultItemW: number; // ft
  defaultItemD: number; // ft
  minWalkwayFt: number; // ergonomic minimum clearance around piece
  minItemW: number;
  maxItemW: number;
  minItemD: number;
  maxItemD: number;
}

export const ROOM_BLUEPRINT_PRESETS: Record<RoomBlueprintPresetId, RoomBlueprintPreset> = {
  'living-sofa': {
    id: 'living-sofa',
    label: 'Living Room · 3-Seater Sofa',
    estimatorCategory: 'sofa',
    furnitureName: 'Kasheli Solid-Frame Sofa',
    defaultRoomW: 12,
    defaultRoomL: 15,
    defaultItemW: 7.0,
    defaultItemD: 3.0,
    minWalkwayFt: 2.5,
    minItemW: 5.5,
    maxItemW: 9.0,
    minItemD: 2.6,
    maxItemD: 3.6,
  },
  'master-bed': {
    id: 'master-bed',
    label: 'Master Bedroom · Storage Bed',
    estimatorCategory: 'bed',
    furnitureName: 'Slatted Headboard Bed',
    defaultRoomW: 11,
    defaultRoomL: 12,
    defaultItemW: 6.0,
    defaultItemD: 6.5,
    minWalkwayFt: 2.0,
    minItemW: 5.0,
    maxItemW: 7.0,
    minItemD: 6.0,
    maxItemD: 7.0,
  },
  'dining-alcove': {
    id: 'dining-alcove',
    label: 'Dining Area · Teak Table',
    estimatorCategory: 'dining',
    furnitureName: 'Six-Seater Teak Dining',
    defaultRoomW: 10,
    defaultRoomL: 12,
    defaultItemW: 6.0,
    defaultItemD: 3.5,
    minWalkwayFt: 2.8,
    minItemW: 4.5,
    maxItemW: 8.0,
    minItemD: 3.0,
    maxItemD: 4.0,
  },
};

export interface RoomFitInput {
  presetId: RoomBlueprintPresetId;
  roomWidthFt: number;
  roomLengthFt: number;
  itemWidthFt: number;
  itemDepthFt: number;
  serviceLiftHeightFt: number;
}

export interface RoomFitResult {
  sideClearanceEachFt: number;
  frontClearanceFt: number;
  footprintPercent: number;
  ergonomicStatus: 'optimal' | 'snug' | 'tight';
  ergonomicHeadline: string;
  ergonomicAdvice: string;
  liftDiagonalFt: number;
  liftStatus: 'single-piece' | 'split-frame';
  liftAdvice: string;
}

/**
 * Pure deterministic architectural walkway & apartment service-lift clearance calculator.
 * Helps MMR high-rise buyers verify exact fit before ordering custom solid-wood builds.
 */
export function calculateRoomFit(input: RoomFitInput): RoomFitResult {
  const preset = ROOM_BLUEPRINT_PRESETS[input.presetId];
  const roomW = Math.max(7, Math.min(24, input.roomWidthFt));
  const roomL = Math.max(8, Math.min(26, input.roomLengthFt));
  const itemW = Math.max(preset.minItemW, Math.min(preset.maxItemW, input.itemWidthFt));
  const itemD = Math.max(preset.minItemD, Math.min(preset.maxItemD, input.itemDepthFt));
  const liftH = Math.max(6.2, Math.min(9.0, input.serviceLiftHeightFt));

  const sideClearanceEachFt = Number(Math.max(0, (roomW - itemW) / 2).toFixed(2));
  const frontClearanceFt = Number(Math.max(0, roomL - itemD - 0.5).toFixed(2));
  const footprintPercent = Math.min(100, Math.round(((itemW * itemD) / (roomW * roomL)) * 100));

  const minClearance = Math.min(sideClearanceEachFt, frontClearanceFt);
  let ergonomicStatus: 'optimal' | 'snug' | 'tight' = 'optimal';
  let ergonomicHeadline = 'Optimal Walkway & Chair Clearance';
  let ergonomicAdvice = `Leaves ${sideClearanceEachFt} ft on each side and ${frontClearanceFt} ft front walkway — effortless daily movement and monsoon air circulation.`;

  if (minClearance < preset.minWalkwayFt * 0.65) {
    ergonomicStatus = 'tight';
    ergonomicHeadline = 'Tight Room Clearance — Custom Scaling Recommended';
    ergonomicAdvice = `Side clearance drops to ${sideClearanceEachFt} ft. We recommend trimming width by 0.5–1.0 ft during our free Kasheli measurement visit.`;
  } else if (minClearance < preset.minWalkwayFt) {
    ergonomicStatus = 'snug';
    ergonomicHeadline = 'Snug Apartment Fit — Verify Skirting & Door Swing';
    ergonomicAdvice = `Fits comfortably with ${sideClearanceEachFt} ft side clearance; our carpenter will check switchboards and door swing radius before milling.`;
  }

  // Standard MMR apartment elevator cab depth ~5.0 ft; diagonal clearance check against longest piece span
  const liftDiagonalFt = Number(Math.hypot(liftH, 4.6).toFixed(1));
  const longestSpan = Math.max(itemW, itemD);
  const liftStatus: 'single-piece' | 'split-frame' =
    longestSpan <= liftDiagonalFt - 1.1 ? 'single-piece' : 'split-frame';

  const liftAdvice =
    liftStatus === 'single-piece'
      ? `Clears a ${liftH.toFixed(1)} ft apartment lift (${liftDiagonalFt} ft diagonal) as a single rigid frame.`
      : `Longest span (${longestSpan.toFixed(1)} ft) approaches lift limits — we engineer concealed knockdown mortise bolts for seamless flat entry.`;

  return {
    sideClearanceEachFt,
    frontClearanceFt,
    footprintPercent,
    ergonomicStatus,
    ergonomicHeadline,
    ergonomicAdvice,
    liftDiagonalFt,
    liftStatus,
    liftAdvice,
  };
}
