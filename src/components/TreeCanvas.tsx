import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ORNAMENT_BASE_SCALE,
  ORNAMENT_HOVER_SCALE,
  TREE_SCALE,
  buildOrnamentGroup,
  createOrnamentAssets,
  createPlacementMarker,
  snapToOuterBranchSurface,
} from '../three/ornaments';
import { createSnowSystem } from '../three/snowSystem';
import { createProceduralTextures } from '../three/textures';
import { buildChristmasScene } from '../three/treeBuilder';
import type { CameraPreset, LightMode, SceneThemeId, VillageHouseInfo, WishOrnament } from '../types/tree';
import { ORNAMENT_CATALOG } from '../types/tree';
import type { InteractiveHouseTarget } from '../three/villageHouses';

export interface BranchPoint {
  x: number;
  y: number;
  z: number;
}

export interface CameraFocusRequest {
  preset?: CameraPreset;
  point?: BranchPoint;
  house?: VillageHouseInfo;
  nonce: number;
}

interface TreeCanvasProps {
  wishes: WishOrnament[];
  lightMode: LightMode;
  sceneTheme: SceneThemeId;
  snowEnabled: boolean;
  autoRotate: boolean;
  autoRotateSpeed?: number;
  selectedKind: number;
  isModalOpen: boolean;
  cameraFocus: CameraFocusRequest | null;
  visitedHouseIds: string[];
  onPickBranchPoint: (point: BranchPoint) => void;
  onSelectWish: (wish: WishOrnament) => void;
  onSelectHouse: (house: VillageHouseInfo) => void;
  onNearbyHouseChange: (house: VillageHouseInfo | null) => void;
  onSyncHouses: (houses: VillageHouseInfo[]) => void;
}

interface HoverTip {
  x: number;
  y: number;
  kind: number;
  label: string;
}

