import * as THREE from 'three';
import { AtelierTimberSpec } from './woodAtelier';

export interface ProceduralWoodMaps {
  albedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Generates high-resolution, seamless procedural wood grain albedo & bump textures
 * on offscreen HTML5 2D canvases (100% procedural, zero external fetches / 404s).
 */
export function createWoodTextures(
  spec: AtelierTimberSpec,
  maxAnisotropy: number
): ProceduralWoodMaps {
  const size = 512;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const albedoImg = aCtx.createImageData(size, size);
  const bumpImg = bCtx.createImageData(size, size);
  const aData = albedoImg.data;
  const bData = bumpImg.data;

  const [bR, bG, bB] = hexToRgb(spec.baseHex);
  const [gR, gG, gB] = hexToRgb(spec.grainHex);
  const [pR, pG, pB] = hexToRgb(spec.poreHex);

  const ringFreq = spec.ringScale;
  const contrast = spec.grainContrast;

  for (let y = 0; y < size; y++) {
    const ny = y / size;
    for (let x = 0; x < size; x++) {
      const nx = x / size;

      // Multi-octave organic cathedral wood grain flowing predominantly along X
      const wave1 = Math.sin(nx * Math.PI * 2 * 1.0 + ny * 3.2) * 0.45;
      const wave2 = Math.sin(nx * Math.PI * 2 * 2.0 - ny * 7.5 + 1.4) * 0.18;
      const wave3 = Math.sin(ny * Math.PI * 2 * 3.0 + Math.sin(nx * Math.PI * 4) * 0.6) * 0.12;

      const ringVal = (ny * ringFreq + wave1 + wave2 + wave3) % 1;
      const normalizedRing = ringVal < 0 ? ringVal + 1 : ringVal;
      const ringBand = Math.pow(0.5 + 0.5 * Math.sin(normalizedRing * Math.PI * 2), 1.65);

      // Fine longitudinal wood fibers & pores
      const fiberHash = Math.sin(nx * 190.0 + ny * 24.0 + Math.sin(ny * 420.0) * 1.8);
      const fineStreak = 0.5 + 0.5 * Math.sin(ny * 360.0 + Math.sin(nx * Math.PI * 6) * 3.0);
      const poreMask = fiberHash > 0.86 && fineStreak > 0.62 ? (fiberHash - 0.86) / 0.14 : 0;

      // Subtle sapwood warmth undulation
      const warmth = 0.5 + 0.5 * Math.sin(nx * Math.PI * 2 + ny * Math.PI * 2);

      const grainMix = Math.min(1, Math.max(0, ringBand * contrast + (1 - contrast) * 0.35 + warmth * 0.08));

      let r = lerp(gR, bR, grainMix);
      let g = lerp(gG, bG, grainMix);
      let b = lerp(gB, bB, grainMix);

      // Blend fine open pores
      if (poreMask > 0) {
        const pm = poreMask * 0.68;
        r = lerp(r, pR, pm);
        g = lerp(g, pG, pm);
        b = lerp(b, pB, pm);
      }

      const idx = (y * size + x) * 4;
      aData[idx] = Math.min(255, Math.max(0, Math.round(r)));
      aData[idx + 1] = Math.min(255, Math.max(0, Math.round(g)));
      aData[idx + 2] = Math.min(255, Math.max(0, Math.round(b)));
      aData[idx + 3] = 255;

      // Linear grayscale micro-relief height for bumpMap
      const bumpVal = Math.min(
        255,
        Math.max(0, Math.round(138 + ringBand * 52 - poreMask * 95 + (fineStreak - 0.5) * 26))
      );
      bData[idx] = bumpVal;
      bData[idx + 1] = bumpVal;
      bData[idx + 2] = bumpVal;
      bData[idx + 3] = 255;
    }
  }

  aCtx.putImageData(albedoImg, 0, 0);
  bCtx.putImageData(bumpImg, 0, 0);

  const albedo = new THREE.CanvasTexture(albedoCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.RepeatWrapping;
  albedo.anisotropy = Math.min(8, maxAnisotropy);
  albedo.needsUpdate = true;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.colorSpace = THREE.NoColorSpace;
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.anisotropy = Math.min(8, maxAnisotropy);
  bump.needsUpdate = true;

  return { albedo, bump };
}

/**
 * Generates a soft radial contact shadow texture for grounding the 3D specimen on the studio floor.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.08,
    size * 0.5,
    size * 0.5,
    size * 0.5
  );
  grad.addColorStop(0, 'rgba(12, 10, 8, 0.62)');
  grad.addColorStop(0.55, 'rgba(12, 10, 8, 0.28)');
  grad.addColorStop(1, 'rgba(12, 10, 8, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
