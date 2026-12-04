import { BUSINESS_FACTS, WoodSpeciesId } from '../data/catalog';

export type EstimatorCategoryId =
  | 'sofa'
  | 'bed'
  | 'dining'
  | 'tv-unit'
  | 'wardrobe'
  | 'polishing';

export type FinishId = 'natural-oil' | 'matte-melamine' | 'pu-satin' | 'antique-walnut';

export type AddonId = 'hydraulic-storage' | 'hand-carving' | 'custom-cushioning' | 'brass-hardware';

export interface EstimatorInput {
  category: EstimatorCategoryId;
  lengthFt: number;
  depthOrHeightFt: number;
  wood: WoodSpeciesId;
  finish: FinishId;
  addons: AddonId[];
  pincode: string;
}

export interface PincodeServiceability {
  valid: boolean;
  serviceable: boolean;
  zoneName: string;
  measurementNote: string;
  deliveryNote: string;
  extraDays: number;
}

export interface CostBreakdownItem {
  label: string;
  amount: number;
}

export interface EstimateResult {
  minPrice: number;
  maxPrice: number;
  minDays: number;
  maxDays: number;
  serviceability: PincodeServiceability;
  breakdown: CostBreakdownItem[];
}

export interface CategoryConfig {
  id: EstimatorCategoryId;
  label: string;
  shortDesc: string;
  basePrice: number;
  defaultLengthFt: number;
  minLengthFt: number;
  maxLengthFt: number;
  defaultDepthFt: number;
  minDepthFt: number;
  maxDepthFt: number;
  depthLabel: string;
  ratePerExtraSqFt: number;
  baseDays: number;
}

export const ESTIMATOR_CATEGORIES: CategoryConfig[] = [
  {
    id: 'sofa',
    label: 'Sofa / L-Shape Sectional',
    shortDesc: 'Solid frame seating with custom upholstery',
    basePrice: 38000,
    defaultLengthFt: 7,
    minLengthFt: 4,
    maxLengthFt: 14,
    defaultDepthFt: 3,
    minDepthFt: 2.5,
    maxDepthFt: 6,
    depthLabel: 'Depth / Chaise (ft)',
    ratePerExtraSqFt: 1850,
    baseDays: 19,
  },
  {
    id: 'bed',
    label: 'Designer Double Bed',
    shortDesc: 'Queen or King solid frame + optional storage',
    basePrice: 44000,
    defaultLengthFt: 6.5,
    minLengthFt: 6,
    maxLengthFt: 7.5,
    defaultDepthFt: 6,
    minDepthFt: 4.5,
    maxDepthFt: 7,
    depthLabel: 'Width (ft)',
    ratePerExtraSqFt: 1350,
    baseDays: 18,
  },
  {
    id: 'dining',
    label: 'Dining Table & Chairs',
    shortDesc: '4, 6, or 8-seater handcrafted dining set',
    basePrice: 46000,
    defaultLengthFt: 6,
    minLengthFt: 4,
    maxLengthFt: 9,
    defaultDepthFt: 3.5,
    minDepthFt: 3,
    maxDepthFt: 4.5,
    depthLabel: 'Table Width (ft)',
    ratePerExtraSqFt: 2100,
    baseDays: 20,
  },
  {
    id: 'tv-unit',
    label: 'Custom TV Wall Unit',
    shortDesc: 'Fluted drawers, paneling & concealed wiring',
    basePrice: 34000,
    defaultLengthFt: 8,
    minLengthFt: 5,
    maxLengthFt: 14,
    defaultDepthFt: 7,
    minDepthFt: 4,
    maxDepthFt: 10,
    depthLabel: 'Wall Height (ft)',
    ratePerExtraSqFt: 1150,
    baseDays: 18,
  },
  {
    id: 'wardrobe',
    label: 'Custom Wardrobe',
    shortDesc: 'Louvered or flush shutters, BWP/solid timber',
    basePrice: 52000,
    defaultLengthFt: 7,
    minLengthFt: 4,
    maxLengthFt: 12,
    defaultDepthFt: 8,
    minDepthFt: 6.5,
    maxDepthFt: 10,
    depthLabel: 'Height (ft)',
    ratePerExtraSqFt: 1450,
    baseDays: 22,
  },
  {
    id: 'polishing',
    label: 'Furniture Polishing & Restoration',
    shortDesc: 'Sanding, joint tightening & hand-rubbed coats',
    basePrice: 12000,
    defaultLengthFt: 6,
    minLengthFt: 3,
    maxLengthFt: 14,
    defaultDepthFt: 3.5,
    minDepthFt: 2,
    maxDepthFt: 6,
    depthLabel: 'Span / Coverage (ft)',
    ratePerExtraSqFt: 420,
    baseDays: 4,
  },
];

