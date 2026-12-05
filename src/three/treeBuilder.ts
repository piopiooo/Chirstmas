import * as THREE from 'three';
import type { LightMode, SceneThemeId } from '../types/tree';
import { createChristmasCharacters } from './characters';
import { TREE_SCALE } from './ornaments';
import { groundHeightAt } from './terrain';
import type { ProceduralTexturePack } from './textures';
import type { InteractiveHouseTarget } from './villageHouses';

export interface FairyLightNode {
  mesh: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>;
  phase: number;
  index: number;
}

export interface BuiltChristmasScene {
  treeGroup: THREE.Group;
  groundMesh: THREE.Mesh;
  ornamentGroup: THREE.Group;
  branchTargets: THREE.Mesh[];
  interactiveHouses: InteractiveHouseTarget[];
  setVisitedHouses: (visitedIds: Set<string>) => void;
  starTopper: THREE.Group;
  starHalo: THREE.Sprite;
  fairyLights: FairyLightNode[];
  lanternLight: THREE.PointLight;
  setSceneTheme: (theme: SceneThemeId) => void;
  updateLights: (deltaSec: number, elapsedSec: number, mode: LightMode, animateMotion: boolean) => void;
  dispose: () => void;
}

function createScallopedCone(
  radius: number,
  height: number,
  radialSegments: number,
  heightSegments: number,
  lobes: number,
  seedOffset: number,
): THREE.ConeGeometry {
  const geo = new THREE.ConeGeometry(radius, height, radialSegments, heightSegments, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 0.01) continue;
    const angle = Math.atan2(z, x);
    const heightNorm = (y + height / 2) / height;
    const scallop =
      1 +
      0.115 * Math.cos(angle * lobes + seedOffset) * (1 - heightNorm * 0.65) +
      0.045 * Math.sin(angle * (lobes * 2 + 1) + y * 3.1);
    const droop = -0.07 * (1 - heightNorm) * Math.max(0, Math.cos(angle * lobes + seedOffset));
    pos.setXYZ(i, x * scallop, y + droop, z * scallop);
  }
  geo.computeVertexNormals();
  return geo;
}

const FESTIVE_PALETTE = [
  new THREE.Color(0xff5252),
  new THREE.Color(0xffd740),
  new THREE.Color(0x40c4ff),
  new THREE.Color(0x69f0ae),
  new THREE.Color(0xff80ab),
];
const WARM_PALETTE = [
  new THREE.Color(0xffe082),
  new THREE.Color(0xffca28),
  new THREE.Color(0xfff3c4),
];

