import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Lamp,
  RotateCcw,
  ScanLine,
  Sun,
  Sunset,
} from 'lucide-react';
import {
  ATELIER_CAMERA_PRESETS,
  ATELIER_FINISHES,
  ATELIER_PIECES,
  ATELIER_TIMBERS,
  AtelierCameraPresetId,
  AtelierFinishId,
  AtelierHotspot,
  AtelierPieceId,
  AtelierScaleId,
  AtelierTimberId,
  computeAtelierLivePriceRange,
  computeExplodedOffsets,
  getAtelierFinishSpec,
  getAtelierPieceSpec,
  getAtelierTimberSpec,
} from '../utils/woodAtelier';
import {
  createContactShadowTexture,
  createWoodTextures,
  ProceduralWoodMaps,
} from '../utils/proceduralWoodTexture';
import { WoodSpeciesId } from '../data/catalog';
import { EstimatorCategoryId, FinishId } from '../utils/estimator';

type AtelierLightMood = 'daylight' | 'sunset' | 'warm-lamp';

const STUDIO_LIGHT_MOODS: Record<
  AtelierLightMood,
  {
    label: string;
    bgHex: number;
    keyColor: number;
    keyIntensity: number;
    keyPos: [number, number, number];
    rimColor: number;
    rimIntensity: number;
    hemiSky: number;
    hemiGround: number;
    hemiIntensity: number;
    exposure: number;
  }
> = {
  daylight: {
    label: 'Daylight',
    bgHex: 0x0e0d0b,
    keyColor: 0xfff1dc,
    keyIntensity: 2.25,
    keyPos: [4.5, 6.2, 4.2],
    rimColor: 0xffe1b5,
    rimIntensity: 1.05,
    hemiSky: 0xd9e4f5,
    hemiGround: 0x261d14,
    hemiIntensity: 0.62,
    exposure: 1.14,
  },
  sunset: {
    label: 'Sunset',
    bgHex: 0x160f0c,
    keyColor: 0xffa65c,
    keyIntensity: 2.55,
    keyPos: [6.0, 2.6, 3.6],
    rimColor: 0xffc88a,
    rimIntensity: 1.25,
    hemiSky: 0xf4b686,
    hemiGround: 0x2e180d,
    hemiIntensity: 0.68,
    exposure: 1.18,
  },
  'warm-lamp': {
    label: 'Lamp',
    bgHex: 0x0b0a09,
    keyColor: 0xffd7a1,
    keyIntensity: 1.9,
    keyPos: [2.2, 4.6, 2.8],
    rimColor: 0xe69f58,
    rimIntensity: 0.8,
    hemiSky: 0x7b6550,
    hemiGround: 0x1e150e,
    hemiIntensity: 0.48,
    exposure: 1.1,
  },
};

interface WoodJoineryAtelier3DProps {
  onQuoteSelection: (
    wood: WoodSpeciesId,
    finish: FinishId,
    category?: EstimatorCategoryId,
    dimensions?: { lengthFt: number; depthFt: number }
  ) => void;
}

// Pre-allocated scratch vectors at module scope (zero GC in render ticks)
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _hotspotProj = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createBeveledRoundedRectGeometry(
  width: number,
  depth: number,
  thickness: number,
  radius: number,
  bevelSize: number
): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const hd = depth / 2;
  const r = Math.min(radius, hw * 0.4, hd * 0.4);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 3,
    curveSegments: 12,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