export const WOOD_MULTIPLIERS: Record<WoodSpeciesId, { label: string; factor: number; extraDays: number }> = {
  sheesham: { label: 'Seasoned Solid Sheesham', factor: 1.0, extraDays: 0 },
  'burma-teak': { label: 'Solid Indian / Burma Teak', factor: 1.34, extraDays: 3 },
  'bwr-veneer': { label: 'IS:710 BWR Ply + Natural Teak Veneer', factor: 0.92, extraDays: 0 },
};

export const FINISH_COSTS: Record<FinishId, { label: string; surcharge: number; extraDays: number }> = {
  'natural-oil': { label: 'Hand-Rubbed Natural Oil', surcharge: 0, extraDays: 0 },
  'matte-melamine': { label: 'Matte Satin Melamine', surcharge: 3500, extraDays: 1 },
  'pu-satin': { label: 'Heat-Resistant PU Satin', surcharge: 7500, extraDays: 2 },
  'antique-walnut': { label: 'Smoked Walnut Heritage Polish', surcharge: 5500, extraDays: 2 },
};

export const ADDON_OPTIONS: Record<AddonId, { label: string; price: number; extraDays: number }> = {
  'hydraulic-storage': { label: 'Heavy-Duty Hydraulic Lift Storage', price: 9500, extraDays: 2 },
  'hand-carving': { label: 'Hand-Carved Fluting / Detail', price: 8000, extraDays: 3 },
  'custom-cushioning': { label: 'Custom Mattress / Linen Upholstery', price: 11500, extraDays: 2 },
  'brass-hardware': { label: 'Solid Brass Handles & Soft-Close Hinges', price: 4500, extraDays: 0 },
};

export function checkPincodeServiceability(rawPincode: string): PincodeServiceability {
  const cleaned = rawPincode.replace(/\D/g, '');
  if (cleaned.length !== 6) {
    return {
      valid: false,
      serviceable: false,
      zoneName: 'Enter a 6-digit Maharashtra pincode',
      measurementNote: 'Free doorstep measurement across Bhiwandi, Thane, Kalyan & MMR.',
      deliveryNote: 'Enter pincode to check exact delivery terms.',
      extraDays: 0,
    };
  }

  if (cleaned === '421302' || cleaned === '421305' || cleaned === '421308') {
    return {
      valid: true,
      serviceable: true,
      zoneName: 'Bhiwandi / Kasheli / Kalher',
      measurementNote: 'Free same-day or next-day measurement visit',
      deliveryNote: 'Free direct workshop delivery & installation',
      extraDays: 0,
    };
  }

  if (cleaned.startsWith('4006')) {
    return {
      valid: true,
      serviceable: true,
      zoneName: 'Thane West & Ghodbunder Rd',
      measurementNote: 'Free doorstep measurement with wood swatches',
      deliveryNote: 'Free delivery above ₹50,000 · Flat ₹1,200 below',
      extraDays: 1,
    };
  }

  if (cleaned.startsWith('4213') || cleaned.startsWith('4212') || cleaned.startsWith('4210')) {
    return {
      valid: true,
      serviceable: true,
      zoneName: 'Kalyan / Dombivli / Ulhasnagar',
      measurementNote: 'Free doorstep measurement visit',
      deliveryNote: 'Scheduled workshop crew delivery & installation',
      extraDays: 1,
    };
  }

  if (cleaned.startsWith('4011') || cleaned.startsWith('4000') || cleaned.startsWith('4007')) {
    return {
      valid: true,
      serviceable: true,
      zoneName: 'Mira Road / Mumbai Suburbs / Navi Mumbai',
      measurementNote: 'Free doorstep measurement for orders above ₹35,000',
      deliveryNote: 'Padded-van MMR delivery & white-glove install',
      extraDays: 2,
    };
  }

  if (cleaned.startsWith('41') || cleaned.startsWith('42') || cleaned.startsWith('40')) {
    return {
      valid: true,
      serviceable: true,
      zoneName: 'Extended Maharashtra (Pune / Nashik Corridor)',
      measurementNote: 'Video measurement + swatch courier available',
      deliveryNote: 'Dedicated transport quoted transparently at order confirmation',
      extraDays: 4,
    };
  }

  return {
    valid: true,
    serviceable: false,
    zoneName: `Outside MMR Standard Zone (${cleaned})`,
    measurementNote: 'Currently serving Bhiwandi, Thane, Kalyan & Mumbai region directly.',
    deliveryNote: 'Bulk/trade orders outside Maharashtra can be discussed via our Trade Desk.',
    extraDays: 6,
  };
}