import { groundHeightAt } from '../three/terrain';

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  overview: { pos: [0, 9.2, 25.2], target: [0, 2.5, -3.5] },
  topper: { pos: [2.6, 7.7, 5.2], target: [0, 7.0, 0] },
  gifts: { pos: [-3.2, 2.2, 6.4], target: [0.4, 0.75, 0.5] },
  park: { pos: [0, 16.5, 34.5], target: [0, 2.6, -4.0] },
};

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function TreeCanvas({
  wishes,
  lightMode,
  sceneTheme,
  snowEnabled,
  autoRotate,
  autoRotateSpeed = 0.65,
  selectedKind,
  isModalOpen,
  cameraFocus,
  visitedHouseIds,
  onPickBranchPoint,
  onSelectWish,
  onSelectHouse,
  onNearbyHouseChange,
  onSyncHouses,
}: TreeCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [hoverTip, setHoverTip] = useState<HoverTip | null>(null);
  const [cursorStyle, setCursorStyle] = useState<'grab' | 'pointer' | 'crosshair'>('grab');

  const wishesRef = useRef(wishes);
  const lightModeRef = useRef(lightMode);
  const snowRef = useRef(snowEnabled);
  const autoRotateRef = useRef(autoRotate);
  const autoRotateSpeedRef = useRef(autoRotateSpeed);
  const modalOpenRef = useRef(isModalOpen);
  const selectedKindRef = useRef(selectedKind);
  const onPickRef = useRef(onPickBranchPoint);
  const onSelectRef = useRef(onSelectWish);
  const onSelectHouseRef = useRef(onSelectHouse);
  const onNearbyHouseRef = useRef(onNearbyHouseChange);
  const onSyncHousesRef = useRef(onSyncHouses);

  wishesRef.current = wishes;
  lightModeRef.current = lightMode;
  snowRef.current = snowEnabled;
  autoRotateRef.current = autoRotate;
  autoRotateSpeedRef.current = autoRotateSpeed;
  modalOpenRef.current = isModalOpen;
  selectedKindRef.current = selectedKind;
  onPickRef.current = onPickBranchPoint;
  onSelectRef.current = onSelectWish;
  onSelectHouseRef.current = onSelectHouse;
  onNearbyHouseRef.current = onNearbyHouseChange;
  onSyncHousesRef.current = onSyncHouses;

  const rebuildOrnamentsRef = useRef<(() => void) | null>(null);
  const setThemeRef = useRef<((t: SceneThemeId) => void) | null>(null);
  const setVisitedHousesRef = useRef<((ids: Set<string>) => void) | null>(null);
  const sceneThemeRef = useRef<SceneThemeId>(sceneTheme);
  sceneThemeRef.current = sceneTheme;
  const transitionRef = useRef<{
    active: boolean;
    camPos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    camPos: new THREE.Vector3(),
    target: new THREE.Vector3(),
  });

  useEffect(() => {
    rebuildOrnamentsRef.current?.();
  }, [wishes]);

  useEffect(() => {
    setVisitedHousesRef.current?.(new Set(visitedHouseIds));
  }, [visitedHouseIds]);

  const walkRequestRef = useRef<{ x: number; z: number } | null>(null);

  useEffect(() => {
    setThemeRef.current?.(sceneTheme);
    // Gentle camera swoop when changing scene
    if (sceneTheme === 'northpole') {
      transitionRef.current.camPos.set(-3.2, 4.2, 14.5);
      transitionRef.current.target.set(0, 3.0, 0);
      transitionRef.current.active = true;
    } else if (sceneTheme === 'fireworks') {
      transitionRef.current.camPos.set(0, 8.2, 27.5);
      transitionRef.current.target.set(0, 3.0, -4.5);
      transitionRef.current.active = true;
    } else {
      transitionRef.current.camPos.set(0, 9.2, 25.2);
      transitionRef.current.target.set(0, 2.5, -3.5);
      transitionRef.current.active = true;
    }
  }, [sceneTheme]);

  useEffect(() => {
    if (!cameraFocus) return;
    if (cameraFocus.house) {
      const h = cameraFocus.house;
      transitionRef.current.camPos.set(h.camX, h.camY, h.camZ);
      transitionRef.current.target.set(h.porchX, h.porchY + 0.4, h.porchZ);
      transitionRef.current.active = true;
      walkRequestRef.current = { x: h.porchX, z: h.porchZ };
    } else if (cameraFocus.preset) {
      const cfg = CAMERA_PRESETS[cameraFocus.preset];
      transitionRef.current.camPos.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      transitionRef.current.target.set(cfg.target[0], cfg.target[1], cfg.target[2]);
      transitionRef.current.active = true;
    } else if (cameraFocus.point) {
      const snapped = snapToOuterBranchSurface(cameraFocus.point.x, cameraFocus.point.y, cameraFocus.point.z);
      const wx = snapped.x * TREE_SCALE;
      const wy = snapped.y * TREE_SCALE;
      const wz = snapped.z * TREE_SCALE;
      const radialLen = Math.hypot(wx, wz);
      const nx = radialLen > 0.05 ? wx / radialLen : 0;
      const nz = radialLen > 0.05 ? wz / radialLen : 1;
      transitionRef.current.camPos.set(wx + nx * 3.4, Math.max(1.4, wy + 0.65), wz + nz * 3.4);
      transitionRef.current.target.set(wx * 0.72, wy, wz * 0.72);
      transitionRef.current.active = true;
    }
  }, [cameraFocus]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('Thiết bị hoặc trình duyệt hiện tại chưa hỗ trợ WebGL 3D.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x28355c);
    scene.fog = new THREE.FogExp2(0x7c5a6c, 0.0045);

    // Studio Environment Reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 210);
    camera.position.set(0, 9.2, 25.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 2.5, -3.5);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.4;
    controls.maxDistance = 64;
    controls.minPolarAngle = 0.16;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.enablePan = true;
    controls.screenSpacePanning = false;
    controls.panSpeed = 0.95;
    controls.autoRotateSpeed = 0.65;
    controls.update();

    const onControlStart = () => {
      transitionRef.current.active = false;
    };
    controls.addEventListener('start', onControlStart);

    // Bright, Warm & Cheerful Christmas Eve 3-Point Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xcbe2ff, 0xffe4c4, 1.12);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4de, 1.95);
    keyLight.position.set(7.5, 13.5, 9.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 34;
    keyLight.shadow.camera.left = -10;
    keyLight.shadow.camera.right = 10;
    keyLight.shadow.camera.top = 10;
    keyLight.shadow.camera.bottom = -10;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9bd2ff, 0.95);
    rimLight.position.set(-5.5, 6.5, -7);
    scene.add(rimLight);

    const hearthLight = new THREE.PointLight(0xff9f40, 2.1, 20, 1.25);
    hearthLight.position.set(-3.2, 2.2, 4.8);
    scene.add(hearthLight);

    const treeCoreGlow = new THREE.PointLight(0xffcf66, 1.45, 12, 1.35);
    treeCoreGlow.position.set(0, 2.6, 1.9);
    scene.add(treeCoreGlow);

    // Twinkling stars in upper twilight sky
    const starCount = 280;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.44;
      const rad = 32 + Math.random() * 6;
      starPositions[i * 3] = Math.sin(phi) * Math.cos(theta) * rad;
      starPositions[i * 3 + 1] = Math.cos(phi) * rad + 1.5;
      starPositions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * rad;
    }
    const starFieldGeo = new THREE.BufferGeometry();
    starFieldGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starFieldMat = new THREE.PointsMaterial({
      color: 0xfff8dc,
      size: 0.16,
      transparent: true,
      opacity: 0.85,
      fog: false,
    });
    const starField = new THREE.Points(starFieldGeo, starFieldMat);
    scene.add(starField);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createProceduralTextures(maxAniso);
    const builtScene = buildChristmasScene(scene, textures);
    setThemeRef.current = builtScene.setSceneTheme;
    setVisitedHousesRef.current = builtScene.setVisitedHouses;
    builtScene.setSceneTheme(sceneThemeRef.current);
    onSyncHousesRef.current(builtScene.interactiveHouses.map((h) => h.info));
    const houseById = new Map<string, InteractiveHouseTarget>(
      builtScene.interactiveHouses.map((h) => [h.info.id, h]),
    );
    const snowSystem = createSnowSystem(scene, textures);
    const ornamentAssets = createOrnamentAssets(textures.glowSpriteMap);
    const marker = createPlacementMarker();
    builtScene.treeGroup.add(marker);

    // Walkable Little Christmas Traveler Avatar + Snow Destination Ring
    const travelerDisposables: Array<{ dispose: () => void }> = [];
    const tTrack = <T extends { dispose: () => void }>(item: T): T => {
      travelerDisposables.push(item);
      return item;
    };
    const travelerGroup = new THREE.Group();
    const travCoatMat = tTrack(new THREE.MeshStandardMaterial({ color: 0x187942, roughness: 0.72 }));
    const travScarfMat = tTrack(new THREE.MeshStandardMaterial({ color: 0xd92638, roughness: 0.74 }));
    const travFurMat = tTrack(new THREE.MeshStandardMaterial({ color: 0xfffaf3, roughness: 0.88 }));
    const travSkinMat = tTrack(new THREE.MeshStandardMaterial({ color: 0xf7c5a8, roughness: 0.65 }));
    const travGoldMat = tTrack(
      new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xffae33, emissiveIntensity: 2.2, roughness: 0.2 }),
    );
    const travDarkMat = tTrack(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }));

    const tBootGeo = tTrack(new THREE.CylinderGeometry(0.06, 0.07, 0.14, 10));
    const tBootL = new THREE.Mesh(tBootGeo, travDarkMat);
    tBootL.position.set(-0.08, 0.07, 0);
    const tBootR = new THREE.Mesh(tBootGeo, travDarkMat);
    tBootR.position.set(0.08, 0.07, 0);
    const tCoat = new THREE.Mesh(tTrack(new THREE.ConeGeometry(0.26, 0.56, 14)), travCoatMat);
    tCoat.position.y = 0.39;
    tCoat.castShadow = true;
    const tHem = new THREE.Mesh(tTrack(new THREE.TorusGeometry(0.25, 0.036, 8, 16)), travFurMat);
    tHem.position.y = 0.13;
    tHem.rotation.x = Math.PI / 2;
    const tScarf = new THREE.Mesh(tTrack(new THREE.TorusGeometry(0.15, 0.042, 8, 16)), travScarfMat);
    tScarf.position.y = 0.65;
    tScarf.rotation.x = Math.PI / 2;
    const tHead = new THREE.Mesh(tTrack(new THREE.SphereGeometry(0.15, 14, 12)), travSkinMat);
    tHead.position.y = 0.79;
    tHead.castShadow = true;
    const tHat = new THREE.Mesh(tTrack(new THREE.ConeGeometry(0.155, 0.28, 12)), travScarfMat);
    tHat.position.set(0, 0.98, -0.02);
    tHat.rotation.x = -0.15;
    const tPom = new THREE.Mesh(tTrack(new THREE.SphereGeometry(0.045, 8, 8)), travFurMat);
    tPom.position.set(0, 1.12, -0.05);
    const tLantern = new THREE.Mesh(tTrack(new THREE.OctahedronGeometry(0.07, 0)), travGoldMat);
    tLantern.position.set(0.22, 0.45, 0.16);
    const tLight = new THREE.PointLight(0xffb84d, 1.5, 5.5, 1.4);
    tLight.position.set(0.22, 0.52, 0.16);
    travelerGroup.add(tBootL, tBootR, tCoat, tHem, tScarf, tHead, tHat, tPom, tLantern, tLight);
    travelerGroup.position.set(-1.35, groundHeightAt(-1.35, 5.2), 5.2);
    travelerGroup.rotation.y = Math.PI;
    scene.add(travelerGroup);

    const destRingGeo = tTrack(new THREE.RingGeometry(0.32, 0.45, 24));
    const destRingMat = tTrack(
      new THREE.MeshBasicMaterial({
        color: 0xffe066,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    const destRing = new THREE.Mesh(destRingGeo, destRingMat);
    destRing.rotation.x = -Math.PI / 2;
    destRing.visible = false;
    scene.add(destRing);

    const walkState = {
      active: false,
      targetX: -1.35,
      targetZ: 5.2,
      followCamera: false,
      ringAge: 0,
    };

    const ornamentMeshes: THREE.Group[] = [];
    let hoveredWishIndex: number | null = null;

    function syncOrnaments(): void {
      while (builtScene.ornamentGroup.children.length > 0) {
        builtScene.ornamentGroup.remove(builtScene.ornamentGroup.children[0]);
      }
      ornamentMeshes.length = 0;

      wishesRef.current.forEach((wish, idx) => {
        if (typeof wish.x !== 'number' || typeof wish.y !== 'number' || typeof wish.z !== 'number') return;
        const grp = buildOrnamentGroup(wish.k, wish.x, wish.y, wish.z, idx, wish.id, ornamentAssets);
        builtScene.ornamentGroup.add(grp);
        ornamentMeshes.push(grp);
      });
    }

    rebuildOrnamentsRef.current = syncOrnaments;
    syncOrnaments();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const _localPt = new THREE.Vector3();

    function setPointerFromEvent(e: PointerEvent): void {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    }

    let downState: { x: number; y: number; dist: number } | null = null;
    let lastMoveRaycast = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) {
        downState = null;
        return;
      }
      downState = { x: e.clientX, y: e.clientY, dist: 0 };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (downState) {
        downState.dist += Math.abs(e.clientX - downState.x) + Math.abs(e.clientY - downState.y);
        downState.x = e.clientX;
        downState.y = e.clientY;
        if (downState.dist > 6) {
          marker.visible = false;
          setHoverTip(null);
          return;
        }
      }

      if (modalOpenRef.current) return;
      const now = performance.now();
      if (now - lastMoveRaycast < 36) return;
      lastMoveRaycast = now;

      setPointerFromEvent(e);
      raycaster.setFromCamera(pointerNdc, camera);

      const ornHits = raycaster.intersectObjects(builtScene.ornamentGroup.children, true);
      if (ornHits.length > 0) {
        let obj: THREE.Object3D | null = ornHits[0].object;
        while (obj && obj.userData.wishIndex === undefined) {
          obj = obj.parent;
        }
        if (obj && typeof obj.userData.wishIndex === 'number') {
          const idx = obj.userData.wishIndex as number;
          const wish = wishesRef.current[idx];
          hoveredWishIndex = idx;
          marker.visible = false;
          setCursorStyle('pointer');
          if (wish) {
            setHoverTip({
              x: e.clientX,
              y: e.clientY,
              kind: wish.k,
              label: wish.name || 'Ẩn danh',
            });
          }
          return;
        }
      }

      hoveredWishIndex = null;
      setHoverTip(null);

      const branchHits = raycaster.intersectObjects(builtScene.branchTargets, false);
      if (branchHits.length > 0 && branchHits[0].point.y >= 0.75) {
        _localPt.copy(branchHits[0].point);
        builtScene.treeGroup.worldToLocal(_localPt);
        const snapped = snapToOuterBranchSurface(_localPt.x, _localPt.y, _localPt.z);
        marker.position.set(snapped.x, snapped.y, snapped.z);
        marker.lookAt(snapped.x * 2 * TREE_SCALE, snapped.y * TREE_SCALE, snapped.z * 2 * TREE_SCALE);
        marker.visible = true;
        setCursorStyle('crosshair');
      } else {
        marker.visible = false;
        const activeHouseGroups = builtScene.interactiveHouses
          .filter((h) => h.info.sceneTheme === sceneThemeRef.current)
          .map((h) => h.group);
        const houseHits =
          activeHouseGroups.length > 0 ? raycaster.intersectObjects(activeHouseGroups, true) : [];
        if (houseHits.length > 0) {
          let obj: THREE.Object3D | null = houseHits[0].object;
          while (obj && !obj.userData.houseId) obj = obj.parent;
          const target = obj ? houseById.get(obj.userData.houseId as string) : undefined;
          if (target) {
            setCursorStyle('pointer');
            setHoverTip({
              x: e.clientX,
              y: e.clientY,
              kind: -1,
              label: `Ghé thăm: ${target.info.name}`,
            });
            return;
          }
        }
        setCursorStyle('grab');
      }
    };

    const onPointerLeave = () => {
      hoveredWishIndex = null;
      marker.visible = false;
      setHoverTip(null);
      setCursorStyle('grab');
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!downState) return;
      const moved = downState.dist;
      downState = null;
      if (moved >= 7 || modalOpenRef.current) return;

      setPointerFromEvent(e);
      raycaster.setFromCamera(pointerNdc, camera);

      const ornHits = raycaster.intersectObjects(builtScene.ornamentGroup.children, true);
      if (ornHits.length > 0) {
        let obj: THREE.Object3D | null = ornHits[0].object;
        while (obj && obj.userData.wishIndex === undefined) {
          obj = obj.parent;
        }
        if (obj && typeof obj.userData.wishIndex === 'number') {
          const wish = wishesRef.current[obj.userData.wishIndex as number];
          if (wish) {
            onSelectRef.current(wish);
            return;
          }
        }
      }

      const branchHits = raycaster.intersectObjects(builtScene.branchTargets, false);
      if (branchHits.length > 0 && branchHits[0].point.y >= 0.75) {
        _localPt.copy(branchHits[0].point);
        builtScene.treeGroup.worldToLocal(_localPt);
        const snapped = snapToOuterBranchSurface(_localPt.x, _localPt.y, _localPt.z);
        onPickRef.current({
          x: Number(snapped.x.toFixed(3)),
          y: Number(snapped.y.toFixed(3)),
          z: Number(snapped.z.toFixed(3)),
        });
        return;
      }

      const activeHouseGroups = builtScene.interactiveHouses
        .filter((h) => h.info.sceneTheme === sceneThemeRef.current)
        .map((h) => h.group);
      const houseHits =
        activeHouseGroups.length > 0 ? raycaster.intersectObjects(activeHouseGroups, true) : [];
      if (houseHits.length > 0) {
        let obj: THREE.Object3D | null = houseHits[0].object;
        while (obj && !obj.userData.houseId) obj = obj.parent;
        const target = obj ? houseById.get(obj.userData.houseId as string) : undefined;
        if (target) {
          walkState.active = false;
          travelerGroup.position.set(
            target.info.porchX,
            groundHeightAt(target.info.porchX, target.info.porchZ),
            target.info.porchZ,
          );
          transitionRef.current.camPos.set(target.info.camX, target.info.camY, target.info.camZ);
          transitionRef.current.target.set(
            target.info.porchX,
            target.info.porchY + 0.4,
            target.info.porchZ,
          );
          transitionRef.current.active = true;
          onSelectHouseRef.current(target.info);
          return;
        }
      }

      // Click anywhere on the snowy village ground or footpaths to walk there
      const groundHits = raycaster.intersectObject(builtScene.groundMesh, false);
      if (groundHits.length > 0) {
        const pt = groundHits[0].point;
        const distFromCenter = Math.hypot(pt.x, pt.z);
        if (distFromCenter > 3.75 && distFromCenter < 35) {
          walkState.targetX = THREE.MathUtils.clamp(pt.x, -34, 34);
          walkState.targetZ = THREE.MathUtils.clamp(pt.z, -34, 34);
          walkState.active = true;
          walkState.followCamera = true;
          walkState.ringAge = 1.0;
          destRing.position.set(walkState.targetX, groundHeightAt(walkState.targetX, walkState.targetZ) + 0.04, walkState.targetZ);
          destRing.visible = true;
          transitionRef.current.active = false;
        }
      }
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    domEl.addEventListener('pointermove', onPointerMove);
    domEl.addEventListener('pointerleave', onPointerLeave);
    domEl.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglError('Kết nối đồ họa 3D bị gián đoạn. Đang khôi phục...');
    };
    const onContextRestored = () => {
      setWebglError(null);
    };
    domEl.addEventListener('webglcontextlost', onContextLost);
    domEl.addEventListener('webglcontextrestored', onContextRestored);

    // Free-roam WASD / Arrow-key walking on the ground plane (zero GC)
    const keysPressed = new Set<string>();
    const _moveFwd = new THREE.Vector3();
    const _moveRight = new THREE.Vector3();
    const _moveDelta = new THREE.Vector3();

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (
        e.code === 'KeyW' ||
        e.code === 'KeyA' ||
        e.code === 'KeyS' ||
        e.code === 'KeyD' ||
        e.code === 'ArrowUp' ||
        e.code === 'ArrowDown' ||
        e.code === 'ArrowLeft' ||
        e.code === 'ArrowRight' ||
        e.code === 'ShiftLeft' ||
        e.code === 'ShiftRight'
      ) {
        if (e.code.startsWith('Arrow')) e.preventDefault();
        keysPressed.add(e.code);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysPressed.delete(e.code);
    };

    const onWindowBlur = () => {
      keysPressed.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let lastNearbyHouseId: string | null = null;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function tick() {
      if (disposed) return;
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      if (transitionRef.current.active) {
        const lambda = 5.5;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, transitionRef.current.camPos.x, lambda, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, transitionRef.current.camPos.y, lambda, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, transitionRef.current.camPos.z, lambda, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, transitionRef.current.target.x, lambda, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, transitionRef.current.target.y, lambda, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, transitionRef.current.target.z, lambda, delta);

        if (
          camera.position.distanceTo(transitionRef.current.camPos) < 0.04 &&
          controls.target.distanceTo(transitionRef.current.target) < 0.04
        ) {
          transitionRef.current.active = false;
        }
      }

      if (walkRequestRef.current) {
        const req = walkRequestRef.current;
        walkRequestRef.current = null;
        walkState.active = false;
        travelerGroup.position.set(req.x, groundHeightAt(req.x, req.z), req.z);
      }

      let isMovingAvatar = false;
      if (!modalOpenRef.current && keysPressed.size > 0) {
        const moveZ =
          (keysPressed.has('KeyW') || keysPressed.has('ArrowUp') ? 1 : 0) -
          (keysPressed.has('KeyS') || keysPressed.has('ArrowDown') ? 1 : 0);
        const moveX =
          (keysPressed.has('KeyD') || keysPressed.has('ArrowRight') ? 1 : 0) -
          (keysPressed.has('KeyA') || keysPressed.has('ArrowLeft') ? 1 : 0);

        if (moveZ !== 0 || moveX !== 0) {
          transitionRef.current.active = false;
          walkState.active = false;
          camera.getWorldDirection(_moveFwd);
          _moveFwd.y = 0;
          if (_moveFwd.lengthSq() > 1e-6) _moveFwd.normalize();
          else _moveFwd.set(0, 0, -1);

          _moveRight.set(-_moveFwd.z, 0, _moveFwd.x);
          _moveDelta.set(0, 0, 0);
          _moveDelta.addScaledVector(_moveFwd, moveZ);
          _moveDelta.addScaledVector(_moveRight, moveX);
          if (_moveDelta.lengthSq() > 1e-6) {
            isMovingAvatar = true;
            const speed =
              keysPressed.has('ShiftLeft') || keysPressed.has('ShiftRight') ? 11.0 : 6.5;
            _moveDelta.normalize().multiplyScalar(speed * Math.min(delta, 0.1));
            camera.position.add(_moveDelta);
            controls.target.add(_moveDelta);
            travelerGroup.position.x = THREE.MathUtils.clamp(travelerGroup.position.x + _moveDelta.x, -36, 36);
            travelerGroup.position.z = THREE.MathUtils.clamp(travelerGroup.position.z + _moveDelta.z, -36, 36);
            travelerGroup.rotation.y = Math.atan2(_moveDelta.x, _moveDelta.z);
          }
        }
      } else if (!modalOpenRef.current && walkState.active) {
        const dx = walkState.targetX - travelerGroup.position.x;
        const dz = walkState.targetZ - travelerGroup.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.22) {
          walkState.active = false;
        } else {
          isMovingAvatar = true;
          const stepDist = Math.min(dist, 6.8 * Math.min(delta, 0.1));
          const vx = (dx / dist) * stepDist;
          const vz = (dz / dist) * stepDist;
          travelerGroup.position.x += vx;
          travelerGroup.position.z += vz;
          travelerGroup.rotation.y = Math.atan2(dx, dz);
          if (walkState.followCamera) {
            const camShiftX = THREE.MathUtils.damp(controls.target.x, travelerGroup.position.x, 3.2, delta) - controls.target.x;
            const camShiftZ = THREE.MathUtils.damp(controls.target.z, travelerGroup.position.z, 3.2, delta) - controls.target.z;
            controls.target.x += camShiftX;
            controls.target.z += camShiftZ;
            camera.position.x += camShiftX;
            camera.position.z += camShiftZ;
          }
        }
      }

      if (walkState.ringAge > 0) {
        walkState.ringAge = Math.max(0, walkState.ringAge - delta * 1.15);
        destRingMat.opacity = walkState.ringAge * 0.85;
        const ringScale = 1 + (1 - walkState.ringAge) * 0.85;
        destRing.scale.setScalar(ringScale);
        if (walkState.ringAge <= 0) destRing.visible = false;
      }

      const rFromTree = Math.hypot(travelerGroup.position.x, travelerGroup.position.z);
      if (rFromTree < 3.75) {
        const safeR = 3.75;
        if (rFromTree > 0.001) {
          travelerGroup.position.x = (travelerGroup.position.x / rFromTree) * safeR;
          travelerGroup.position.z = (travelerGroup.position.z / rFromTree) * safeR;
        } else {
          travelerGroup.position.z = safeR;
        }
      }

      const groundY = groundHeightAt(travelerGroup.position.x, travelerGroup.position.z);
      travelerGroup.position.y = groundY + (isMovingAvatar ? Math.abs(Math.sin(elapsed * 10)) * 0.09 : 0);
      travelerGroup.rotation.z = isMovingAvatar ? Math.sin(elapsed * 10) * 0.08 : 0;

      controls.target.x = THREE.MathUtils.clamp(controls.target.x, -44, 44);
      controls.target.z = THREE.MathUtils.clamp(controls.target.z, -44, 44);
      controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0.4, 9.5);
      if (camera.position.y < 0.85) camera.position.y = 0.85;

      // Walking proximity check (both traveler avatar and camera target) for receiving English Christmas wishes
      let closestHouse: InteractiveHouseTarget | null = null;
      let closestDist = 5.4;
      const activeTheme = sceneThemeRef.current;
      for (let i = 0; i < builtScene.interactiveHouses.length; i++) {
        const h = builtScene.interactiveHouses[i];
        if (h.info.sceneTheme !== activeTheme) continue;
        const dAvatar = Math.hypot(travelerGroup.position.x - h.info.porchX, travelerGroup.position.z - h.info.porchZ);
        const dTarget = Math.hypot(controls.target.x - h.info.porchX, controls.target.z - h.info.porchZ);
        const dCam = Math.hypot(camera.position.x - h.info.porchX, camera.position.z - h.info.porchZ);
        const d = Math.min(dAvatar, dTarget, dCam * 0.88);
        if (d < closestDist) {
          closestDist = d;
          closestHouse = h;
        }
      }
      const nextNearbyId = closestHouse ? closestHouse.info.id : null;
      if (nextNearbyId !== lastNearbyHouseId) {
        lastNearbyHouseId = nextNearbyId;
        onNearbyHouseRef.current(closestHouse ? closestHouse.info : null);
      }

      const isCarnival = sceneThemeRef.current === 'fireworks';
      hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, isCarnival ? 1.12 : 1.12, 4, delta);
      renderer.toneMappingExposure = THREE.MathUtils.damp(
        renderer.toneMappingExposure,
        isCarnival ? 1.12 : 1.18,
        4,
        delta,
      );

      controls.autoRotateSpeed = autoRotateSpeedRef.current;
      controls.autoRotate =
        !prefersReducedMotion &&
        autoRotateRef.current &&
        !transitionRef.current.active &&
        !modalOpenRef.current &&
        keysPressed.size === 0;
      controls.update();

      builtScene.updateLights(delta, elapsed, lightModeRef.current, !prefersReducedMotion);

      for (let i = 0; i < ornamentMeshes.length; i++) {
        const grp = ornamentMeshes[i];
        const isHovered = hoveredWishIndex === grp.userData.wishIndex;
        const targetScale = isHovered ? ORNAMENT_HOVER_SCALE : ORNAMENT_BASE_SCALE;
        const s = THREE.MathUtils.damp(grp.scale.x, targetScale, 12, delta);
        grp.scale.setScalar(s);

        const halo = grp.userData.haloSprite as THREE.Sprite | undefined;
        if (halo) {
          const baseHalo = isHovered ? 1.15 : 0.84;
          const pulse = !prefersReducedMotion
            ? 0.14 * Math.sin(elapsed * 2.8 + ((grp.userData.phase as number) || 0))
            : 0;
          halo.scale.set(baseHalo + pulse, baseHalo + pulse, 1);
        }

        if (!prefersReducedMotion) {
          const phase = (grp.userData.phase as number) || 0;
          grp.rotation.z = Math.sin(elapsed * 1.4 + phase) * 0.055;
        }
      }

      snowSystem.update(delta, elapsed, snowRef.current && !prefersReducedMotion);

      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);

      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);

      domEl.removeEventListener('pointerdown', onPointerDown);
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('pointerleave', onPointerLeave);
      domEl.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('webglcontextlost', onContextLost);
      domEl.removeEventListener('webglcontextrestored', onContextRestored);

      marker.children.forEach((child) => {
        if ((child as THREE.Mesh).geometry) (child as THREE.Mesh).geometry.dispose();
        const m = (child as THREE.Mesh).material;
        if (Array.isArray(m)) m.forEach((x) => x.dispose());
        else if (m) m.dispose();
      });

      travelerDisposables.forEach((d) => d.dispose());
      starFieldGeo.dispose();
      starFieldMat.dispose();
      snowSystem.dispose();
      ornamentAssets.dispose();
      builtScene.dispose();
      textures.dispose();
      envTarget.dispose();
      renderer.dispose();

      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, []);

  const activeMeta = ORNAMENT_CATALOG[selectedKind] || ORNAMENT_CATALOG[0];

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#1a2b4c]">
      <div
        ref={mountRef}
        className="absolute inset-0 w-full h-full"
        style={{ cursor: cursorStyle }}
        aria-label={`Cây thông Giáng sinh 3D — đang chọn ${activeMeta.label}`}
      />

      {hoverTip && !isModalOpen && (
        <div
          className="pointer-events-none fixed z-30 -translate-x-1/2 -translate-y-full px-3 py-1 rounded-lg bg-[#fffaf0] border border-[#e6d5b8] text-xs font-semibold text-[#17332b] shadow-lg whitespace-nowrap"
          style={{ left: hoverTip.x, top: hoverTip.y - 14 }}
        >
          {hoverTip.label}
        </div>
      )}

      {webglError && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-[#1a2b4c]">
          <p className="font-display text-2xl text-[#f4c430] mb-2">Cây thông Giáng sinh 3D</p>
          <p className="text-sm text-[#e2e8f0] max-w-md">{webglError}</p>
        </div>
      )}
    </div>
  );
}