export function buildChristmasScene(
  scene: THREE.Scene,
  textures: ProceduralTexturePack,
): BuiltChristmasScene {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // --- Magical Christmas Twilight Sky Dome + Glowing Moon ---
  const skyGeo = track(new THREE.SphereGeometry(88, 32, 24));
  const skyMat = track(
    new THREE.MeshBasicMaterial({
      map: textures.skyMap,
      side: THREE.BackSide,
      fog: false,
    }),
  );
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyDome);

  const moonGroup = new THREE.Group();
  moonGroup.position.set(-14, 16.5, -34);
  const moonMesh = new THREE.Mesh(
    track(new THREE.SphereGeometry(1.75, 24, 24)),
    track(new THREE.MeshBasicMaterial({ color: 0xfff5d6, fog: false })),
  );
  const moonHalo = new THREE.Sprite(
    track(
      new THREE.SpriteMaterial({
        map: textures.glowSpriteMap,
        color: 0xffebb3,
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      }),
    ),
  );
  moonHalo.scale.set(7.5, 7.5, 1);
  moonGroup.add(moonMesh, moonHalo);
  scene.add(moonGroup);

  // --- Rich Snow Meadow, Rolling Snowdrifts & Frosted Mountain/Pine Scenery ---
  const meadowGeo = track(new THREE.CircleGeometry(76, 96));
  const meadowPos = meadowGeo.attributes.position;
  for (let i = 0; i < meadowPos.count; i++) {
    const px = meadowPos.getX(i);
    const py = meadowPos.getY(i);
    meadowPos.setZ(i, groundHeightAt(px, -py));
  }
  meadowGeo.computeVertexNormals();

  const snowGroundMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff9f2,
      roughness: 0.86,
      metalness: 0.03,
    }),
  );
  const meadow = new THREE.Mesh(meadowGeo, snowGroundMat);
  meadow.rotation.x = -Math.PI / 2;
  meadow.receiveShadow = true;
  scene.add(meadow);

  // Soft bluish-slate contact shadow under tree
  const contactGeo = track(new THREE.PlaneGeometry(7.2, 7.2));
  const contactMat = track(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadowMap,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    }),
  );
  const contactShadow = new THREE.Mesh(contactGeo, contactMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.015;
  scene.add(contactShadow);

  // Fluffy perimeter snowdrifts outside village center (InstancedMesh)
  const driftGeo = track(new THREE.SphereGeometry(1.15, 16, 10));
  const driftMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0.02 }));
  const driftCount = 26;
  const drifts = new THREE.InstancedMesh(driftGeo, driftMat, driftCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < driftCount; i++) {
    const a = (i / driftCount) * Math.PI * 2 + 0.14;
    const r = 21.5 + (i % 4) * 3.4;
    const sx = 1.2 + (i % 3) * 0.48;
    const sy = 0.24 + (i % 2) * 0.12;
    const sz = 0.9 + (i % 4) * 0.24;
    const dx = Math.cos(a) * r;
    const dz = Math.sin(a) * r;
    dummy.position.set(dx, groundHeightAt(dx, dz) - 0.04, dz);
    dummy.rotation.y = a;
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    drifts.setMatrixAt(i, dummy.matrix);
  }
  drifts.instanceMatrix.needsUpdate = true;
  drifts.computeBoundingSphere();
  scene.add(drifts);

  // Frosted pine grove perimeter framing the sprawling village valley
  const sideForestGroup = new THREE.Group();
  const rearHorizonGroup = new THREE.Group();
  scene.add(sideForestGroup, rearHorizonGroup);

  const bgPineGeo = track(new THREE.ConeGeometry(1.05, 3.8, 8));
  const bgPineMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1f6b48,
      roughness: 0.9,
      flatShading: true,
    }),
  );
  const bgSnowCapGeo = track(new THREE.ConeGeometry(0.66, 1.6, 8));
  const bgSnowCapMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.88,
      flatShading: true,
    }),
  );

  const sideCoords: Array<{ x: number; z: number; s: number; rot: number; h: number }> = [];
  const rearCoords: Array<{ x: number; z: number; s: number; rot: number; h: number }> = [];
  const totalPines = 76;
  for (let i = 0; i < totalPines; i++) {
    const angle = (i / totalPines) * Math.PI * 2 + (i % 3) * 0.05;
    const radius = 23.8 + (i % 5) * 3.1;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const s = 0.9 + ((i * 37) % 100) / 95;
    const h = 0.95 + (i % 3) * 0.16;
    if (z < -7.5 && Math.abs(x) < 18.0) {
      rearCoords.push({ x, z, s, rot: angle * 1.7, h });
    } else {
      sideCoords.push({ x, z, s, rot: angle * 1.7, h });
    }
  }

  function populatePineInstances(
    coords: Array<{ x: number; z: number; s: number; rot: number; h: number }>,
    targetGroup: THREE.Group,
  ) {
    if (coords.length === 0) return;
    const pines = new THREE.InstancedMesh(bgPineGeo, bgPineMat, coords.length);
    const caps = new THREE.InstancedMesh(bgSnowCapGeo, bgSnowCapMat, coords.length);
    const tint = new THREE.Color();
    coords.forEach((c, i) => {
      const gy = groundHeightAt(c.x, c.z);
      dummy.position.set(c.x, gy + 1.8 * c.s * c.h, c.z);
      dummy.rotation.set(0, c.rot, 0);
      dummy.scale.set(c.s, c.s * c.h, c.s);
      dummy.updateMatrix();
      pines.setMatrixAt(i, dummy.matrix);
      tint.setHSL(0.42, 0.45, 0.24 + (i % 4) * 0.045);
      pines.setColorAt(i, tint);

      dummy.position.set(c.x, gy + 2.88 * c.s * c.h, c.z);
      dummy.rotation.set(0, c.rot, 0);
      dummy.scale.set(c.s * 0.96, c.s * c.h * 0.92, c.s * 0.96);
      dummy.updateMatrix();
      caps.setMatrixAt(i, dummy.matrix);
    });
    pines.instanceMatrix.needsUpdate = true;
    if (pines.instanceColor) pines.instanceColor.needsUpdate = true;
    pines.computeBoundingSphere();
    caps.instanceMatrix.needsUpdate = true;
    caps.computeBoundingSphere();
    targetGroup.add(pines, caps);
  }

  populatePineInstances(sideCoords, sideForestGroup);
  populatePineInstances(rearCoords, rearHorizonGroup);

  // Distant snowy mountain ridge peaks encircling the wide winter valley
  const mtnGeo = track(new THREE.ConeGeometry(7.5, 11.5, 6));
  const mtnMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xbdd1e8,
      roughness: 0.92,
      flatShading: true,
    }),
  );
  const mtnPeakGeo = track(new THREE.ConeGeometry(3.2, 4.9, 6));
  const mtnCount = 16;
  const mtnMesh = new THREE.InstancedMesh(mtnGeo, mtnMat, mtnCount);
  const mtnPeakMesh = new THREE.InstancedMesh(mtnPeakGeo, bgSnowCapMat, mtnCount);
  for (let i = 0; i < mtnCount; i++) {
    const a = (i / mtnCount) * Math.PI * 2;
    const r = 40.0 + (i % 2) * 4.0;
    const s = 0.95 + (i % 3) * 0.26;
    const mx = Math.cos(a) * r;
    const mz = Math.sin(a) * r;
    const gy = groundHeightAt(mx, mz);
    dummy.position.set(mx, gy + 4.8 * s, mz);
    dummy.rotation.set(0, a * 0.8, 0);
    dummy.scale.set(s * 1.15, s, s * 1.15);
    dummy.updateMatrix();
    mtnMesh.setMatrixAt(i, dummy.matrix);

    dummy.position.set(mx, gy + 8.3 * s, mz);
    dummy.scale.set(s * 1.15, s, s * 1.15);
    dummy.updateMatrix();
    mtnPeakMesh.setMatrixAt(i, dummy.matrix);
  }
  mtnMesh.instanceMatrix.needsUpdate = true;
  mtnMesh.computeBoundingSphere();
  mtnPeakMesh.instanceMatrix.needsUpdate = true;
  mtnPeakMesh.computeBoundingSphere();
  rearHorizonGroup.add(mtnMesh, mtnPeakMesh);

  // Cute Candy-Cane Pathway Posts + Glowing Vintage Street Lamps
  const postRedMat = track(new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.3 }));
  const postWhiteMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 }));
  const postRingGeo = track(new THREE.CylinderGeometry(0.068, 0.068, 0.12, 12));
  const postTopGeo = track(new THREE.SphereGeometry(0.085, 14, 12));
  [
    [-3.9, 3.8],
    [3.9, 3.8],
    [-4.8, 1.6],
    [4.8, 1.6],
  ].forEach(([px, pz]) => {
    const postGroup = new THREE.Group();
    postGroup.position.set(px, 0, pz);
    for (let s = 0; s < 5; s++) {
      const seg = new THREE.Mesh(postRingGeo, s % 2 === 0 ? postRedMat : postWhiteMat);
      seg.position.y = 0.06 + s * 0.12;
      seg.castShadow = true;
      postGroup.add(seg);
    }
    const topper = new THREE.Mesh(
      postTopGeo,
      track(
        new THREE.MeshStandardMaterial({
          color: 0xffe082,
          emissive: 0xffb300,
          emissiveIntensity: 0.9,
          roughness: 0.2,
        }),
      ),
    );
    topper.position.y = 0.68;
    postGroup.add(topper);
    scene.add(postGroup);
  });

  // Glowing Lamp Posts framing the plaza perimeter
  const ironMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.4 }));
  const lampGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff3c4,
      emissive: 0xffba42,
      emissiveIntensity: 2.3,
      roughness: 0.2,
    }),
  );
  [
    [-5.5, 3.7],
    [5.5, 3.7],
  ].forEach(([lx, lz]) => {
    const lampPost = new THREE.Group();
    lampPost.position.set(lx, 0, lz);
    const base = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.2, 0.35, 10)), ironMat);
    base.position.y = 0.175;
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.06, 2.25, 10)), ironMat);
    pole.position.y = 1.3;
    pole.castShadow = true;
    const housing = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.15, 0.36, 8)), lampGlowMat);
    housing.position.y = 2.52;
    const cap = new THREE.Mesh(track(new THREE.ConeGeometry(0.28, 0.2, 8)), ironMat);
    cap.position.y = 2.78;
    const capSnow = new THREE.Mesh(track(new THREE.ConeGeometry(0.24, 0.12, 8)), bgSnowCapMat);
    capSnow.position.y = 2.84;
    const wreath = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.13, 0.035, 8, 16)),
      track(new THREE.MeshStandardMaterial({ color: 0x187942, roughness: 0.8 })),
    );
    wreath.position.set(0, 1.9, 0.06);
    lampPost.add(base, pole, housing, cap, capSnow, wreath);
    scene.add(lampPost);
  });

  // --- Main Tree Group (Grand Hero Centerpiece ~7.5m tall) ---
  const treeGroup = new THREE.Group();
  treeGroup.scale.setScalar(TREE_SCALE);
  scene.add(treeGroup);

  // Embroidered crimson velvet tree skirt
  const skirtGeo = track(new THREE.CylinderGeometry(2.55, 2.7, 0.045, 48));
  const skirtMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.skirtMap,
      roughness: 0.82,
      metalness: 0.08,
    }),
  );
  const skirt = new THREE.Mesh(skirtGeo, skirtMat);
  skirt.position.y = 0.038;
  skirt.receiveShadow = true;
  treeGroup.add(skirt);

  // Golden & dark wood stand
  const standGeo = track(new THREE.CylinderGeometry(0.46, 0.58, 0.18, 24));
  const standMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x7c4a26,
      roughness: 0.55,
      metalness: 0.25,
    }),
  );
  const stand = new THREE.Mesh(standGeo, standMat);
  stand.position.y = 0.13;
  stand.castShadow = true;
  treeGroup.add(stand);

  // Warm bark trunk
  const trunkGeo = track(new THREE.CylinderGeometry(0.24, 0.38, 1.35, 18));
  const trunkMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.barkMap,
      roughness: 0.9,
      metalness: 0.02,
    }),
  );
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.position.y = 0.72;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  treeGroup.add(trunk);

  // 7 Lush Realistic Norway Spruce Tiers + Outward Organic Pine Bough Sprays ("cây thông thật")
  const foliageMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.pineMap,
      color: 0xdcf5e3,
      roughness: 0.9,
      metalness: 0.02,
      flatShading: false,
    }),
  );
  const boughMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.pineMap,
      color: 0xffffff,
      roughness: 0.88,
      metalness: 0.02,
      flatShading: true,
    }),
  );
  const snowCapMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf8fbff,
      roughness: 0.92,
      metalness: 0.02,
      flatShading: true,
    }),
  );

  const tierSpecs = [
    { baseY: 0.72, height: 1.38, radius: 2.15, lobes: 13 },
    { baseY: 1.32, height: 1.28, radius: 1.9, lobes: 12 },
    { baseY: 1.92, height: 1.18, radius: 1.62, lobes: 11 },
    { baseY: 2.52, height: 1.08, radius: 1.34, lobes: 10 },
    { baseY: 3.1, height: 0.98, radius: 1.05, lobes: 9 },
    { baseY: 3.68, height: 0.88, radius: 0.76, lobes: 8 },
    { baseY: 4.24, height: 0.86, radius: 0.48, lobes: 7 },
  ];

  const branchTargets: THREE.Mesh[] = [];
  tierSpecs.forEach((t, idx) => {
    const coneGeo = track(createScallopedCone(t.radius, t.height, 36, 4, t.lobes, idx * 0.75));
    const cone = new THREE.Mesh(coneGeo, foliageMat);
    cone.position.y = t.baseY + t.height * 0.5;
    cone.castShadow = true;
    cone.receiveShadow = true;
    treeGroup.add(cone);
    branchTargets.push(cone);
  });

  // Realistic outward-radiating spruce bough sprays + delicate frosted tip sprays
  const boughGeo = track(new THREE.ConeGeometry(0.24, 0.88, 6, 2));
  boughGeo.translate(0, 0.44, 0);
  boughGeo.rotateX(Math.PI / 2);
  const boughFrostGeo = track(new THREE.ConeGeometry(0.14, 0.46, 5));
  boughFrostGeo.translate(0, 0.45, 0);
  boughFrostGeo.rotateX(Math.PI / 2);

  const boughTransforms: Array<{
    x: number;
    y: number;
    z: number;
    yaw: number;
    pitch: number;
    roll: number;
    sx: number;
    sy: number;
    sz: number;
    tint: number;
    frosted: boolean;
  }> = [];

  for (let ring = 0; ring < 14; ring++) {
    const tNorm = ring / 13;
    const y = 0.92 + tNorm * 3.85;
    const baseRad = Math.max(0.18, 2.02 * (1 - (y - 0.72) / 4.45));
    const countInRing = Math.max(6, Math.round(18 * (1 - tNorm * 0.65)));
    for (let k = 0; k < countInRing; k++) {
      const a = (k / countInRing) * Math.PI * 2 + ring * 0.47 + ((k % 3) - 1) * 0.08;
      const rIn = baseRad * 0.68;
      boughTransforms.push({
        x: Math.cos(a) * rIn,
        y: y + ((k % 2 === 0 ? 1 : -1) * 0.05),
        z: Math.sin(a) * rIn,
        yaw: -a + Math.PI / 2,
        pitch: 0.24 + (k % 3) * 0.07 - tNorm * 0.08,
        roll: ((k % 5) - 2) * 0.08,
        sx: 0.78 + (1 - tNorm) * 0.45 + (k % 3) * 0.08,
        sy: 0.56 + (k % 2) * 0.14,
        sz: 0.72 + (1 - tNorm) * 0.52,
        tint: ((ring * 7 + k * 13) % 10) / 10,
        frosted: (ring + k) % 3 === 0,
      });
    }
  }

  const boughsInst = new THREE.InstancedMesh(boughGeo, boughMat, boughTransforms.length);
  boughsInst.castShadow = true;
  boughsInst.receiveShadow = true;
  const frostList = boughTransforms.filter((b) => b.frosted);
  const frostInst = new THREE.InstancedMesh(boughFrostGeo, snowCapMat, frostList.length);
  const bColor = new THREE.Color();
  const bDummy = new THREE.Object3D();

  let fIdx = 0;
  boughTransforms.forEach((b, i) => {
    bDummy.position.set(b.x, b.y, b.z);
    bDummy.rotation.set(b.pitch, b.yaw, b.roll, 'YXZ');
    bDummy.scale.set(b.sx, b.sy, b.sz);
    bDummy.updateMatrix();
    boughsInst.setMatrixAt(i, bDummy.matrix);
    bColor.setHSL(0.39 + b.tint * 0.035, 0.48, 0.28 + b.tint * 0.14);
    boughsInst.setColorAt(i, bColor);

    if (b.frosted && fIdx < frostList.length) {
      bDummy.position.set(b.x, b.y + 0.045, b.z);
      bDummy.scale.set(b.sx * 0.85, b.sy * 0.55, b.sz * 0.88);
      bDummy.updateMatrix();
      frostInst.setMatrixAt(fIdx++, bDummy.matrix);
    }
  });
  boughsInst.instanceMatrix.needsUpdate = true;
  if (boughsInst.instanceColor) boughsInst.instanceColor.needsUpdate = true;
  boughsInst.computeBoundingSphere();
  frostInst.instanceMatrix.needsUpdate = true;
  frostInst.computeBoundingSphere();
  treeGroup.add(boughsInst, frostInst);
  branchTargets.push(boughsInst);

  // --- Sculpted Beveled Star Topper ---
  const starTopper = new THREE.Group();
  starTopper.position.y = 5.38;

  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.45 : 0.19;
    const angle = Math.PI / 2 + (i * Math.PI) / 5;
    const sx = Math.cos(angle) * r;
    const sy = Math.sin(angle) * r;
    if (i === 0) starShape.moveTo(sx, sy);
    else starShape.lineTo(sx, sy);
  }
  starShape.closePath();

  const topperGeo = track(
    new THREE.ExtrudeGeometry(starShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.028,
      bevelSegments: 3,
    }),
  );
  topperGeo.center();
  const topperMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffe478,
      emissive: 0xffb300,
      emissiveIntensity: 0.95,
      metalness: 0.82,
      roughness: 0.16,
    }),
  );
  const topperMesh = new THREE.Mesh(topperGeo, topperMat);
  starTopper.add(topperMesh);

  const starCollarGeo = track(new THREE.CylinderGeometry(0.05, 0.08, 0.24, 12));
  const starCollar = new THREE.Mesh(starCollarGeo, topperMat);
  starCollar.position.y = -0.34;
  starTopper.add(starCollar);

  const topperLight = new THREE.PointLight(0xffd56b, 1.8, 7.5, 1.4);
  starTopper.add(topperLight);

  const haloMat = track(
    new THREE.SpriteMaterial({
      map: textures.glowSpriteMap,
      color: 0xffe48f,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const starHalo = new THREE.Sprite(haloMat);
  starHalo.scale.set(1.85, 1.85, 1);
  starTopper.add(starHalo);
  treeGroup.add(starTopper);

  // --- Dual Spiraling Garlands (Gold + Pearl) ---
  const goldGarlandMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf7cf47,
      metalness: 0.8,
      roughness: 0.22,
    }),
  );
  const pearlGarlandMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff5f7,
      metalness: 0.25,
      roughness: 0.25,
    }),
  );

  [
    { mat: goldGarlandMat, offset: 0, radiusOffset: 0.085 },
    { mat: pearlGarlandMat, offset: Math.PI, radiusOffset: 0.055 },
  ].forEach((g) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 140; i++) {
      const t = i / 140;
      const y = 0.96 + t * 3.92 + 0.075 * Math.sin(t * Math.PI * 22);
      const r = Math.max(0.24, 2.08 * (1 - (y - 0.7) / 4.55)) + g.radiusOffset;
      const a = g.offset + t * Math.PI * 2 * 5.2;
      pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tubeGeo = track(new THREE.TubeGeometry(curve, 260, 0.036, 7, false));
    const garlandMesh = new THREE.Mesh(tubeGeo, g.mat);
    treeGroup.add(garlandMesh);
  });

  // --- 150 Dense Fairy Micro-Lights Nestled Across Real Boughs ---
  const bulbGeo = track(new THREE.SphereGeometry(0.044, 8, 8));
  const fairyLights: FairyLightNode[] = [];
  for (let i = 0; i < 150; i++) {
    const t = i / 150;
    const y = 0.86 + t * 4.22;
    const r = Math.max(0.18, 2.12 * (1 - (y - 0.72) / 4.48)) + ((i % 3) * 0.045 + 0.04);
    const angle = t * 52.0;
    const bulbMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffe9a8,
        emissive: 0xffc947,
        emissiveIntensity: 1.95,
        roughness: 0.18,
        metalness: 0.1,
      }),
    );
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
    treeGroup.add(bulb);
    fairyLights.push({ mesh: bulb, phase: i * 0.52, index: i });
  }

  // --- 7 Festive Wrapped Gift Boxes Under the Tree ---
  const satinRibbonMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      metalness: 0.45,
      roughness: 0.24,
    }),
  );
  const whiteRibbonMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.15,
      roughness: 0.3,
    }),
  );

  const gifts = [
    { x: 1.65, z: 1.18, s: 0.52, color: 0xe63946, rot: 0.35, goldRib: true },
    { x: -1.55, z: 1.32, s: 0.44, color: 0x3b82f6, rot: -0.5, goldRib: false },
    { x: 1.15, z: -1.52, s: 0.4, color: 0xf59e0b, rot: 0.85, goldRib: false },
    { x: -1.12, z: -1.42, s: 0.58, color: 0x10b981, rot: -0.22, goldRib: true },
    { x: 0.34, z: 1.92, s: 0.44, color: 0xf43f5e, rot: 0.18, goldRib: true },
    { x: -2.02, z: 0.12, s: 0.36, color: 0x14b8a6, rot: 0.65, goldRib: false },
    { x: 2.04, z: -0.24, s: 0.38, color: 0xfb7185, rot: -0.75, goldRib: true },
  ];

  const bowRingGeo = track(new THREE.TorusGeometry(0.055, 0.015, 8, 16));
  gifts.forEach((g) => {
    const giftGroup = new THREE.Group();
    giftGroup.position.set(g.x, 0.06 + g.s / 2, g.z);
    giftGroup.rotation.y = g.rot;

    const boxGeo = track(new THREE.BoxGeometry(g.s, g.s, g.s));
    const boxMat = track(
      new THREE.MeshStandardMaterial({
        color: g.color,
        roughness: 0.62,
        metalness: 0.06,
      }),
    );
    const box = new THREE.Mesh(boxGeo, boxMat);
    box.castShadow = true;
    box.receiveShadow = true;
    giftGroup.add(box);

    const ribMat = g.goldRib ? satinRibbonMat : whiteRibbonMat;
    const ribAGeo = track(new THREE.BoxGeometry(g.s + 0.02, g.s + 0.02, g.s * 0.18));
    const ribBGeo = track(new THREE.BoxGeometry(g.s * 0.18, g.s + 0.02, g.s + 0.02));
    giftGroup.add(new THREE.Mesh(ribAGeo, ribMat), new THREE.Mesh(ribBGeo, ribMat));

    const bow1 = new THREE.Mesh(bowRingGeo, ribMat);
    bow1.position.set(-0.045, g.s / 2 + 0.025, 0);
    bow1.rotation.z = 0.45;
    const bow2 = new THREE.Mesh(bowRingGeo, ribMat);
    bow2.position.set(0.045, g.s / 2 + 0.025, 0);
    bow2.rotation.z = -0.45;
    giftGroup.add(bow1, bow2);

    treeGroup.add(giftGroup);
  });

  // --- BIG HERO SNOWMAN STANDING BESIDE THE TREE ---
  const snowmanGroup = new THREE.Group();
  snowmanGroup.position.set(3.95, 0.02, 2.25);
  snowmanGroup.rotation.y = -0.52;

  const smSnowMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }));
  const smDarkMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 }));
  const smScarfMat = track(new THREE.MeshStandardMaterial({ color: 0xd92638, roughness: 0.78 }));
  const smGoldMat = track(new THREE.MeshStandardMaterial({ color: 0xf6c945, roughness: 0.45 }));
  const smCarrotMat = track(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 }));
  const smCheekMat = track(new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.75 }));
  const smHollyMat = track(new THREE.MeshStandardMaterial({ color: 0x187942, roughness: 0.72 }));

  // Snow mound base + contact shadow under the giant snowman
  const smMound = new THREE.Mesh(track(new THREE.SphereGeometry(0.75, 22, 12)), smSnowMat);
  smMound.scale.set(1, 0.18, 1);
  smMound.position.y = 0.03;
  smMound.receiveShadow = true;

  const smBase = new THREE.Mesh(track(new THREE.SphereGeometry(0.56, 26, 20)), smSnowMat);
  smBase.position.y = 0.48;
  smBase.scale.set(1.04, 0.94, 1.04);
  smBase.castShadow = true;
  smBase.receiveShadow = true;

  const smMid = new THREE.Mesh(track(new THREE.SphereGeometry(0.42, 24, 18)), smSnowMat);
  smMid.position.y = 1.2;
  smMid.scale.set(1.02, 0.95, 1.02);
  smMid.castShadow = true;
  smMid.receiveShadow = true;

  const smHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.31, 24, 18)), smSnowMat);
  smHead.position.y = 1.78;
  smHead.castShadow = true;

  // Coal buttons on torso
  const btnGeo = track(new THREE.SphereGeometry(0.042, 10, 10));
  [1.04, 1.22, 1.38].forEach((by, i) => {
    const btn = new THREE.Mesh(btnGeo, smDarkMat);
    btn.position.set(0, by, i === 0 ? 0.39 : i === 1 ? 0.415 : 0.37);
    snowmanGroup.add(btn);
  });

  // Striped cozy scarf + dangling scarf tails
  const smScarf = new THREE.Mesh(track(new THREE.TorusGeometry(0.28, 0.072, 12, 24)), smScarfMat);
  smScarf.position.y = 1.53;
  smScarf.rotation.x = Math.PI / 2;
  const smScarfStripe = new THREE.Mesh(track(new THREE.TorusGeometry(0.285, 0.042, 10, 24)), smGoldMat);
  smScarfStripe.position.set(0, 1.53, 0.01);
  smScarfStripe.rotation.x = Math.PI / 2;
  const scarfTailA = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.38, 0.045)), smScarfMat);
  scarfTailA.position.set(0.14, 1.32, 0.34);
  scarfTailA.rotation.set(-0.22, 0, -0.18);
  const scarfTailB = new THREE.Mesh(track(new THREE.BoxGeometry(0.095, 0.3, 0.04)), smGoldMat);
  scarfTailB.position.set(0.22, 1.35, 0.31);
  scarfTailB.rotation.set(-0.2, 0, -0.34);

  // Expressive face: eyes, rosy cheeks, carrot nose, coal smile
  const smNose = new THREE.Mesh(track(new THREE.ConeGeometry(0.056, 0.28, 12)), smCarrotMat);
  smNose.position.set(0, 1.77, 0.38);
  smNose.rotation.x = Math.PI / 2;

  const eyeGeo = track(new THREE.SphereGeometry(0.036, 10, 10));
  const eyeL = new THREE.Mesh(eyeGeo, smDarkMat);
  eyeL.position.set(-0.105, 1.85, 0.27);
  const eyeR = new THREE.Mesh(eyeGeo, smDarkMat);
  eyeR.position.set(0.105, 1.85, 0.27);

  const cheekGeo = track(new THREE.SphereGeometry(0.046, 10, 10));
  const cheekL = new THREE.Mesh(cheekGeo, smCheekMat);
  cheekL.scale.set(1.2, 0.85, 0.5);
  cheekL.position.set(-0.16, 1.74, 0.25);
  const cheekR = new THREE.Mesh(cheekGeo, smCheekMat);
  cheekR.scale.set(1.2, 0.85, 0.5);
  cheekR.position.set(0.16, 1.74, 0.25);

  const smilePebbleGeo = track(new THREE.SphereGeometry(0.02, 8, 8));
  for (let p = -2; p <= 2; p++) {
    const pebble = new THREE.Mesh(smilePebbleGeo, smDarkMat);
    const angle = p * 0.24;
    pebble.position.set(Math.sin(angle) * 0.14, 1.68 + Math.abs(p) * 0.015, 0.28 - Math.abs(p) * 0.014);
    snowmanGroup.add(pebble);
  }

  // Dapper Top Hat + Crimson Band + Festive Holly Berry Sprig
  const hatBrim = new THREE.Mesh(track(new THREE.CylinderGeometry(0.36, 0.36, 0.045, 22)), smDarkMat);
  hatBrim.position.y = 2.04;
  hatBrim.castShadow = true;
  const hatCrown = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.255, 0.38, 22)), smDarkMat);
  hatCrown.position.y = 2.24;
  hatCrown.castShadow = true;
  const hatRibbon = new THREE.Mesh(track(new THREE.CylinderGeometry(0.252, 0.252, 0.068, 22)), smScarfMat);
  hatRibbon.position.y = 2.1;
  const hollyLeaf = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.06, 0.025)), smHollyMat);
  hollyLeaf.position.set(0.22, 2.11, 0.14);
  hollyLeaf.rotation.set(0.2, 0.5, 0.3);
  const hollyBerry1 = new THREE.Mesh(track(new THREE.SphereGeometry(0.026, 8, 8)), smScarfMat);
  hollyBerry1.position.set(0.25, 2.1, 0.17);
  const hollyBerry2 = new THREE.Mesh(track(new THREE.SphereGeometry(0.024, 8, 8)), smScarfMat);
  hollyBerry2.position.set(0.21, 2.08, 0.19);

  // Branch arms with knitted red mittens (pivot groups for cheerful waving!)
  const smArmMat = track(new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.9 }));
  const smArmGeo = track(new THREE.CylinderGeometry(0.024, 0.032, 0.5, 8));
  const smMittenGeo = track(new THREE.SphereGeometry(0.082, 12, 10));

  const smLeftPivot = new THREE.Group();
  smLeftPivot.position.set(-0.36, 1.32, 0);
  const smArmL = new THREE.Mesh(smArmGeo, smArmMat);
  smArmL.position.set(-0.19, 0.08, 0.04);
  smArmL.rotation.z = 1.15;
  const smMittenL = new THREE.Mesh(smMittenGeo, smScarfMat);
  smMittenL.position.set(-0.42, 0.18, 0.05);
  smLeftPivot.add(smArmL, smMittenL);

  const smRightPivot = new THREE.Group();
  smRightPivot.position.set(0.36, 1.32, 0);
  const smArmR = new THREE.Mesh(smArmGeo, smArmMat);
  smArmR.position.set(0.19, 0.14, 0.05);
  smArmR.rotation.z = -0.95;
  const smMittenR = new THREE.Mesh(smMittenGeo, smScarfMat);
  smMittenR.position.set(0.4, 0.29, 0.06);
  smRightPivot.add(smArmR, smMittenR);

  snowmanGroup.add(
    smMound,
    smBase,
    smMid,
    smHead,
    smScarf,
    smScarfStripe,
    scarfTailA,
    scarfTailB,
    smNose,
    eyeL,
    eyeR,
    cheekL,
    cheekR,
    hatBrim,
    hatCrown,
    hatRibbon,
    hollyLeaf,
    hollyBerry1,
    hollyBerry2,
    smLeftPivot,
    smRightPivot,
  );
  scene.add(snowmanGroup);

  // Animated Christmas Characters, Flying Sleigh, Cozy Cottage & Expanded Festival Campus
  const charactersSystem = createChristmasCharacters(scene, textures);

  // --- Vintage Brass Lantern Beside the Presents ---
  const lanternGroup = new THREE.Group();
  lanternGroup.position.set(-0.68, 0.06, 2.02);
  const brassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xb08432,
      metalness: 0.85,
      roughness: 0.28,
    }),
  );
  const lanternBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.16, 0.06, 12)), brassMat);
  lanternBase.position.y = 0.03;
  const lanternGlass = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.11, 0.1, 0.26, 12)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0xffe08a,
        emissive: 0xffa73b,
        emissiveIntensity: 2.0,
        roughness: 0.2,
      }),
    ),
  );
  lanternGlass.position.y = 0.19;
  const lanternRoof = new THREE.Mesh(track(new THREE.ConeGeometry(0.17, 0.12, 12)), brassMat);
  lanternRoof.position.y = 0.37;
  lanternGroup.add(lanternBase, lanternGlass, lanternRoof);

  const lanternLight = new THREE.PointLight(0xffad4d, 1.8, 6.5, 1.4);
  lanternLight.position.set(-0.68, 0.36, 2.02);
  treeGroup.add(lanternGroup, lanternLight);

  // --- Ornament Container Group ---
  const ornamentGroup = new THREE.Group();
  treeGroup.add(ornamentGroup);

  const _tmpColor = new THREE.Color();

  function updateLights(deltaSec: number, elapsedSec: number, mode: LightMode, animateMotion: boolean): void {
    starTopper.rotation.y = elapsedSec * 0.45;
    const haloScale = 1.72 + Math.sin(elapsedSec * 2.2) * 0.16;
    starHalo.scale.set(haloScale, haloScale, 1);

    lanternLight.intensity = 1.85 + Math.sin(elapsedSec * 7.3) * 0.1 + Math.sin(elapsedSec * 13.1) * 0.06;

    if (animateMotion) {
      snowmanGroup.rotation.z = Math.sin(elapsedSec * 1.9) * 0.045;
      smRightPivot.rotation.z = Math.sin(elapsedSec * 4.4) * 0.28;
      smLeftPivot.rotation.z = Math.sin(elapsedSec * 2.2) * 0.1;
    }
    charactersSystem.update(deltaSec, elapsedSec, animateMotion);

    for (let i = 0; i < fairyLights.length; i++) {
      const node = fairyLights[i];
      const mat = node.mesh.material;
      if (mode === 'warm') {
        const base = WARM_PALETTE[node.index % WARM_PALETTE.length];
        const pulse = 0.6 + 0.4 * Math.sin(elapsedSec * 2.1 + node.phase);
        mat.color.copy(base);
        mat.emissive.copy(base);
        mat.emissiveIntensity = 0.85 + pulse * 1.4;
      } else if (mode === 'festive') {
        const base = FESTIVE_PALETTE[node.index % FESTIVE_PALETTE.length];
        const pulse = 0.5 + 0.5 * Math.sin(elapsedSec * 3.4 + node.phase);
        mat.color.copy(base);
        mat.emissive.copy(base);
        mat.emissiveIntensity = 0.75 + pulse * 1.6;
      } else if (mode === 'blink') {
        const fastChase = Math.sin(elapsedSec * 12.5 - node.index * 0.65);
        const flash = fastChase > 0.05 ? 1 : 0.14;
        const idxColor = (node.index + Math.floor(elapsedSec * 5)) % FESTIVE_PALETTE.length;
        _tmpColor.copy(FESTIVE_PALETTE[idxColor]);
        mat.color.copy(_tmpColor);
        mat.emissive.copy(_tmpColor);
        mat.emissiveIntensity = 0.4 + flash * 2.9;
      } else {
        const wave = Math.sin(elapsedSec * 4.5 - node.index * 0.34);
        const sparkle = wave > 0.2 ? 1 : 0.22;
        _tmpColor.setHSL((0.1 + node.index * 0.028 + elapsedSec * 0.05) % 1, 0.82, 0.64);
        mat.color.copy(_tmpColor);
        mat.emissive.copy(_tmpColor);
        mat.emissiveIntensity = 0.45 + sparkle * 2.0;
      }
    }
  }

  function setSceneTheme(theme: SceneThemeId): void {
    charactersSystem.setSceneTheme(theme);
    // Keep rear skyline clear for Carnival Fireworks
    rearHorizonGroup.visible = theme !== 'fireworks';
    sideForestGroup.visible = theme !== 'fireworks';

    if (theme === 'northpole') {
      skyMat.map = textures.northpoleSkyMap;
      scene.background = new THREE.Color(0x94212b);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.setHex(0xa12d38);
        scene.fog.density = 0.012;
      }
      moonGroup.visible = false;
    } else if (theme === 'fireworks') {
      skyMat.map = textures.fireworksSkyMap;
      scene.background = new THREE.Color(0x1b2042);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.setHex(0x57344a);
        scene.fog.density = 0.0046;
      }
      moonGroup.visible = false;
    } else {
      skyMat.map = textures.skyMap;
      scene.background = new THREE.Color(0x253459);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.setHex(0x6c5a78);
        scene.fog.density = 0.0045;
      }
      moonGroup.visible = true;
    }
    skyMat.needsUpdate = true;
  }

  return {
    treeGroup,
    groundMesh: meadow,
    ornamentGroup,
    branchTargets,
    interactiveHouses: charactersSystem.interactiveHouses,
    setVisitedHouses: charactersSystem.setVisitedHouses,
    starTopper,
    starHalo,
    fairyLights,
    lanternLight,
    setSceneTheme,
    updateLights,
    dispose: () => {
      charactersSystem.dispose();
      disposables.forEach((d) => d.dispose());
    },
  };
}