export function roundToNearest500(value: number): number {
  return Math.round(value / 500) * 500;
}

export function calculateEstimate(input: EstimatorInput): EstimateResult {
  const cat =
    ESTIMATOR_CATEGORIES.find((c) => c.id === input.category) ?? ESTIMATOR_CATEGORIES[0];
  const woodMeta = WOOD_MULTIPLIERS[input.wood] ?? WOOD_MULTIPLIERS.sheesham;
  const finishMeta = FINISH_COSTS[input.finish] ?? FINISH_COSTS['natural-oil'];

  const clampedLen = Math.max(cat.minLengthFt, Math.min(cat.maxLengthFt, input.lengthFt));
  const clampedDepth = Math.max(cat.minDepthFt, Math.min(cat.maxDepthFt, input.depthOrHeightFt));

  const baselineArea = cat.defaultLengthFt * cat.defaultDepthFt;
  const actualArea = clampedLen * clampedDepth;
  const areaDelta = actualArea - baselineArea;

  const sizeAdjustment = Math.round(areaDelta * cat.ratePerExtraSqFt);
  const basePlusSize = Math.max(cat.basePrice * 0.72, cat.basePrice + sizeAdjustment);

  // Polishing uses existing wood, so timber multiplier impact is milder (labor/oil absorption)
  const effectiveWoodFactor =
    input.category === 'polishing'
      ? input.wood === 'burma-teak'
        ? 1.12
        : 1.0
      : woodMeta.factor;

  const timberAdjusted = Math.round(basePlusSize * effectiveWoodFactor);
  const finishCost =
    input.category === 'polishing'
      ? Math.round(finishMeta.surcharge * 0.55)
      : finishMeta.surcharge;

  let addonsTotal = 0;
  let addonsDays = 0;
  for (const addonId of input.addons) {
    const addon = ADDON_OPTIONS[addonId];
    if (addon) {
      addonsTotal += addon.price;
      addonsDays += addon.extraDays;
    }
  }

  const midpoint = timberAdjusted + finishCost + addonsTotal;
  const minPrice = roundToNearest500(midpoint * 0.9);
  const maxPrice = roundToNearest500(midpoint * 1.12);

  const serviceability = checkPincodeServiceability(input.pincode);
  const minDays =
    cat.baseDays +
    (input.category === 'polishing' ? 0 : woodMeta.extraDays) +
    finishMeta.extraDays +
    addonsDays;
  const maxDays = minDays + (input.category === 'polishing' ? 2 : 5) + serviceability.extraDays;

  const breakdown: CostBreakdownItem[] = [
    { label: `${cat.label} (${clampedLen} × ${clampedDepth} ft)`, amount: Math.round(basePlusSize) },
  ];

  if (timberAdjusted !== Math.round(basePlusSize)) {
    breakdown.push({
      label: `Timber Specification (${woodMeta.label})`,
      amount: timberAdjusted - Math.round(basePlusSize),
    });
  }

  if (finishCost > 0) {
    breakdown.push({ label: `Finish (${finishMeta.label})`, amount: finishCost });
  }

  if (addonsTotal > 0) {
    breakdown.push({
      label: `Selected Add-ons (${input.addons.length})`,
      amount: addonsTotal,
    });
  }

  return {
    minPrice,
    maxPrice,
    minDays,
    maxDays,
    serviceability,
    breakdown,
  };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildWhatsAppLink(message: string): string {
  const encoded = encodeURIComponent(message.trim());
  return `https://wa.me/${BUSINESS_FACTS.primaryPhoneRaw}?text=${encoded}`;
}

export interface LeadValidationInput {
  name: string;
  phone: string;
  pincode?: string;
  consent: boolean;
}

export interface LeadValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof LeadValidationInput, string>>;
}

export function validateLeadContact(input: LeadValidationInput): LeadValidationResult {
  const errors: Partial<Record<keyof LeadValidationInput, string>> = {};
  const trimmedName = input.name.trim();
  const digits = input.phone.replace(/\D/g, '');

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  const normalizedPhone = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  }

  if (input.pincode !== undefined && input.pincode.trim().length > 0) {
    if (!/^\d{6}$/.test(input.pincode.trim())) {
      errors.pincode = 'Enter a valid 6-digit pincode.';
    }
  }

  if (!input.consent) {
    errors.consent = 'Please confirm consent so our workshop can contact you regarding this enquiry.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
