import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateEstimate,
  checkPincodeServiceability,
  validateLeadContact,
  buildWhatsAppLink,
} from './estimator';
import { filterPortfolioProjects, lookupOrderByCode } from './filters';
import { PORTFOLIO_PROJECTS } from '../data/catalog';
import {
  computeAtelierLivePriceRange,
  computeExplodedOffsets,
  computeHeroScrollTransforms,
  computeHorizontalTrackState,
  getAtelierFinishSpec,
  getAtelierTimberSpec,
} from './woodAtelier';
import {
  computeBookSpreadState,
  computeHomePackageQuote,
  computePourProgress,
  computeSunsetScrollState,
  generateGlassShards,
  shouldSpawnTrailPhoto,
} from './sensoryEffects';
import { calculateRoomFit } from './roomFit';

test('calculateEstimate scales properly with Burma Teak and add-ons', () => {
  const baseSheesham = calculateEstimate({
    category: 'bed',
    lengthFt: 6.5,
    depthOrHeightFt: 6,
    wood: 'sheesham',
    finish: 'natural-oil',
    addons: [],
    pincode: '421302',
  });

  const teakWithStorage = calculateEstimate({
    category: 'bed',
    lengthFt: 6.5,
    depthOrHeightFt: 6,
    wood: 'burma-teak',
    finish: 'pu-satin',
    addons: ['hydraulic-storage', 'brass-hardware'],
    pincode: '400607',
  });

  assert.ok(baseSheesham.minPrice > 35000 && baseSheesham.maxPrice < 55000);
  assert.ok(teakWithStorage.minPrice > baseSheesham.maxPrice);
  assert.ok(teakWithStorage.minDays > baseSheesham.minDays);
  assert.equal(baseSheesham.serviceability.zoneName, 'Bhiwandi / Kasheli / Kalher');
  assert.equal(teakWithStorage.serviceability.zoneName, 'Thane West & Ghodbunder Rd');
});

test('checkPincodeServiceability recognizes MMR zones and flags invalid inputs', () => {
  const invalid = checkPincodeServiceability('421');
  assert.equal(invalid.valid, false);
  assert.equal(invalid.serviceable, false);

  const miraRoad = checkPincodeServiceability('401107');
  assert.equal(miraRoad.valid, true);
  assert.equal(miraRoad.serviceable, true);
  assert.match(miraRoad.zoneName, /Mira Road/);

  const outside = checkPincodeServiceability('560001');
  assert.equal(outside.valid, true);
  assert.equal(outside.serviceable, false);
});

test('validateLeadContact enforces Indian mobile number and DPDP consent', () => {
  const emptyFail = validateLeadContact({ name: '', phone: '1234', consent: false });
  assert.equal(emptyFail.valid, false);
  assert.ok(emptyFail.errors.name);
  assert.ok(emptyFail.errors.phone);
  assert.ok(emptyFail.errors.consent);

  const validIndian = validateLeadContact({
    name: 'Aarav Kulkarni',
    phone: '+91 98201 12345',
    pincode: '421302',
    consent: true,
  });
  assert.equal(validIndian.valid, true);
  assert.deepEqual(validIndian.errors, {});
});

test('filterPortfolioProjects filters accurately by room, wood, and text query', () => {
  const polishingOnly = filterPortfolioProjects(PORTFOLIO_PROJECTS, {
    room: 'Polishing & Restoration',
    wood: 'all',
    query: '',
  });
  assert.equal(polishingOnly.length, 1);
  assert.equal(polishingOnly[0].id, 'bhiwandi-heirloom-polishing');

  const thaneSearch = filterPortfolioProjects(PORTFOLIO_PROJECTS, {
    room: 'All',
    wood: 'sheesham',
    query: 'Thane',
  });
  assert.ok(thaneSearch.length >= 2);
});

test('lookupOrderByCode finds demo orders case-insensitively and handles misses', () => {
  const found = lookupOrderByCode('sw-2026-1042');
  assert.ok(found);
  assert.equal(found.orderCode, 'SW-2026-1042');

  const suffixFound = lookupOrderByCode('1088');
  assert.ok(suffixFound);
  assert.equal(suffixFound.orderCode, 'SW-2026-1088');

  const missing = lookupOrderByCode('SW-9999-0000');
  assert.equal(missing, null);
});

test('buildWhatsAppLink targets verified Shreeji Wood number with encoded text', () => {
  const link = buildWhatsAppLink('Hi Ramesh ji, interested in a custom bed');
  assert.ok(link.startsWith('https://wa.me/919967701992?text='));
  assert.ok(link.includes('custom%20bed'));
});

test('computeExplodedOffsets clamps factors and separates mortise-and-tenon parts cleanly', () => {
  const closed = computeExplodedOffsets(-0.2);
  assert.equal(closed.topSlabY, 0);
  assert.equal(closed.dowelOutward, 0);
  assert.equal(closed.drawerZ, 0);

  const open = computeExplodedOffsets(1.5);
  assert.ok(open.topSlabY > 0.5);
  assert.ok(open.drawerZ > 0.5);
  assert.ok(open.ferruleDropY < 0);
});

