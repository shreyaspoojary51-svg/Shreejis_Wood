import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { ArrowRight, ChevronDown, ChevronUp, Lamp, RotateCcw, Sun, Sunset } from 'lucide-react';
import {
  ATELIER_CAMERA_PRESETS,
  ATELIER_FINISHES,
  ATELIER_TIMBERS,
  AtelierCameraPresetId,
  AtelierFinishId,
  AtelierTimberId,
  computeExplodedOffsets,
  getAtelierFinishSpec,
  getAtelierTimberSpec,
} from '../utils/woodAtelier';
import { createContactShadowTexture, createWoodTextures, ProceduralWoodMaps } from '../utils/proceduralWoodTexture';
import { WoodSpeciesId } from '../data/catalog';
import { FinishId } from '../utils/estimator';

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
    bgHex: 0x161411,
    keyColor: 0xfff1dc,
    keyIntensity: 2.15,
    keyPos: [4.5, 6.2, 4.2],
    rimColor: 0xffe1b5,
    rimIntensity: 0.95,
    hemiSky: 0xd9e4f5,
    hemiGround: 0x3b2c1e,
    hemiIntensity: 0.65,
    exposure: 1.12,
  },
  sunset: {
    label: 'Sunset',
    bgHex: 0x1d1410,
    keyColor: 0xffa65c,
    keyIntensity: 2.55,
    keyPos: [6.0, 2.6, 3.6],
    rimColor: 0xffc88a,
    rimIntensity: 1.25,
    hemiSky: 0xf4b686,
    hemiGround: 0x3a2012,
    hemiIntensity: 0.72,
    exposure: 1.18,
  },
  'warm-lamp': {
    label: 'Lamp',
    bgHex: 0x12100e,
    keyColor: 0xffd7a1,
    keyIntensity: 1.85,
    keyPos: [2.2, 4.6, 2.8],
    rimColor: 0xe69f58,
    rimIntensity: 0.75,
    hemiSky: 0x7b6550,
    hemiGround: 0x241911,
    hemiIntensity: 0.5,
    exposure: 1.08,
  },
};

interface WoodJoineryAtelier3DProps {
  onQuoteSelection: (wood: WoodSpeciesId, finish: FinishId) => void;
}