export function WoodJoineryAtelier3D({ onQuoteSelection }: WoodJoineryAtelier3DProps) {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const hotspotElRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [pieceId, setPieceId] = useState<AtelierPieceId>('table');
  const [scaleId, setScaleId] = useState<AtelierScaleId>('standard');
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [timberId, setTimberId] = useState<AtelierTimberId>('burma-teak');
  const [finishId, setFinishId] = useState<AtelierFinishId>('matte-melamine');
  const [lightMood, setLightMood] = useState<AtelierLightMood>('daylight');
  const [xrayMode, setXrayMode] = useState<boolean>(false);
  const [cameraPreset, setCameraPreset] = useState<AtelierCameraPresetId>('architectural');
  const [explodedPercent, setExplodedPercent] = useState<number>(22);
  const [dockExpanded, setDockExpanded] = useState<boolean>(true);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);

  // Mutable scene state refs so React UI updates never tear down the WebGLRenderer
  const targetsRef = useRef({
    exploded: 0.22,
    pieceId: 'table' as AtelierPieceId,
    scaleX: 1.0,
    scaleZ: 1.0,
    timberId: 'burma-teak' as AtelierTimberId,
    finishId: 'matte-melamine' as AtelierFinishId,
    xray: false,
    camPresetActive: false,
    camTargetPos: new THREE.Vector3(3.25, 2.05, 3.65),
    camTargetLook: new THREE.Vector3(0, 0.48, 0),
  });

  const sceneApiRef = useRef<{
    applyPiece: (piece: AtelierPieceId, nextScaleX: number, nextScaleZ: number) => void;
    applyScale: (nextScaleX: number, nextScaleZ: number) => void;
    applyMaterial: (timber: AtelierTimberId, finish: AtelierFinishId) => void;
    applyLighting: (mood: AtelierLightMood) => void;
    applyXray: (enabled: boolean) => void;
    focusHotspot: (hotspot: AtelierHotspot) => void;
    requestRender: () => void;
    jumpCameraPreset: (preset: AtelierCameraPresetId) => void;
  } | null>(null);

  // Keyboard shortcut 'H' to toggle Zen/Cinema dock visibility
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockExpanded((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Mount Three.js scene strictly ONCE
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initialW = container.clientWidth || 960;
    const initialH = container.clientHeight || 560;
    renderer.setSize(initialW, initialH);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgHex = 0x0e0d0b;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.13);

    // Mandatory studio environment reflection on every device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, initialW / initialH, 0.1, 40);
    camera.position.set(3.25, 2.05, 3.65);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.48, 0);
    controls.enablePan = false;
    controls.minDistance = 2.0;
    controls.maxDistance = 6.8;
    controls.minPolarAngle = 0.2;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.autoRotate = false;
    controls.update();

    // Balanced warm/cool 3-point architectural studio lighting
    const hemiLight = new THREE.HemisphereLight(0xd9e4f5, 0x3b2c1e, 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.15);
    keyLight.position.set(4.5, 6.2, 4.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 16;
      const d = 3.2;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffe1b5, 0.95);
    rimLight.position.set(-4.2, 3.4, -3.8);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xfff6e8, 2.4, 3.8, 1.6);
      softbox.position.set(0, 3.8, 2.4);
      softbox.lookAt(0, 0.7, 0);
      scene.add(softbox);
    }

    // Architectural studio floor plinth + soft radial contact shadow
    const floorGeo = new THREE.CircleGeometry(14, 48);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x12100d,
      roughness: 0.94,
      metalness: 0.04,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = 0;
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    const contactTex = createContactShadowTexture();
    const contactGeo = new THREE.PlaneGeometry(3.8, 2.8);
    contactGeo.rotateX(-Math.PI / 2);
    const contactMat = new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });
    const contactPlane = new THREE.Mesh(contactGeo, contactMat);
    contactPlane.position.y = 0.015;
    scene.add(contactPlane);

    // Subtle inlaid architectural dimension ring on floor (polygonOffset prevents Z-fighting)
    const ringGeo = new THREE.RingGeometry(1.88, 1.905, 64);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xb8925a,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const studioRing = new THREE.Mesh(ringGeo, ringMat);
    studioRing.position.y = 0.02;
    scene.add(studioRing);

    // Procedural texture cache per timber species
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textureCache = new Map<AtelierTimberId, ProceduralWoodMaps>();
    const getMaps = (id: AtelierTimberId): ProceduralWoodMaps => {
      let cached = textureCache.get(id);
      if (!cached) {
        cached = createWoodTextures(getAtelierTimberSpec(id), maxAniso);
        textureCache.set(id, cached);
      }
      return cached;
    };

    const initialMaps = getMaps(targetsRef.current.timberId);
    const initialFinish = getAtelierFinishSpec(targetsRef.current.finishId);

    // Primary solid timber PBR material
    const primaryWoodMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: initialMaps.albedo,
      bumpMap: initialMaps.bump,
      bumpScale: 0.018,
      roughness: initialFinish.roughness,
      metalness: 0.02,
      clearcoat: initialFinish.clearcoat,
      clearcoatRoughness: initialFinish.clearcoatRoughness,
      envMapIntensity: initialFinish.envMapIntensity,
    });

    // Contrasting end-grain / tenon heartwood material
    const tenonWoodMat = new THREE.MeshPhysicalMaterial({
      color: 0xdccab4,
      map: initialMaps.albedo,
      bumpMap: initialMaps.bump,
      bumpScale: 0.024,
      roughness: Math.min(0.88, initialFinish.roughness + 0.28),
      metalness: 0.0,
      clearcoat: 0.0,
      envMapIntensity: 0.55,
    });

    // Dark mortise recess material
    const mortiseMat = new THREE.MeshStandardMaterial({
      color: 0x1a120c,
      roughness: 0.92,
      metalness: 0.0,
    });

    // Brushed solid brass hardware & ferrules
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xd6a656,
      metalness: 0.92,
      roughness: 0.22,
      clearcoat: 0.2,
      envMapIntensity: 1.25,
    });

    // Unbleached handloom cotton-linen fabric material (for Bed Mattress & Sofa Cushions)
    const linenMat = new THREE.MeshStandardMaterial({
      color: 0xe9e1d2,
      roughness: 0.9,
      metalness: 0.0,
    });

    const linenPillowMat = new THREE.MeshStandardMaterial({
      color: 0xf4eee3,
      roughness: 0.92,
      metalness: 0.0,
    });

    // Transparently disclosed IS:710 BWR marine-grade plywood storage deck (Bed base)
    const marinePlyMat = new THREE.MeshStandardMaterial({
      color: 0xb79976,
      roughness: 0.82,
      metalness: 0.0,
    });

    // Blueprint Architectural CAD X-Ray Wireframe Line Material
    const xrayLineMat = new THREE.LineBasicMaterial({
      color: 0xe8b178,
      transparent: true,
      opacity: 0.82,
    });

    const geometriesToDispose: THREE.BufferGeometry[] = [];
    const xrayLines: THREE.LineSegments[] = [];

    const registerGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometriesToDispose.push(g);
      return g;
    };

    const createCraftMesh = (
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      withXray = true
    ): THREE.Mesh => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = !isSoftwareGl;
      mesh.receiveShadow = !isSoftwareGl;
      if (withXray) {
        const edgeGeo = registerGeo(new THREE.EdgesGeometry(geo, 26));
        const edges = new THREE.LineSegments(edgeGeo, xrayLineMat);
        edges.visible = false;
        mesh.add(edges);
        xrayLines.push(edges);
      }
      return mesh;
    };

    // =========================================================================
    // PIECE 01: 16-PART SOLID-WOOD MORTISE & TENON DINING TABLE
    // =========================================================================
    const tableRoot = new THREE.Group();
    scene.add(tableRoot);

    const tableW = 2.15;
    const tableD = 1.18;
    const tableH = 0.94;
    const legSpanX = 0.88;
    const legSpanZ = 0.44;
    const apronY = 0.78;

    const topSlabGroup = new THREE.Group();
    const topSlabGeo = registerGeo(createBeveledRoundedRectGeometry(tableW, tableD, 0.068, 0.06, 0.016));
    topSlabGroup.add(createCraftMesh(topSlabGeo, primaryWoodMat));
    topSlabGroup.position.y = tableH;
    tableRoot.add(topSlabGroup);

    const battensGroup = new THREE.Group();
    const battenGeo = registerGeo(new THREE.BoxGeometry(0.11, 0.036, tableD - 0.24));
    [-0.56, 0.56].forEach((bx) => {
      const batten = createCraftMesh(battenGeo, tenonWoodMat);
      batten.position.set(bx, tableH - 0.06, 0);
      battensGroup.add(batten);
    });
    tableRoot.add(battensGroup);

    const legsGroup = new THREE.Group();
    const ferrulesGroup = new THREE.Group();
    const legShaftGeo = registerGeo(new THREE.CylinderGeometry(0.044, 0.031, tableH - 0.14, 16));
    const legCapGeo = registerGeo(new THREE.BoxGeometry(0.095, 0.21, 0.095));
    const mortiseSlotGeo = registerGeo(new THREE.BoxGeometry(0.032, 0.088, 0.02));
    const ferruleGeo = registerGeo(new THREE.CylinderGeometry(0.033, 0.028, 0.11, 16));

    const legCoords: [number, number][] = [
      [-legSpanX, -legSpanZ],
      [legSpanX, -legSpanZ],
      [-legSpanX, legSpanZ],
      [legSpanX, legSpanZ],
    ];

    legCoords.forEach(([lx, lz]) => {
      const legPost = new THREE.Group();
      legPost.position.set(lx, 0, lz);

      const block = createCraftMesh(legCapGeo, primaryWoodMat);
      block.position.y = apronY;
      legPost.add(block);

      const slotX = new THREE.Mesh(mortiseSlotGeo, mortiseMat);
      slotX.position.set(lx > 0 ? -0.046 : 0.046, apronY, 0);
      slotX.rotation.y = Math.PI / 2;
      legPost.add(slotX);

      const slotZ = new THREE.Mesh(mortiseSlotGeo, mortiseMat);
      slotZ.position.set(0, apronY, lz > 0 ? -0.046 : 0.046);
      legPost.add(slotZ);

      const shaft = createCraftMesh(legShaftGeo, primaryWoodMat, false);
      shaft.position.y = (tableH - 0.14) / 2 + 0.09;
      legPost.add(shaft);
      legsGroup.add(legPost);

      const ferrule = createCraftMesh(ferruleGeo, brassMat, false);
      ferrule.position.set(lx, 0.055, lz);
      ferrulesGroup.add(ferrule);
    });
    tableRoot.add(legsGroup);
    tableRoot.add(ferrulesGroup);

    const frontApronGroup = new THREE.Group();
    const backApronGroup = new THREE.Group();
    const longRailGeo = registerGeo(new THREE.BoxGeometry(legSpanX * 2 - 0.095, 0.135, 0.042));
    const tenonTongueXGeo = registerGeo(new THREE.BoxGeometry(0.085, 0.082, 0.022));

    const backRail = createCraftMesh(longRailGeo, primaryWoodMat);
    backRail.position.set(0, apronY, -legSpanZ);
    backApronGroup.add(backRail);

    [-1, 1].forEach((dir) => {
      const tenon = createCraftMesh(tenonTongueXGeo, tenonWoodMat);
      tenon.position.set(dir * (legSpanX - 0.015), apronY, -legSpanZ);
      backApronGroup.add(tenon);
    });

    const frontSideRailGeo = registerGeo(new THREE.BoxGeometry(0.46, 0.135, 0.042));
    [-0.6, 0.6].forEach((fx) => {
      const seg = createCraftMesh(frontSideRailGeo, primaryWoodMat);
      seg.position.set(fx, apronY, legSpanZ);
      frontApronGroup.add(seg);
    });
    [-1, 1].forEach((dir) => {
      const tenon = createCraftMesh(tenonTongueXGeo, tenonWoodMat);
      tenon.position.set(dir * (legSpanX - 0.015), apronY, legSpanZ);
      frontApronGroup.add(tenon);
    });
    tableRoot.add(frontApronGroup);
    tableRoot.add(backApronGroup);

    const leftApronGroup = new THREE.Group();
    const rightApronGroup = new THREE.Group();
    const sideRailGeo = registerGeo(new THREE.BoxGeometry(0.042, 0.135, legSpanZ * 2 - 0.095));
    const tenonTongueZGeo = registerGeo(new THREE.BoxGeometry(0.022, 0.082, 0.085));

    const buildSideRail = (group: THREE.Group, xPos: number) => {
      const rail = createCraftMesh(sideRailGeo, primaryWoodMat);
      rail.position.set(xPos, apronY, 0);
      group.add(rail);
      [-1, 1].forEach((zDir) => {
        const tenon = createCraftMesh(tenonTongueZGeo, tenonWoodMat);
        tenon.position.set(xPos, apronY, zDir * (legSpanZ - 0.015));
        group.add(tenon);
      });
    };
    buildSideRail(leftApronGroup, -legSpanX);
    buildSideRail(rightApronGroup, legSpanX);
    tableRoot.add(leftApronGroup);
    tableRoot.add(rightApronGroup);

    const dowelGeo = registerGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.095, 10));
    const dowels: { mesh: THREE.Mesh; base: [number, number, number]; dir: [number, number, number] }[] = [];
    legCoords.forEach(([lx, lz]) => {
      const pinZ = new THREE.Mesh(dowelGeo, tenonWoodMat);
      pinZ.rotation.x = Math.PI / 2;
      const pzBase: [number, number, number] = [lx, apronY + 0.02, lz + (lz > 0 ? 0.048 : -0.048)];
      pinZ.position.set(...pzBase);
      tableRoot.add(pinZ);
      dowels.push({ mesh: pinZ, base: pzBase, dir: [0, 0, lz > 0 ? 1 : -1] });

      const pinX = new THREE.Mesh(dowelGeo, tenonWoodMat);
      pinX.rotation.z = Math.PI / 2;
      const pxBase: [number, number, number] = [lx + (lx > 0 ? 0.048 : -0.048), apronY - 0.02, lz];
      pinX.position.set(...pxBase);
      tableRoot.add(pinX);
      dowels.push({ mesh: pinX, base: pxBase, dir: [lx > 0 ? 1 : -1, 0, 0] });
    });

    const drawerGroup = new THREE.Group();
    const drawerFaceGeo = registerGeo(createBeveledRoundedRectGeometry(0.72, 0.125, 0.028, 0.01, 0.004));
    drawerFaceGeo.rotateX(Math.PI / 2);
    const drawerFace = createCraftMesh(drawerFaceGeo, primaryWoodMat);
    drawerFace.position.set(0, apronY, legSpanZ + 0.014);
    drawerGroup.add(drawerFace);

    const drawerSideGeo = registerGeo(new THREE.BoxGeometry(0.022, 0.102, 0.62));
    [-0.33, 0.33].forEach((dx) => {
      const side = createCraftMesh(drawerSideGeo, tenonWoodMat);
      side.position.set(dx, apronY, legSpanZ - 0.31);
      drawerGroup.add(side);
    });
    const drawerFloorGeo = registerGeo(new THREE.BoxGeometry(0.64, 0.016, 0.6));
    const drawerFloor = createCraftMesh(drawerFloorGeo, tenonWoodMat);
    drawerFloor.position.set(0, apronY - 0.042, legSpanZ - 0.31);
    drawerGroup.add(drawerFloor);

    const pullBarGeo = registerGeo(new THREE.CylinderGeometry(0.0085, 0.0085, 0.22, 12));
    pullBarGeo.rotateZ(Math.PI / 2);
    const pullBar = new THREE.Mesh(pullBarGeo, brassMat);
    pullBar.position.set(0, apronY, legSpanZ + 0.056);
    drawerGroup.add(pullBar);

    const pullStandGeo = registerGeo(new THREE.CylinderGeometry(0.006, 0.006, 0.034, 10));
    pullStandGeo.rotateX(Math.PI / 2);
    [-0.078, 0.078].forEach((sx) => {
      const stand = new THREE.Mesh(pullStandGeo, brassMat);
      stand.position.set(sx, apronY, legSpanZ + 0.038);
      drawerGroup.add(stand);
    });
    tableRoot.add(drawerGroup);

    const stretcherGroup = new THREE.Group();
    const stretcherMainGeo = registerGeo(new THREE.BoxGeometry(legSpanX * 2 - 0.07, 0.044, 0.058));
    const stretcherMain = createCraftMesh(stretcherMainGeo, primaryWoodMat);
    stretcherMain.position.set(0, 0.24, 0);
    stretcherGroup.add(stretcherMain);

    const stretcherCrossGeo = registerGeo(new THREE.BoxGeometry(0.048, 0.044, legSpanZ * 2 - 0.06));
    [-legSpanX, legSpanX].forEach((sx) => {
      const cross = createCraftMesh(stretcherCrossGeo, primaryWoodMat);
      cross.position.set(sx, 0.24, 0);
      stretcherGroup.add(cross);
    });
    tableRoot.add(stretcherGroup);

    // =========================================================================
    // PIECE 02: SLATTED HEADBOARD SOLID KING BED (ZERO PARTICLE BOARD PROOF)
    // =========================================================================
    const bedRoot = new THREE.Group();
    bedRoot.visible = false;
    scene.add(bedRoot);

    const bedW = 1.98;
    const bedL = 2.18;
    const bedRailY = 0.29;

    // Bed Frame Perimeter Rails + 4 Corner Legs + Brass Feet
    const bedFrameGroup = new THREE.Group();
    const bedSideRailGeo = registerGeo(new THREE.BoxGeometry(0.065, 0.22, bedL - 0.14));
    [-bedW / 2 + 0.035, bedW / 2 - 0.035].forEach((bx) => {
      const rail = createCraftMesh(bedSideRailGeo, primaryWoodMat);
      rail.position.set(bx, bedRailY, 0);
      bedFrameGroup.add(rail);
    });
    const bedFootRailGeo = registerGeo(new THREE.BoxGeometry(bedW, 0.24, 0.07));
    const bedFootRail = createCraftMesh(bedFootRailGeo, primaryWoodMat);
    bedFootRail.position.set(0, bedRailY, bedL / 2 - 0.035);
    bedFrameGroup.add(bedFootRail);

    const bedBackRail = createCraftMesh(bedFootRailGeo, primaryWoodMat);
    bedBackRail.position.set(0, bedRailY, -bedL / 2 + 0.035);
    bedFrameGroup.add(bedBackRail);

    const bedLegGeo = registerGeo(new THREE.CylinderGeometry(0.042, 0.032, 0.18, 14));
    const bedFerruleGeo = registerGeo(new THREE.CylinderGeometry(0.034, 0.03, 0.06, 14));
    const bedCorners: [number, number][] = [
      [-bedW / 2 + 0.07, -bedL / 2 + 0.07],
      [bedW / 2 - 0.07, -bedL / 2 + 0.07],
      [-bedW / 2 + 0.07, bedL / 2 - 0.07],
      [bedW / 2 - 0.07, bedL / 2 - 0.07],
    ];
    bedCorners.forEach(([cx, cz]) => {
      const leg = createCraftMesh(bedLegGeo, primaryWoodMat, false);
      leg.position.set(cx, 0.13, cz);
      bedFrameGroup.add(leg);
      const cap = createCraftMesh(bedFerruleGeo, brassMat, false);
      cap.position.set(cx, 0.03, cz);
      bedFrameGroup.add(cap);
    });
    bedRoot.add(bedFrameGroup);

    // Solid Timber Center Load Spine + Cross Joists (Exposed in Exploded View!)
    const bedSpineGroup = new THREE.Group();
    const centerSpineGeo = registerGeo(new THREE.BoxGeometry(0.09, 0.14, bedL - 0.16));
    const centerSpine = createCraftMesh(centerSpineGeo, tenonWoodMat);
    centerSpine.position.set(0, bedRailY - 0.02, 0);
    bedSpineGroup.add(centerSpine);

    const crossJoistGeo = registerGeo(new THREE.BoxGeometry(bedW - 0.14, 0.07, 0.06));
    [-0.56, 0, 0.56].forEach((jz) => {
      const joist = createCraftMesh(crossJoistGeo, tenonWoodMat);
      joist.position.set(0, bedRailY + 0.01, jz);
      bedSpineGroup.add(joist);
    });
    bedRoot.add(bedSpineGroup);

    // Disclosed 18mm BWR Marine-Grade Plywood Storage Deck
    const bedDeckGroup = new THREE.Group();
    const deckGeo = registerGeo(new THREE.BoxGeometry(bedW - 0.13, 0.028, bedL - 0.14));
    const deckMesh = createCraftMesh(deckGeo, marinePlyMat);
    deckMesh.position.set(0, bedRailY + 0.08, 0);
    bedDeckGroup.add(deckMesh);
    bedRoot.add(bedDeckGroup);

    // Vertical Slatted Solid-Wood Headboard
    const bedHeadboardGroup = new THREE.Group();
    const hbTopRailGeo = registerGeo(createBeveledRoundedRectGeometry(bedW + 0.04, 0.08, 0.07, 0.02, 0.008));
    const hbTopRail = createCraftMesh(hbTopRailGeo, primaryWoodMat);
    hbTopRail.position.set(0, 1.18, -bedL / 2 + 0.04);
    bedHeadboardGroup.add(hbTopRail);

    const hbPostGeo = registerGeo(new THREE.BoxGeometry(0.08, 0.92, 0.075));
    [-bedW / 2 + 0.04, bedW / 2 - 0.04].forEach((px) => {
      const post = createCraftMesh(hbPostGeo, primaryWoodMat);
      post.position.set(px, 0.74, -bedL / 2 + 0.04);
      bedHeadboardGroup.add(post);
    });

    const hbSlatGeo = registerGeo(new THREE.BoxGeometry(0.088, 0.78, 0.032));
    for (let i = -5; i <= 5; i++) {
      const slat = createCraftMesh(hbSlatGeo, primaryWoodMat);
      slat.position.set(i * 0.162, 0.76, -bedL / 2 + 0.04);
      bedHeadboardGroup.add(slat);
    }
    bedRoot.add(bedHeadboardGroup);

    // Sculpted Unbleached Linen Mattress + 2 Pillows
    const bedMattressGroup = new THREE.Group();
    const mattressGeo = registerGeo(createBeveledRoundedRectGeometry(bedW - 0.16, bedL - 0.18, 0.21, 0.07, 0.025));
    const mattressMesh = createCraftMesh(mattressGeo, linenMat, false);
    mattressMesh.position.set(0, bedRailY + 0.22, 0.02);
    bedMattressGroup.add(mattressMesh);

    const pillowGeo = registerGeo(createBeveledRoundedRectGeometry(0.72, 0.42, 0.11, 0.08, 0.035));
    [-0.44, 0.44].forEach((px) => {
      const pillow = createCraftMesh(pillowGeo, linenPillowMat, false);
      pillow.position.set(px, bedRailY + 0.39, -bedL / 2 + 0.36);
      pillow.rotation.x = 0.16;
      bedMattressGroup.add(pillow);
    });
    bedRoot.add(bedMattressGroup);

    // =========================================================================
    // PIECE 03: KASHELI SOLID-FRAME THREE-SEATER TEAK SOFA
    // =========================================================================
    const sofaRoot = new THREE.Group();
    sofaRoot.visible = false;
    scene.add(sofaRoot);

    const sofaW = 2.28;
    const sofaD = 0.96;

    // Solid Timber Base Frame + Tapered Legs + Brass Ferrules
    const sofaBaseGroup = new THREE.Group();
    const sofaFrontRailGeo = registerGeo(new THREE.BoxGeometry(sofaW - 0.06, 0.11, 0.065));
    const sofaFrontRail = createCraftMesh(sofaFrontRailGeo, primaryWoodMat);
    sofaFrontRail.position.set(0, 0.28, sofaD / 2 - 0.05);
    sofaBaseGroup.add(sofaFrontRail);

    const sofaBackRail = createCraftMesh(sofaFrontRailGeo, primaryWoodMat);
    sofaBackRail.position.set(0, 0.28, -sofaD / 2 + 0.05);
    sofaBaseGroup.add(sofaBackRail);

    const sofaSideRailGeo = registerGeo(new THREE.BoxGeometry(0.065, 0.11, sofaD - 0.08));
    [-sofaW / 2 + 0.05, sofaW / 2 - 0.05].forEach((sx) => {
      const sRail = createCraftMesh(sofaSideRailGeo, primaryWoodMat);
      sRail.position.set(sx, 0.28, 0);
      sofaBaseGroup.add(sRail);
    });

    // Interlocking Solid Heartwood Seat Support Slats (Revealed in Exploded View!)
    const seatSlatGeo = registerGeo(new THREE.BoxGeometry(0.08, 0.034, sofaD - 0.16));
    for (let i = -4; i <= 4; i++) {
      const slat = createCraftMesh(seatSlatGeo, tenonWoodMat);
      slat.position.set(i * 0.24, 0.305, 0);
      sofaBaseGroup.add(slat);
    }

    const sofaLegGeo = registerGeo(new THREE.CylinderGeometry(0.036, 0.025, 0.24, 14));
    const sofaFerruleGeo = registerGeo(new THREE.CylinderGeometry(0.028, 0.024, 0.07, 14));
    const sofaCorners: [number, number][] = [
      [-sofaW / 2 + 0.08, -sofaD / 2 + 0.08],
      [sofaW / 2 - 0.08, -sofaD / 2 + 0.08],
      [-sofaW / 2 + 0.08, sofaD / 2 - 0.08],
      [sofaW / 2 - 0.08, sofaD / 2 - 0.08],
    ];
    sofaCorners.forEach(([lx, lz]) => {
      const leg = createCraftMesh(sofaLegGeo, primaryWoodMat, false);
      leg.position.set(lx, 0.14, lz);
      sofaBaseGroup.add(leg);
      const cap = createCraftMesh(sofaFerruleGeo, brassMat, false);
      cap.position.set(lx, 0.035, lz);
      sofaBaseGroup.add(cap);
    });
    sofaRoot.add(sofaBaseGroup);

    // Sculpted Left & Right Timber Arm Frames
    const sofaArmsGroup = new THREE.Group();
    const armTopGeo = registerGeo(createBeveledRoundedRectGeometry(0.095, sofaD - 0.04, 0.055, 0.025, 0.008));
    const armPostGeo = registerGeo(new THREE.BoxGeometry(0.068, 0.36, 0.068));
    [-sofaW / 2 + 0.055, sofaW / 2 - 0.055].forEach((ax) => {
      const armTop = createCraftMesh(armTopGeo, primaryWoodMat);
      armTop.position.set(ax, 0.64, 0);
      sofaArmsGroup.add(armTop);

      [sofaD / 2 - 0.09, -sofaD / 2 + 0.09].forEach((az) => {
        const post = createCraftMesh(armPostGeo, primaryWoodMat);
        post.position.set(ax, 0.46, az);
        sofaArmsGroup.add(post);
      });
    });
    sofaRoot.add(sofaArmsGroup);

    // Architectural Slatted Timber Backrest (Rear Dowels)
    const sofaBackGroup = new THREE.Group();
    const backCrestGeo = registerGeo(createBeveledRoundedRectGeometry(sofaW - 0.04, 0.065, 0.06, 0.02, 0.008));
    const backCrest = createCraftMesh(backCrestGeo, primaryWoodMat);
    backCrest.position.set(0, 0.84, -sofaD / 2 + 0.04);
    sofaBackGroup.add(backCrest);

    const backSpindleGeo = registerGeo(new THREE.BoxGeometry(0.046, 0.54, 0.028));
    for (let i = -6; i <= 6; i++) {
      const sp = createCraftMesh(backSpindleGeo, primaryWoodMat);
      sp.position.set(i * 0.165, 0.56, -sofaD / 2 + 0.04);
      sofaBackGroup.add(sp);
    }
    sofaRoot.add(sofaBackGroup);

    // Three Plush Handloom Linen Seat Cushions + Three Back Cushions
    const sofaCushionsGroup = new THREE.Group();
    const seatCushionGeo = registerGeo(createBeveledRoundedRectGeometry(0.66, 0.78, 0.145, 0.055, 0.028));
    const backCushionGeo = registerGeo(createBeveledRoundedRectGeometry(0.64, 0.16, 0.42, 0.055, 0.028));
    [-0.69, 0, 0.69].forEach((cx) => {
      const seat = createCraftMesh(seatCushionGeo, linenMat, false);
      seat.position.set(cx, 0.42, 0.04);
      sofaCushionsGroup.add(seat);

      const back = createCraftMesh(backCushionGeo, linenPillowMat, false);
      back.position.set(cx, 0.66, -0.28);
      back.rotation.x = -0.18;
      sofaCushionsGroup.add(back);
    });
    sofaRoot.add(sofaCushionsGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // =========================================================================
    // ON-DEMAND RENDERING & EXPONENTIAL DAMPING ENGINE (ZERO IDLE CPU)
    // =========================================================================
    let currentExploded = targetsRef.current.exploded;
    let currentScaleX = targetsRef.current.scaleX;
    let currentScaleZ = targetsRef.current.scaleZ;
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function applyExplodedPose(factor: number) {
      const offsets = computeExplodedOffsets(factor);
      const t = Math.max(0, Math.min(1, factor));

      // Piece 01: Dining Table explode
      topSlabGroup.position.y = tableH + offsets.topSlabY;
      battensGroup.position.y = offsets.battensY;
      frontApronGroup.position.z = offsets.frontBackApronZ;
      backApronGroup.position.z = -offsets.frontBackApronZ;
      leftApronGroup.position.x = -offsets.sideApronX;
      rightApronGroup.position.x = offsets.sideApronX;
      drawerGroup.position.z = offsets.drawerZ;
      stretcherGroup.position.y = offsets.stretcherY;
      ferrulesGroup.position.y = offsets.ferruleDropY;

      for (let i = 0; i < dowels.length; i++) {
        const d = dowels[i];
        d.mesh.position.set(
          d.base[0] + d.dir[0] * offsets.dowelOutward,
          d.base[1] + d.dir[1] * offsets.dowelOutward,
          d.base[2] + d.dir[2] * offsets.dowelOutward
        );
      }

      // Piece 02: Slatted King Bed explode
      bedMattressGroup.position.y = t * 0.66;
      bedDeckGroup.position.y = t * 0.34;
      bedSpineGroup.position.y = t * 0.14;
      bedHeadboardGroup.position.z = -t * 0.32;

      // Piece 03: Kasheli 3-Seater Sofa explode
      sofaCushionsGroup.position.y = t * 0.56;
      sofaCushionsGroup.position.z = t * 0.24;
      sofaBackGroup.position.z = -t * 0.28;
      sofaArmsGroup.position.y = t * 0.18;
    }

    applyExplodedPose(currentExploded);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;

        const now = performance.now();
        const dt = Math.min(0.08, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        let needsMoreFrames = false;

        const targetExp = targetsRef.current.exploded;
        if (Math.abs(currentExploded - targetExp) > 0.0015) {
          if (isSoftwareGl) {
            currentExploded = targetExp;
          } else {
            currentExploded = THREE.MathUtils.damp(currentExploded, targetExp, 9.5, dt);
            needsMoreFrames = true;
          }
          applyExplodedPose(currentExploded);
        } else if (currentExploded !== targetExp) {
          currentExploded = targetExp;
          applyExplodedPose(currentExploded);
        }

        // Smooth exponential scale morphing across Compact / Standard / Grand sizes
        const targetSX = targetsRef.current.scaleX;
        const targetSZ = targetsRef.current.scaleZ;
        if (Math.abs(currentScaleX - targetSX) > 0.002 || Math.abs(currentScaleZ - targetSZ) > 0.002) {
          if (isSoftwareGl) {
            currentScaleX = targetSX;
            currentScaleZ = targetSZ;
          } else {
            currentScaleX = THREE.MathUtils.damp(currentScaleX, targetSX, 9.0, dt);
            currentScaleZ = THREE.MathUtils.damp(currentScaleZ, targetSZ, 9.0, dt);
            needsMoreFrames = true;
          }
          tableRoot.scale.set(currentScaleX, 1, currentScaleZ);
          bedRoot.scale.set(currentScaleX, 1, currentScaleZ);
          sofaRoot.scale.set(currentScaleX, 1, currentScaleZ);
        }

        if (targetsRef.current.camPresetActive) {
          _camGoalPos.copy(targetsRef.current.camTargetPos);
          _camGoalTarget.copy(targetsRef.current.camTargetLook);
          if (isSoftwareGl) {
            camera.position.copy(_camGoalPos);
            controls.target.copy(_camGoalTarget);
            targetsRef.current.camPresetActive = false;
          } else {
            const alpha = 1 - Math.exp(-7.5 * dt);
            camera.position.lerp(_camGoalPos, alpha);
            controls.target.lerp(_camGoalTarget, alpha);
            if (
              camera.position.distanceToSquared(_camGoalPos) < 0.0008 &&
              controls.target.distanceToSquared(_camGoalTarget) < 0.0008
            ) {
              camera.position.copy(_camGoalPos);
              controls.target.copy(_camGoalTarget);
              targetsRef.current.camPresetActive = false;
            } else {
              needsMoreFrames = true;
            }
          }
        }

        const dampingMoved = controls.update();
        if (dampingMoved && !isSoftwareGl) {
          needsMoreFrames = true;
        }

        renderer.render(scene, camera);

        // Project 3D world joinery hotspots directly onto DOM pin refs (zero React re-renders)
        const currentPieceSpec = getAtelierPieceSpec(targetsRef.current.pieceId);
        const cw = container?.clientWidth || initialW;
        const ch = container?.clientHeight || initialH;
        const expOffset = computeExplodedOffsets(currentExploded);
        for (let i = 0; i < currentPieceSpec.hotspots.length; i++) {
          const hs = currentPieceSpec.hotspots[i];
          const el = hotspotElRefs.current[hs.id];
          if (!el) continue;
          const wy =
            hs.id === 'table-slab'
              ? hs.worldPos[1] + expOffset.topSlabY
              : hs.id === 'table-ferrule'
              ? hs.worldPos[1] + expOffset.ferruleDropY
              : hs.worldPos[1];
          _hotspotProj.set(
            hs.worldPos[0] * currentScaleX,
            wy,
            hs.worldPos[2] * currentScaleZ
          );
          _hotspotProj.project(camera);
          const visible = _hotspotProj.z >= -1 && _hotspotProj.z <= 1;
          const sx = (_hotspotProj.x * 0.5 + 0.5) * cw;
          const sy = (-_hotspotProj.y * 0.5 + 0.5) * ch;
          el.style.transform = `translate3d(${Math.round(sx)}px, ${Math.round(sy)}px, 0) translate(-50%, -50%)`;
          el.style.opacity = visible ? '1' : '0';
        }

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || needsMoreFrames)) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    const onControlStart = () => {
      targetsRef.current.camPresetActive = false;
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    const resizeObserver = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width < 10 || rect.height < 10) return;
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, rect.height);
      requestRender();
    });
    resizeObserver.observe(container);

    // Expose imperative bridge for React controls
    sceneApiRef.current = {
      applyPiece: (nextPiece: AtelierPieceId, nextScaleX: number, nextScaleZ: number) => {
        tableRoot.visible = nextPiece === 'table';
        bedRoot.visible = nextPiece === 'bed';
        sofaRoot.visible = nextPiece === 'sofa';
        targetsRef.current.pieceId = nextPiece;
        targetsRef.current.scaleX = nextScaleX;
        targetsRef.current.scaleZ = nextScaleZ;
        requestRender();
      },
      applyScale: (nextScaleX: number, nextScaleZ: number) => {
        targetsRef.current.scaleX = nextScaleX;
        targetsRef.current.scaleZ = nextScaleZ;
        requestRender();
      },
      applyMaterial: (nextTimber: AtelierTimberId, nextFinish: AtelierFinishId) => {
        const maps = getMaps(nextTimber);
        const fSpec = getAtelierFinishSpec(nextFinish);

        primaryWoodMat.map = maps.albedo;
        primaryWoodMat.bumpMap = maps.bump;
        primaryWoodMat.roughness = fSpec.roughness;
        primaryWoodMat.clearcoat = fSpec.clearcoat;
        primaryWoodMat.clearcoatRoughness = fSpec.clearcoatRoughness;
        primaryWoodMat.envMapIntensity = fSpec.envMapIntensity;
        primaryWoodMat.needsUpdate = true;

        tenonWoodMat.map = maps.albedo;
        tenonWoodMat.bumpMap = maps.bump;
        tenonWoodMat.roughness = Math.min(0.9, fSpec.roughness + 0.25);
        tenonWoodMat.needsUpdate = true;

        requestRender();
      },
      applyLighting: (mood: AtelierLightMood) => {
        const cfg = STUDIO_LIGHT_MOODS[mood];
        scene.background = new THREE.Color(cfg.bgHex);
        scene.fog = new THREE.FogExp2(cfg.bgHex, 0.13);
        keyLight.color.setHex(cfg.keyColor);
        keyLight.intensity = cfg.keyIntensity;
        keyLight.position.set(...cfg.keyPos);
        rimLight.color.setHex(cfg.rimColor);
        rimLight.intensity = cfg.rimIntensity;
        hemiLight.color.setHex(cfg.hemiSky);
        hemiLight.groundColor.setHex(cfg.hemiGround);
        hemiLight.intensity = cfg.hemiIntensity;
        renderer.toneMappingExposure = cfg.exposure;
        requestRender();
      },
      applyXray: (enabled: boolean) => {
        primaryWoodMat.transparent = enabled;
        primaryWoodMat.opacity = enabled ? 0.32 : 1.0;
        primaryWoodMat.depthWrite = !enabled;
        primaryWoodMat.needsUpdate = true;

        linenMat.transparent = enabled;
        linenMat.opacity = enabled ? 0.28 : 1.0;
        linenMat.depthWrite = !enabled;
        linenMat.needsUpdate = true;

        linenPillowMat.transparent = enabled;
        linenPillowMat.opacity = enabled ? 0.25 : 1.0;
        linenPillowMat.depthWrite = !enabled;
        linenPillowMat.needsUpdate = true;

        for (let i = 0; i < xrayLines.length; i++) {
          xrayLines[i].visible = enabled;
        }
        requestRender();
      },
      focusHotspot: (hotspot: AtelierHotspot) => {
        targetsRef.current.camTargetPos.set(...hotspot.cameraPos);
        targetsRef.current.camTargetLook.set(...hotspot.cameraTarget);
        targetsRef.current.camPresetActive = true;
        requestRender();
      },
      requestRender,
      jumpCameraPreset: (presetId: AtelierCameraPresetId) => {
        const preset =
          ATELIER_CAMERA_PRESETS.find((p) => p.id === presetId) ?? ATELIER_CAMERA_PRESETS[0];
        targetsRef.current.camTargetPos.set(...preset.position);
        targetsRef.current.camTargetLook.set(...preset.target);
        targetsRef.current.camPresetActive = true;
        requestRender();
      },
    };

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();

      geometriesToDispose.forEach((g) => g.dispose());
      floorGeo.dispose();
      contactGeo.dispose();
      ringGeo.dispose();

      primaryWoodMat.dispose();
      tenonWoodMat.dispose();
      mortiseMat.dispose();
      brassMat.dispose();
      linenMat.dispose();
      linenPillowMat.dispose();
      marinePlyMat.dispose();
      xrayLineMat.dispose();
      floorMat.dispose();
      contactMat.dispose();
      ringMat.dispose();

      contactTex.dispose();
      textureCache.forEach((m) => {
        m.albedo.dispose();
        m.bump.dispose();
      });
      envTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneApiRef.current = null;
    };
  }, []);

  // Re-project hotspot pins immediately after React mounts new piece pins or re-expands dock
  useEffect(() => {
    sceneApiRef.current?.requestRender();
  }, [pieceId, dockExpanded]);

  const activePiece = getAtelierPieceSpec(pieceId);
  const activeScale = activePiece.scales[scaleId];
  const activeTimber = getAtelierTimberSpec(timberId);
  const activeFinish = getAtelierFinishSpec(finishId);
  const livePrice = computeAtelierLivePriceRange(pieceId, timberId, finishId, scaleId);
  const activeHotspot =
    activePiece.hotspots.find((h) => h.id === activeHotspotId) ?? null;

  const handleSelectPiece = (id: AtelierPieceId) => {
    const nextSpec = getAtelierPieceSpec(id);
    const nextScale = nextSpec.scales[scaleId];
    setPieceId(id);
    setActiveHotspotId(null);
    targetsRef.current.pieceId = id;
    sceneApiRef.current?.applyPiece(id, nextScale.scaleX, nextScale.scaleZ);
  };

  const handleSelectScale = (nextScaleId: AtelierScaleId) => {
    setScaleId(nextScaleId);
    const nextScale = activePiece.scales[nextScaleId];
    sceneApiRef.current?.applyScale(nextScale.scaleX, nextScale.scaleZ);
  };

  const handleFocusHotspot = (hs: AtelierHotspot) => {
    setActiveHotspotId((prev) => (prev === hs.id ? null : hs.id));
    sceneApiRef.current?.focusHotspot(hs);
  };

  const handleSelectTimber = (id: AtelierTimberId) => {
    setTimberId(id);
    targetsRef.current.timberId = id;
    sceneApiRef.current?.applyMaterial(id, finishId);
  };

  const handleSelectFinish = (id: AtelierFinishId) => {
    setFinishId(id);
    targetsRef.current.finishId = id;
    sceneApiRef.current?.applyMaterial(timberId, id);
  };

  const handleExplodedChange = (percent: number) => {
    setExplodedPercent(percent);
    targetsRef.current.exploded = percent / 100;
    sceneApiRef.current?.requestRender();
  };

  const handleSelectCamera = (presetId: AtelierCameraPresetId) => {
    setCameraPreset(presetId);
    setActiveHotspotId(null);
    sceneApiRef.current?.jumpCameraPreset(presetId);
  };

  const handleSelectLightMood = (mood: AtelierLightMood) => {
    setLightMood(mood);
    sceneApiRef.current?.applyLighting(mood);
  };

  const handleToggleXray = () => {
    setXrayMode((prev) => {
      const next = !prev;
      targetsRef.current.xray = next;
      sceneApiRef.current?.applyXray(next);
      return next;
    });
  };

  const handleResetView = () => {
    setExplodedPercent(22);
    targetsRef.current.exploded = 0.22;
    setScaleId('standard');
    setActiveHotspotId(null);
    setCameraPreset('architectural');
    setLightMood('daylight');
    setXrayMode(false);
    targetsRef.current.xray = false;
    sceneApiRef.current?.applyScale(1.0, 1.0);
    sceneApiRef.current?.applyXray(false);
    sceneApiRef.current?.applyLighting('daylight');
    sceneApiRef.current?.jumpCameraPreset('architectural');
  };

  return (
    <section
      id="timber-atelier-3d"
      aria-labelledby="atelier-3d-heading"
      className="relative scroll-mt-16 bg-[#0E0D0B] text-[#F4F1EA] border-y border-white/10 pt-14 pb-12 sm:pt-16 sm:pb-16"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Editorial Intro + 3-Piece Bespoke Model Selector */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6">
          <div className="max-w-2xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#D6B47C] mb-2.5">
              Interactive 3D Joinery Studio · Real-Time WebGL
            </p>
            <h2
              id="atelier-3d-heading"
              className="font-serif text-3xl sm:text-5xl font-light tracking-[-0.02em] text-[#F4F1EA] leading-[1.03]"
            >
              Inspect solid-wood joinery{' '}
              <span className="italic text-[#D6B47C]">across three builds.</span>
            </h2>
          </div>

          {/* 3-Piece Furniture Switcher (Sharp Architectural Tabs) */}
          <div
            role="tablist"
            aria-label="3D Furniture Models"
            className="inline-flex flex-wrap items-center gap-1 rounded-[2px] bg-[#161411] border border-white/12 p-1 self-start lg:self-end"
          >
            {ATELIER_PIECES.map((piece) => {
              const selected = piece.id === pieceId;
              return (
                <button
                  key={piece.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  data-testid={`atelier-piece-${piece.id}`}
                  onClick={() => handleSelectPiece(piece.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] text-[11px] font-medium uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-[#F4F1EA] text-[#141210]'
                      : 'text-[#BDB4A7] hover:text-[#F4F1EA] hover:bg-white/5'
                  }`}
                >
                  <span className="font-mono text-[10px] opacity-75">{piece.code}</span>
                  <span>{piece.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dedicated 3D Viewport Container (Fits 100% inside 1440x900 with unobstructed center & zero dock clip) */}
        <div
          data-testid="wood-atelier-viewport"
          data-cursor="ORBIT 3D"
          data-piece={pieceId}
          data-scale={scaleId}
          data-timber={timberId}
          data-finish={finishId}
          data-light-mood={lightMood}
          data-xray={xrayMode ? 'true' : 'false'}
          data-exploded={explodedPercent}
          className="relative w-full h-[465px] sm:h-[515px] rounded-[2px] overflow-hidden border border-white/12 bg-[#0E0D0B]"
        >
          {/* Isolated WebGL Mount Ref */}
          <div ref={canvasMountRef} className="absolute inset-0 w-full h-full" />

          {/* World-Projected Spatial 3D Joinery Inspection Pins (Zero Backdrop-Blur) */}
          {!webglUnavailable && dockExpanded && (
            <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
              {activePiece.hotspots.map((hs, idx) => {
                const isSelected = activeHotspotId === hs.id;
                return (
                  <button
                    key={hs.id}
                    ref={(el) => {
                      hotspotElRefs.current[hs.id] = el;
                    }}
                    type="button"
                    data-testid={`atelier-hotspot-${hs.id}`}
                    onClick={() => handleFocusHotspot(hs)}
                    aria-label={`Inspect ${hs.label}`}
                    aria-pressed={isSelected}
                    style={{ opacity: 0 }}
                    className={`pointer-events-auto absolute top-0 left-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] border text-[10px] font-medium uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap shadow-lg ${
                      isSelected
                        ? 'bg-[#D6B47C] border-[#F4F1EA] text-[#141210]'
                        : 'bg-[#0E0D0B]/92 border-[#D6B47C]/60 text-[#F4F1EA] hover:bg-[#F4F1EA] hover:text-[#141210] hover:border-[#F4F1EA]'
                    }`}
                  >
                    <span className="font-mono text-[10px] opacity-80">0{idx + 1}</span>
                    <span className="hidden md:inline">{hs.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {webglUnavailable && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-[#141210]">
              <p className="font-serif text-2xl font-light text-[#F4F1EA] mb-2">
                Interactive 3D Preview Requires WebGL
              </p>
              <p className="text-sm text-[#BDB4A7] max-w-md">
                Your browser currently has hardware/WebGL graphics disabled. You can still compare
                all timber grades and request a live Kasheli workshop swatch visit below.
              </p>
            </div>
          )}

          {/* Minimal Top-Left Specimen, Scale Selector & Live Price Readout (Solid dark surface — zero backdrop-blur over WebGL) */}
          <div className="absolute top-4 left-4 sm:top-5 sm:left-5 z-20 bg-[#0E0D0B]/94 border border-white/12 rounded-[2px] px-4 py-3.5 max-w-[285px] sm:max-w-[325px]">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D6B47C]">
              {activeScale.dimensionsLabel}
            </p>
            <p className="font-serif text-xl sm:text-2xl font-light text-[#F4F1EA] leading-tight mt-1">
              {activeTimber.name} · <span className="italic">{activeFinish.shortLabel}</span>
            </p>
            <p
              data-testid="atelier-live-price"
              className="font-mono text-xs font-medium text-[#D6B47C] mt-1 tabular-nums"
            >
              Est. {livePrice.rangeText}
            </p>

            {/* Live Room Scale Switcher (Physically Morphs 3D Geometry & Price) */}
            <div
              role="radiogroup"
              aria-label="3D Furniture Size Scale"
              className="mt-2.5 inline-flex items-center gap-0.5 rounded-[2px] bg-[#161411] p-0.5 border border-white/10"
            >
              {(['compact', 'standard', 'grand'] as AtelierScaleId[]).map((sid) => {
                const s = activePiece.scales[sid];
                const active = scaleId === sid;
                return (
                  <button
                    key={sid}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    data-testid={`atelier-scale-${sid}`}
                    onClick={() => handleSelectScale(sid)}
                    className={`px-2 py-1 rounded-[2px] text-[10px] font-medium uppercase tracking-[0.1em] transition-colors cursor-pointer whitespace-nowrap ${
                      active ? 'bg-[#F4F1EA] text-[#141210]' : 'text-[#BDB4A7] hover:text-[#F4F1EA]'
                    }`}
                  >
                    {s.shortLabel}
                  </button>
                );
              })}
            </div>

            <p className="text-[11px] text-[#CFC7BA] mt-2.5 leading-relaxed hidden sm:block">
              {activeHotspot ? (
                <>
                  <strong className="text-[#D6B47C] font-medium">{activeHotspot.label}:</strong>{' '}
                  {activeHotspot.detail}
                </>
              ) : (
                activePiece.joineryHighlight
              )}
            </p>
          </div>

          {/* Compact Top-Right Lighting Mood + X-Ray Blueprint CAD Toggle (Solid surface — zero backdrop-blur) */}
          <div className="absolute top-4 right-4 sm:top-5 sm:right-5 z-20 flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleXray}
              aria-pressed={xrayMode}
              data-testid="atelier-xray-toggle"
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-[2px] border text-[10px] font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap ${
                xrayMode
                  ? 'bg-[#D6B47C] text-[#141210] border-[#D6B47C]'
                  : 'bg-[#0E0D0B]/94 text-[#EAE4DA] border-white/14 hover:border-[#D6B47C]'
              }`}
            >
              <ScanLine className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>X-Ray CAD</span>
            </button>

            <div
              role="group"
              aria-label="Studio Lighting Mood"
              className="inline-flex items-center gap-0.5 rounded-[2px] bg-[#0E0D0B]/94 border border-white/14 p-1"
            >
              {(
                [
                  { id: 'daylight', label: 'Day', Icon: Sun },
                  { id: 'sunset', label: 'Sunset', Icon: Sunset },
                  { id: 'warm-lamp', label: 'Lamp', Icon: Lamp },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = lightMood === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectLightMood(id)}
                    aria-pressed={active}
                    data-testid={`atelier-light-${id}`}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[2px] text-[10px] font-medium uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap ${
                      active ? 'bg-[#F4F1EA] text-[#141210]' : 'text-[#CFC7BA] hover:text-[#F4F1EA]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Unified Collapsible Bottom Control Dock (Zero Side Panels; Zero Backdrop-Blur Over WebGL) */}
          <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 w-[min(980px,calc(100%-24px))] flex flex-col items-center">
            <button
              type="button"
              onClick={() => setDockExpanded((prev) => !prev)}
              aria-expanded={dockExpanded}
              className="mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-[2px] bg-[#141210]/95 hover:bg-[#1F1B17] border border-white/14 text-[10px] font-mono uppercase tracking-[0.16em] text-[#E5DDD0] transition-colors cursor-pointer whitespace-nowrap"
            >
              {dockExpanded ? (
                <>
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Hide Controls</span>
                </>
              ) : (
                <>
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Show Controls</span>
                </>
              )}
            </button>

            <div
              className={`w-full rounded-[2px] bg-[#141210]/96 border border-white/14 shadow-2xl transition-all duration-300 overflow-hidden ${
                dockExpanded
                  ? 'opacity-100 translate-y-0 max-h-[340px] px-4 py-3 sm:px-5 sm:py-3.5'
                  : 'opacity-0 translate-y-4 max-h-0 p-0 border-transparent pointer-events-none'
              }`}
            >
              <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-x-5 gap-y-3">
                {/* 1. Timber Species Swatches */}
                <div className="shrink-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#ABA396] mb-1.5">
                    Timber Species
                  </p>
                  <div className="flex items-center gap-2" role="radiogroup" aria-label="3D Timber Species">
                    {ATELIER_TIMBERS.map((t) => {
                      const selected = t.id === timberId;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          aria-label={t.name}
                          title={t.name}
                          onClick={() => handleSelectTimber(t.id)}
                          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full transition-transform cursor-pointer ${
                            selected
                              ? 'ring-2 ring-[#D6B47C] ring-offset-2 ring-offset-[#141210] scale-105'
                              : 'opacity-80 hover:opacity-100'
                          }`}
                          style={{
                            background: `linear-gradient(135deg, ${t.baseHex} 0%, ${t.grainHex} 100%)`,
                          }}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* 2. Hand-Rubbed Polish Sheen */}
                <div className="shrink-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#ABA396] mb-1.5">
                    Polish Sheen
                  </p>
                  <div className="inline-flex rounded-[2px] bg-[#0E0D0B] p-0.5 border border-white/10">
                    {ATELIER_FINISHES.map((f) => {
                      const active = f.id === finishId;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => handleSelectFinish(f.id)}
                          aria-pressed={active}
                          className={`px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.1em] rounded-[2px] transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#F4F1EA] text-[#141210]'
                              : 'text-[#BDB4A7] hover:text-[#F4F1EA]'
                          }`}
                        >
                          {f.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Exploded Mortise & Tenon Slider */}
                <div className="w-full sm:w-44 lg:w-40 shrink-0">
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.14em] mb-1.5">
                    <label htmlFor="atelier-exploded-slider" className="text-[#ABA396]">
                      Exploded Joinery
                    </label>
                    <span className="text-[#D6B47C] tabular-nums">{explodedPercent}%</span>
                  </div>
                  <input
                    id="atelier-exploded-slider"
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={explodedPercent}
                    onChange={(e) => handleExplodedChange(Number(e.target.value))}
                    className="w-full wood-slider"
                  />
                </div>

                {/* 4. Camera Presets & Quote Handoff */}
                <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0 w-full sm:w-auto">
                  <div className="flex items-center gap-1">
                    {ATELIER_CAMERA_PRESETS.map((preset) => {
                      const active = cameraPreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleSelectCamera(preset.id)}
                          aria-pressed={active}
                          className={`px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-[0.12em] rounded-[2px] border transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'border-[#D6B47C] text-[#D6B47C] bg-[#D6B47C]/10'
                              : 'border-white/12 text-[#BDB4A7] hover:text-[#F4F1EA]'
                          }`}
                        >
                          {preset.id === 'architectural'
                            ? '3/4'
                            : preset.id === 'joinery-macro'
                            ? 'Joint'
                            : 'Top'}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={handleResetView}
                      aria-label="Reset 3D camera and joinery view"
                      className="p-1.5 rounded-[2px] border border-white/12 text-[#BDB4A7] hover:text-[#F4F1EA] transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onQuoteSelection(
                        activeTimber.estimatorWood,
                        activeFinish.estimatorFinish,
                        activePiece.estimatorCategory,
                        { lengthFt: activeScale.lengthFt, depthFt: activeScale.depthFt }
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] bg-[#F4F1EA] hover:bg-[#D6B47C] text-[#141210] text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Quote {activeScale.shortLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