test('scroll transform and horizontal track helpers stay strictly bounded', () => {
  const startHero = computeHeroScrollTransforms(-1);
  assert.equal(startHero.imageScale, 1);
  assert.equal(startHero.contentOpacity, 1);

  const endHero = computeHeroScrollTransforms(2);
  assert.equal(endHero.imageScale, 1.12);
  assert.ok(endHero.contentOpacity < 0.6);

  const midTrack = computeHorizontalTrackState(0.5, 5);
  assert.equal(midTrack.activeSlideIndex, 2);

  const teakSpec = getAtelierTimberSpec('burma-teak');
  const puSpec = getAtelierFinishSpec('pu-satin');
  assert.equal(teakSpec.estimatorWood, 'burma-teak');
  assert.equal(puSpec.estimatorFinish, 'pu-satin');
  assert.ok(puSpec.clearcoat > 0.8);
});

test('sensory effect pure helpers remain deterministic and bounded', () => {
  const sunsetStart = computeSunsetScrollState(-0.5);
  const sunsetEnd = computeSunsetScrollState(1.5);
  assert.equal(sunsetStart.warmOverlayOpacity, 0.12);
  assert.equal(sunsetEnd.warmOverlayOpacity, 0.54);
  assert.ok(sunsetEnd.sunGlowTranslateY < 0);

  const pourStart = computePourProgress(-0.2, 5);
  const pourMid = computePourProgress(0.6, 5);
  const pourEnd = computePourProgress(2, 5);
  assert.equal(pourStart.pourScaleY, 0.06);
  assert.equal(pourMid.litStageCount, 3);
  assert.equal(pourEnd.pourScaleY, 1);
  assert.equal(pourEnd.litStageCount, 5);

  const shards = generateGlassShards();
  assert.equal(shards.length, 6);
  assert.ok(shards.every((s) => s.clipPath.startsWith('polygon(')));

  assert.equal(computeBookSpreadState(0, 4, 'prev'), 0);
  assert.equal(computeBookSpreadState(0, 4, 'next'), 1);
  assert.equal(computeBookSpreadState(3, 4, 'next'), 3);
  assert.equal(computeBookSpreadState(1, 4, 9), 3);

  assert.equal(shouldSpawnTrailPhoto(100, 100, 140, 130, 115), false);
  assert.equal(shouldSpawnTrailPhoto(100, 100, 220, 130, 115), true);
});

test('3-piece 3D atelier live price and Full-Home Package quotes scale accurately', () => {
  const sheeshamBed = computeAtelierLivePriceRange('bed', 'sheesham', 'natural-oil');
  const teakBed = computeAtelierLivePriceRange('bed', 'burma-teak', 'pu-satin');
  assert.ok(teakBed.minPrice > sheeshamBed.maxPrice);
  assert.match(teakBed.rangeText, /₹/);

  const tableCompact = computeAtelierLivePriceRange('table', 'burma-teak', 'matte-melamine', 'compact');
  const tableStandard = computeAtelierLivePriceRange('table', 'burma-teak', 'matte-melamine', 'standard');
  const tableGrand = computeAtelierLivePriceRange('table', 'burma-teak', 'matte-melamine', 'grand');
  assert.ok(tableCompact.minPrice < tableStandard.minPrice);
  assert.ok(tableStandard.minPrice < tableGrand.minPrice);

  const sofaCompact = computeAtelierLivePriceRange('sofa', 'sheesham', 'natural-oil', 'compact');
  const sofaGrand = computeAtelierLivePriceRange('sofa', 'sheesham', 'natural-oil', 'grand');
  assert.ok(sofaCompact.maxPrice < sofaGrand.minPrice);

  const twoBhkSheesham = computeHomePackageQuote('2bhk', 'sheesham');
  const twoBhkTeak = computeHomePackageQuote('2bhk', 'burma-teak');
  assert.equal(twoBhkSheesham.lineItems.length, 4);
  assert.ok(twoBhkTeak.minTotal > twoBhkSheesham.minTotal);
  assert.ok(twoBhkSheesham.estimatedSavings > 50000);
  assert.ok(twoBhkTeak.showroomEquivalentMid > twoBhkTeak.maxTotal);
});

test('calculateRoomFit evaluates walkway clearances and MMR service-lift diagonals', () => {
  const optimalLiving = calculateRoomFit({
    presetId: 'living-sofa',
    roomWidthFt: 13,
    roomLengthFt: 16,
    itemWidthFt: 7.0,
    itemDepthFt: 3.0,
    serviceLiftHeightFt: 7.5,
  });
  assert.equal(optimalLiving.ergonomicStatus, 'optimal');
  assert.equal(optimalLiving.sideClearanceEachFt, 3);
  assert.equal(optimalLiving.liftStatus, 'single-piece');

  const tightBedroom = calculateRoomFit({
    presetId: 'master-bed',
    roomWidthFt: 8.5,
    roomLengthFt: 10,
    itemWidthFt: 7.0,
    itemDepthFt: 6.5,
    serviceLiftHeightFt: 6.4,
  });
  assert.equal(tightBedroom.ergonomicStatus, 'tight');
  assert.ok(tightBedroom.sideClearanceEachFt < 1.0);
  assert.equal(tightBedroom.liftStatus, 'split-frame');

  const splitGrandSofa = calculateRoomFit({
    presetId: 'living-sofa',
    roomWidthFt: 14,
    roomLengthFt: 16,
    itemWidthFt: 8.8,
    itemDepthFt: 3.2,
    serviceLiftHeightFt: 6.8,
  });
  assert.equal(splitGrandSofa.liftStatus, 'split-frame');
  assert.ok(splitGrandSofa.liftDiagonalFt > 8.0);
});