// Pre-allocated scratch vectors at module scope (zero GC in render ticks)
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();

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

  const [timberId, setTimberId] = useState<AtelierTimberId>('burma-teak');
  const [finishId, setFinishId] = useState<AtelierFinishId>('matte-melamine');
  const [lightMood, setLightMood] = useState<AtelierLightMood>('daylight');
  const [cameraPreset, setCameraPreset] = useState<AtelierCameraPresetId>('architectural');
  const [explodedPercent, setExplodedPercent] = useState<number>(22);
  const [dockExpanded, setDockExpanded] = useState<boolean>(true);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);

  // Mutable scene state refs so React UI updates never tear down the WebGLRenderer
  const targetsRef = useRef({
    exploded: 0.22,
    timberId: 'burma-teak' as AtelierTimberId,
    finishId: 'matte-melamine' as AtelierFinishId,
    camPresetActive: false,
    camTargetPos: new THREE.Vector3(3.25, 2.05, 3.65),
    camTargetLook: new THREE.Vector3(0, 0.48, 0),
  });

  const sceneApiRef = useRef<{
    applyMaterial: (timber: AtelierTimberId, finish: AtelierFinishId) => void;
    applyLighting: (mood: AtelierLightMood) => void;
    requestRender: () => void;
    jumpCameraPreset: (preset: AtelierCameraPresetId) => void;
  } | null>(null);

  // Keyboard shortcut 'H' to toggle Zen/Cinema dock visibility
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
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
    const bgHex = 0x161411;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.068);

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
      color: 0x1d1a16,
      roughness: 0.88,
      metalness: 0.05,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = 0;
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    const contactTex = createContactShadowTexture();
    const contactGeo = new THREE.PlaneGeometry(3.5, 2.4);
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
    const ringGeo = new THREE.RingGeometry(1.78, 1.805, 64);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xc8792a,
      transparent: true,
      opacity: 0.24,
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

    // Contrasting end-grain / tenon heartwood material (slightly deeper & more matte to showcase joinery)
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

    // Brushed solid brass hardware & ferrules (distinct roughness/metalness contrast)
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xd6a656,
      metalness: 0.92,
      roughness: 0.22,
      clearcoat: 0.2,
      envMapIntensity: 1.25,
    });

    // =========================================================================
    // COMPOSITE 16-PART PROCEDURAL SOLID-WOOD HANDCRAFTED TABLE (THREE.Group)
    // =========================================================================
    const furnitureGroup = new THREE.Group();
    scene.add(furnitureGroup);

    const geometriesToDispose: THREE.BufferGeometry[] = [];
    const registerGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometriesToDispose.push(g);
      return g;
    };

    const tableW = 2.15;
    const tableD = 1.18;
    const tableH = 0.94;
    const legSpanX = 0.88;
    const legSpanZ = 0.44;
    const apronY = 0.78;

    // 1. Beveled Solid Timber Top Slab
    const topSlabGroup = new THREE.Group();
    const topSlabGeo = registerGeo(createBeveledRoundedRectGeometry(tableW, tableD, 0.068, 0.06, 0.016));
    const topSlabMesh = new THREE.Mesh(topSlabGeo, primaryWoodMat);
    topSlabMesh.castShadow = !isSoftwareGl;
    topSlabMesh.receiveShadow = !isSoftwareGl;
    topSlabGroup.add(topSlabMesh);
    topSlabGroup.position.y = tableH;
    furnitureGroup.add(topSlabGroup);

    // 2. Under-top Sliding Dovetail Anti-Warp Battens (2 solid cleats)
    const battensGroup = new THREE.Group();
    const battenGeo = registerGeo(new THREE.BoxGeometry(0.11, 0.036, tableD - 0.24));
    [-0.56, 0.56].forEach((bx) => {
      const batten = new THREE.Mesh(battenGeo, tenonWoodMat);
      batten.position.set(bx, tableH - 0.06, 0);
      batten.castShadow = !isSoftwareGl;
      battensGroup.add(batten);
    });
    furnitureGroup.add(battensGroup);

    // 3. Four Tapered Solid Timber Legs + Recessed Mortise Pockets + Brushed Brass Ferrules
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

      // Upper square mortise block
      const block = new THREE.Mesh(legCapGeo, primaryWoodMat);
      block.position.y = apronY;
      block.castShadow = !isSoftwareGl;
      block.receiveShadow = !isSoftwareGl;
      legPost.add(block);

      // Dark visible mortise slots on inward faces (revealed during Exploded View!)
      const slotX = new THREE.Mesh(mortiseSlotGeo, mortiseMat);
      slotX.position.set(lx > 0 ? -0.046 : 0.046, apronY, 0);
      slotX.rotation.y = Math.PI / 2;
      legPost.add(slotX);

      const slotZ = new THREE.Mesh(mortiseSlotGeo, mortiseMat);
      slotZ.position.set(0, apronY, lz > 0 ? -0.046 : 0.046);
      legPost.add(slotZ);

      // Tapered lower leg shaft
      const shaft = new THREE.Mesh(legShaftGeo, primaryWoodMat);
      shaft.position.y = (tableH - 0.14) / 2 + 0.09;
      shaft.castShadow = !isSoftwareGl;
      shaft.receiveShadow = !isSoftwareGl;
      legPost.add(shaft);

      legsGroup.add(legPost);

      // Brushed solid brass foot ferrule (grounded at y = 0.055 -> bottom flush at y = 0)
      const ferrule = new THREE.Mesh(ferruleGeo, brassMat);
      ferrule.position.set(lx, 0.055, lz);
      ferrule.castShadow = !isSoftwareGl;
      ferrulesGroup.add(ferrule);
    });
    furnitureGroup.add(legsGroup);
    furnitureGroup.add(ferrulesGroup);

    // 4. Front & Back Mortise-and-Tenon Apron Rails (with protruding tenon tongues!)
    const frontApronGroup = new THREE.Group();
    const backApronGroup = new THREE.Group();
    const longRailGeo = registerGeo(new THREE.BoxGeometry(legSpanX * 2 - 0.095, 0.135, 0.042));
    const tenonTongueXGeo = registerGeo(new THREE.BoxGeometry(0.085, 0.082, 0.022));

    // Back rail (continuous solid beam + dual tenons)
    const backRail = new THREE.Mesh(longRailGeo, primaryWoodMat);
    backRail.position.set(0, apronY, -legSpanZ);
    backRail.castShadow = !isSoftwareGl;
    backApronGroup.add(backRail);

    [-1, 1].forEach((dir) => {
      const tenon = new THREE.Mesh(tenonTongueXGeo, tenonWoodMat);
      tenon.position.set(dir * (legSpanX - 0.015), apronY, -legSpanZ);
      backApronGroup.add(tenon);
    });

    // Front rail split around center drawer opening + dual tenons
    const frontSideRailGeo = registerGeo(new THREE.BoxGeometry(0.46, 0.135, 0.042));
    [-0.60, 0.60].forEach((fx) => {
      const seg = new THREE.Mesh(frontSideRailGeo, primaryWoodMat);
      seg.position.set(fx, apronY, legSpanZ);
      seg.castShadow = !isSoftwareGl;
      frontApronGroup.add(seg);
    });
    [-1, 1].forEach((dir) => {
      const tenon = new THREE.Mesh(tenonTongueXGeo, tenonWoodMat);
      tenon.position.set(dir * (legSpanX - 0.015), apronY, legSpanZ);
      frontApronGroup.add(tenon);
    });
    furnitureGroup.add(frontApronGroup);
    furnitureGroup.add(backApronGroup);

    // 5. Left & Right Side Apron Rails (with protruding Z tenons)
    const leftApronGroup = new THREE.Group();
    const rightApronGroup = new THREE.Group();
    const sideRailGeo = registerGeo(new THREE.BoxGeometry(0.042, 0.135, legSpanZ * 2 - 0.095));
    const tenonTongueZGeo = registerGeo(new THREE.BoxGeometry(0.022, 0.082, 0.085));

    const buildSideRail = (group: THREE.Group, xPos: number) => {
      const rail = new THREE.Mesh(sideRailGeo, primaryWoodMat);
      rail.position.set(xPos, apronY, 0);
      rail.castShadow = !isSoftwareGl;
      group.add(rail);

      [-1, 1].forEach((zDir) => {
        const tenon = new THREE.Mesh(tenonTongueZGeo, tenonWoodMat);
        tenon.position.set(xPos, apronY, zDir * (legSpanZ - 0.015));
        group.add(tenon);
      });
    };
    buildSideRail(leftApronGroup, -legSpanX);
    buildSideRail(rightApronGroup, legSpanX);
    furnitureGroup.add(leftApronGroup);
    furnitureGroup.add(rightApronGroup);

    // 6. Eight Drawbore Solid Wood Dowel Pins (slide outward along X/Z in Exploded View)
    const dowelGeo = registerGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.095, 10));
    const dowels: { mesh: THREE.Mesh; base: [number, number, number]; dir: [number, number, number] }[] = [];
    legCoords.forEach(([lx, lz]) => {
      // Pin along Z face
      const pinZ = new THREE.Mesh(dowelGeo, tenonWoodMat);
      pinZ.rotation.x = Math.PI / 2;
      const pzBase: [number, number, number] = [lx, apronY + 0.02, lz + (lz > 0 ? 0.048 : -0.048)];
      pinZ.position.set(...pzBase);
      furnitureGroup.add(pinZ);
      dowels.push({ mesh: pinZ, base: pzBase, dir: [0, 0, lz > 0 ? 1 : -1] });

      // Pin along X face
      const pinX = new THREE.Mesh(dowelGeo, tenonWoodMat);
      pinX.rotation.z = Math.PI / 2;
      const pxBase: [number, number, number] = [lx + (lx > 0 ? 0.048 : -0.048), apronY - 0.02, lz];
      pinX.position.set(...pxBase);
      furnitureGroup.add(pinX);
      dowels.push({ mesh: pinX, base: pxBase, dir: [lx > 0 ? 1 : -1, 0, 0] });
    });

    // 7. Hand-Fitted Center Dovetail Drawer with Sculpted Brushed Brass Pull
    const drawerGroup = new THREE.Group();
    const drawerFaceGeo = registerGeo(
      createBeveledRoundedRectGeometry(0.72, 0.125, 0.028, 0.01, 0.004)
    );
    drawerFaceGeo.rotateX(Math.PI / 2);
    const drawerFace = new THREE.Mesh(drawerFaceGeo, primaryWoodMat);
    drawerFace.position.set(0, apronY, legSpanZ + 0.014);
    drawerFace.castShadow = !isSoftwareGl;
    drawerGroup.add(drawerFace);

    // Dovetail drawer box sides & bottom
    const drawerSideGeo = registerGeo(new THREE.BoxGeometry(0.022, 0.102, 0.62));
    [-0.33, 0.33].forEach((dx) => {
      const side = new THREE.Mesh(drawerSideGeo, tenonWoodMat);
      side.position.set(dx, apronY, legSpanZ - 0.31);
      drawerGroup.add(side);
    });
    const drawerFloorGeo = registerGeo(new THREE.BoxGeometry(0.64, 0.016, 0.60));
    const drawerFloor = new THREE.Mesh(drawerFloorGeo, tenonWoodMat);
    drawerFloor.position.set(0, apronY - 0.042, legSpanZ - 0.31);
    drawerGroup.add(drawerFloor);

    // Sculpted solid brass bar pull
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
    furnitureGroup.add(drawerGroup);

    // 8. Architectural Lower Stretcher Beam (H-frame joinery stability)
    const stretcherGroup = new THREE.Group();
    const stretcherMainGeo = registerGeo(new THREE.BoxGeometry(legSpanX * 2 - 0.07, 0.044, 0.058));
    const stretcherMain = new THREE.Mesh(stretcherMainGeo, primaryWoodMat);
    stretcherMain.position.set(0, 0.24, 0);
    stretcherMain.castShadow = !isSoftwareGl;
    stretcherGroup.add(stretcherMain);

    const stretcherCrossGeo = registerGeo(new THREE.BoxGeometry(0.048, 0.044, legSpanZ * 2 - 0.06));
    [-legSpanX, legSpanX].forEach((sx) => {
      const cross = new THREE.Mesh(stretcherCrossGeo, primaryWoodMat);
      cross.position.set(sx, 0.24, 0);
      cross.castShadow = !isSoftwareGl;
      stretcherGroup.add(cross);
    });
    furnitureGroup.add(stretcherGroup);

    // Pre-warm shaders once on hardware GPUs (skip on software WebGL)
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // =========================================================================
    // ON-DEMAND RENDERING & EXPONENTIAL DAMPING ENGINE (ZERO IDLE CPU)
    // =========================================================================
    let currentExploded = targetsRef.current.exploded;
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function applyExplodedPose(factor: number) {
      const offsets = computeExplodedOffsets(factor);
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

        // Smooth exponential damping for exploded joinery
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

        // Smooth camera preset transition (cancelled immediately when user drags OrbitControls)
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

    // ResizeObserver for crisp responsive framing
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
        scene.fog = new THREE.FogExp2(cfg.bgHex, 0.068);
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

    // Initial render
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

  const activeTimber = getAtelierTimberSpec(timberId);
  const activeFinish = getAtelierFinishSpec(finishId);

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
    sceneApiRef.current?.jumpCameraPreset(presetId);
  };

  const handleSelectLightMood = (mood: AtelierLightMood) => {
    setLightMood(mood);
    sceneApiRef.current?.applyLighting(mood);
  };

  const handleResetView = () => {
    setExplodedPercent(22);
    targetsRef.current.exploded = 0.22;
    setCameraPreset('architectural');
    setLightMood('daylight');
    sceneApiRef.current?.applyLighting('daylight');
    sceneApiRef.current?.jumpCameraPreset('architectural');
  };

  return (
    <section
      id="timber-atelier-3d"
      aria-labelledby="atelier-3d-heading"
      className="relative scroll-mt-16 bg-[#161411] text-[#FAF8F3] border-y border-[#2E2A24] pt-20 pb-16 sm:pt-24 sm:pb-24"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Intro Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#E8B178] mb-3">
              Interactive 3D Joinery &amp; Timber Studio · Real-Time WebGL Inspection
            </p>
            <h2
              id="atelier-3d-heading"
              className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-[#FAF8F3] leading-[1.08]"
            >
              Inspect our mortise-and-tenon craft from every angle.
            </h2>
          </div>
          <p className="text-sm text-[#BDB4A7] max-w-md leading-relaxed">
            Drag to orbit, switch between Daylight, Golden Sunset, and Evening Lamp lighting, and
            slide the exploded blueprint to inspect drawbore wooden pins and solid tenon tongues.
          </p>
        </div>

        {/* Dedicated 3D Viewport Container (100% unobstructed center; unified collapsible bottom dock) */}
        <div
          data-testid="wood-atelier-viewport"
          data-timber={timberId}
          data-finish={finishId}
          data-light-mood={lightMood}
          data-exploded={explodedPercent}
          className="relative w-full h-[520px] sm:h-[620px] rounded-md overflow-hidden border border-[#2E2A24] bg-[#161411]"
        >
          {/* Isolated WebGL Mount Ref (Never re-mounted by React HUD updates) */}
          <div ref={canvasMountRef} className="absolute inset-0 w-full h-full" />

          {webglUnavailable && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-[#1B1815]">
              <p className="font-serif text-2xl text-[#FAF8F3] mb-2">
                Interactive 3D Preview Requires WebGL
              </p>
              <p className="text-sm text-[#BDB4A7] max-w-md">
                Your browser currently has hardware/WebGL graphics disabled. You can still compare
                all timber grades and request a live Kasheli workshop swatch visit below.
              </p>
            </div>
          )}

          {/* Minimal Top-Left Specimen Readout (Zero viewport obstruction, solid dark surface — no backdrop-blur over WebGL) */}
          <div className="pointer-events-none absolute top-4 left-4 sm:top-5 sm:left-5 z-10 bg-[#161411]/92 border border-white/12 rounded-md px-4 py-3 max-w-[270px] sm:max-w-[290px]">
            <p className="font-serif text-xl sm:text-2xl font-semibold text-[#FAF8F3] leading-tight">
              {activeTimber.name}
            </p>
            <p className="text-xs text-[#D4CCC0] mt-1 font-mono tabular-nums">
              {activeTimber.densityKgM3} · {activeTimber.moistureSpec} · {activeFinish.shortLabel}
            </p>
            <p className="text-[11px] text-[#ABA396] mt-1 leading-snug hidden sm:block">
              {activeTimber.note}
            </p>
          </div>

          {/* Compact Top-Right Studio Lighting Mood Switcher (Solid surface — zero backdrop-blur over WebGL) */}
          <div
            role="group"
            aria-label="Studio Lighting Mood"
            className="absolute top-4 right-4 sm:top-5 sm:right-5 z-20 inline-flex items-center gap-1 rounded-md bg-[#161411]/94 border border-white/14 p-1"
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
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#C8792A] text-white'
                      : 'text-[#CFC7BA] hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              );
            })}
          </div>

          {/* Unified Collapsible Bottom Control Dock (Zero Side Panels; Zero Backdrop-Blur Over WebGL) */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[min(980px,calc(100%-24px))] flex flex-col items-center">
            <button
              type="button"
              onClick={() => setDockExpanded((prev) => !prev)}
              aria-expanded={dockExpanded}
              className="mb-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#1D1A16]/95 hover:bg-[#28231D] border border-white/15 text-[11px] font-medium text-[#E5DDD0] transition-colors cursor-pointer whitespace-nowrap"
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
              className={`w-full rounded-md bg-[#1B1814]/96 border border-white/14 shadow-2xl transition-all duration-300 overflow-hidden ${
                dockExpanded
                  ? 'opacity-100 translate-y-0 max-h-[360px] px-4 py-3.5 sm:px-5 sm:py-4'
                  : 'opacity-0 translate-y-4 max-h-0 p-0 border-transparent pointer-events-none'
              }`}
            >
              <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-x-5 gap-y-3.5">
                {/* 1. Timber Species Swatches */}
                <div className="shrink-0">
                  <p className="text-[11px] font-medium text-[#ABA396] mb-1.5">Timber Species</p>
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
                              ? 'ring-2 ring-[#E8B178] ring-offset-2 ring-offset-[#1B1814] scale-105'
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
                  <p className="text-[11px] font-medium text-[#ABA396] mb-1.5">Polish Sheen</p>
                  <div className="inline-flex rounded-md bg-[#12100E] p-1 border border-white/10">
                    {ATELIER_FINISHES.map((f) => {
                      const active = f.id === finishId;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => handleSelectFinish(f.id)}
                          aria-pressed={active}
                          className={`px-2.5 py-1.5 text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#C8792A] text-white'
                              : 'text-[#BDB4A7] hover:text-white'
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
                  <div className="flex items-center justify-between text-[11px] mb-1.5">
                    <label htmlFor="atelier-exploded-slider" className="font-medium text-[#ABA396]">
                      Exploded Joinery
                    </label>
                    <span className="font-mono text-[#E8B178] tabular-nums">{explodedPercent}%</span>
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
                          className={`px-2.5 py-1.5 text-[11px] font-medium rounded border transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'border-[#E8B178] text-[#E8B178] bg-[#E8B178]/10'
                              : 'border-white/12 text-[#BDB4A7] hover:text-white'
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
                      className="p-1.5 rounded border border-white/12 text-[#BDB4A7] hover:text-white transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onQuoteSelection(activeTimber.estimatorWood, activeFinish.estimatorFinish)
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#C8792A] hover:bg-[#A9621F] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Quote Timber</span>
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
