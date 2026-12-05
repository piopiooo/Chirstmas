import * as THREE from 'three';
import type { SceneThemeId } from '../types/tree';
import type { ProceduralTexturePack } from './textures';
import {
  buildVastChristmasVillage,
  FIREWORKS_COTTAGE_WISHES,
  type InteractiveHouseTarget,
} from './villageHouses';

export interface AnimatedCharactersSystem {
  interactiveHouses: InteractiveHouseTarget[];
  setVisitedHouses: (visitedIds: Set<string>) => void;
  setSceneTheme: (theme: SceneThemeId) => void;
  update: (deltaSec: number, elapsedSec: number, animateMotion: boolean) => void;
  dispose: () => void;
}

interface SparkleParticle {
  mesh: THREE.Mesh;
  age: number;
  vx: number;
  vy: number;
  vz: number;
}

interface FireworkBurst {
  points: THREE.Points;
  posAttr: THREE.BufferAttribute;
  colAttr: THREE.BufferAttribute;
  dirs: Float32Array;
  speeds: Float32Array;
  origin: THREE.Vector3;
  baseColor: THREE.Color;
  secColor: THREE.Color;
  phaseOffset: number;
  period: number;
  particleCount: number;
}

export function createChristmasCharacters(
  scene: THREE.Scene,
  textures: ProceduralTexturePack,
): AnimatedCharactersSystem {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Shared materials
  const creamWallMat = track(new THREE.MeshStandardMaterial({ color: 0xf7ead9, roughness: 0.85 }));
  const timberMat = track(new THREE.MeshStandardMaterial({ color: 0x6b3e21, roughness: 0.86 }));
  const darkTimberMat = track(new THREE.MeshStandardMaterial({ color: 0x472814, roughness: 0.9 }));
  const roofTileMat = track(new THREE.MeshStandardMaterial({ color: 0x7a262c, roughness: 0.82 }));
  const stoneMat = track(new THREE.MeshStandardMaterial({ color: 0x857c75, roughness: 0.94 }));
  const snowMat = track(new THREE.MeshStandardMaterial({ color: 0xfffaf3, roughness: 0.88 }));
  const warmWindowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffeba8,
      emissive: 0xffa62b,
      emissiveIntensity: 2.3,
      roughness: 0.2,
    }),
  );
  const redSuitMat = track(new THREE.MeshStandardMaterial({ color: 0xd92638, roughness: 0.72 }));
  const furWhiteMat = track(new THREE.MeshStandardMaterial({ color: 0xfffdf9, roughness: 0.9 }));
  const goldMat = track(new THREE.MeshStandardMaterial({ color: 0xf6c945, metalness: 0.82, roughness: 0.22 }));
  const skinMat = track(new THREE.MeshStandardMaterial({ color: 0xf7c5a8, roughness: 0.65 }));
  const deerBrownMat = track(new THREE.MeshStandardMaterial({ color: 0x9b5e36, roughness: 0.82 }));
  const deerBellyMat = track(new THREE.MeshStandardMaterial({ color: 0xe6cbb1, roughness: 0.85 }));
  const antlerMat = track(new THREE.MeshStandardMaterial({ color: 0xd6bfa2, roughness: 0.75 }));
  const darkInkMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 }));
  const carrotMat = track(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 }));
  const emeraldMat = track(new THREE.MeshStandardMaterial({ color: 0x187942, roughness: 0.78 }));
  const llamaWoolMat = track(new THREE.MeshStandardMaterial({ color: 0xf6b25e, roughness: 0.88 }));
  const gsEyeGeo = track(new THREE.SphereGeometry(0.02, 8, 8));

  // Scene Theme Subgroups
  const villageGroup = new THREE.Group();
  const northpoleGroup = new THREE.Group();
  const fireworksGroup = new THREE.Group();
  northpoleGroup.visible = false;
  fireworksGroup.visible = false;
  scene.add(villageGroup, northpoleGroup, fireworksGroup);

  // =========================================================================
  // SHARED HERO: FLYING SANTA SLEIGH BEHIND TREE + STANDING WAVING SANTA
  // =========================================================================
  const sleighRig = new THREE.Group();
  const sleighGroup = new THREE.Group();
  const sleighHull = new THREE.Mesh(track(new THREE.BoxGeometry(0.74, 0.36, 1.08)), redSuitMat);
  sleighHull.position.y = 0.28;
  const sleighTrim = new THREE.Mesh(track(new THREE.BoxGeometry(0.78, 0.06, 1.12)), goldMat);
  sleighTrim.position.y = 0.47;
  const sleighBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.74, 0.36, 0.14)), redSuitMat);
  sleighBack.position.set(0, 0.56, -0.46);
  sleighBack.rotation.x = -0.22;

  const runnerGeo = track(new THREE.BoxGeometry(0.055, 0.055, 1.34));
  const runnerL = new THREE.Mesh(runnerGeo, goldMat);
  runnerL.position.set(-0.33, 0.05, 0.05);
  const runnerR = new THREE.Mesh(runnerGeo, goldMat);
  runnerR.position.set(0.33, 0.05, 0.05);

  const sack = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.28, 12, 10)),
    track(new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.85 })),
  );
  sack.scale.set(1, 1.2, 0.95);
  sack.position.set(-0.08, 0.52, -0.22);

  const santaTorso = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.17, 0.22, 6, 12)), redSuitMat);
  santaTorso.position.set(0.05, 0.56, 0.12);
  const santaHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.135, 14, 12)), skinMat);
  santaHead.position.set(0.05, 0.85, 0.12);
  const santaBeard = new THREE.Mesh(track(new THREE.ConeGeometry(0.125, 0.21, 10)), furWhiteMat);
  santaBeard.position.set(0.05, 0.76, 0.2);
  santaBeard.rotation.x = Math.PI;
  const santaHat = new THREE.Mesh(track(new THREE.ConeGeometry(0.135, 0.25, 12)), redSuitMat);
  santaHat.position.set(0.05, 1.0, 0.1);
  santaHat.rotation.x = -0.25;
  const santaPom = new THREE.Mesh(track(new THREE.SphereGeometry(0.048, 8, 8)), furWhiteMat);
  santaPom.position.set(0.05, 1.11, 0.03);

  const santaWaveArm = new THREE.Group();
  santaWaveArm.position.set(0.22, 0.68, 0.14);
  const armMesh = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.05, 0.19, 4, 8)), redSuitMat);
  armMesh.position.set(0.08, 0.09, 0);
  armMesh.rotation.z = -0.7;
  santaWaveArm.add(armMesh);

  sleighGroup.add(
    sleighHull,
    sleighTrim,
    sleighBack,
    runnerL,
    runnerR,
    sack,
    santaTorso,
    santaHead,
    santaBeard,
    santaHat,
    santaPom,
    santaWaveArm,
  );
  sleighRig.add(sleighGroup);

  const skyReindeer: THREE.Group[] = [];
  const reindeerSlots: [number, number, number][] = [
    [-0.24, 0.22, 1.4],
    [0.24, 0.22, 1.4],
    [0, 0.28, 2.2],
  ];
  reindeerSlots.forEach(([rx, ry, rz], idx) => {
    const deer = new THREE.Group();
    deer.position.set(rx, ry, rz);
    const body = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.11, 0.28, 6, 10)), deerBrownMat);
    body.rotation.x = Math.PI / 2;
    const neck = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.06, 0.18, 4, 8)), deerBrownMat);
    neck.position.set(0, 0.14, 0.18);
    neck.rotation.x = 0.45;
    const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.09, 10, 10)), deerBrownMat);
    head.position.set(0, 0.26, 0.26);
    head.scale.set(0.85, 0.9, 1.2);
    const antL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.015, 0.16, 6)), antlerMat);
    antL.position.set(-0.05, 0.38, 0.24);
    antL.rotation.z = 0.35;
    const antR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.015, 0.16, 6)), antlerMat);
    antR.position.set(0.05, 0.38, 0.24);
    antR.rotation.z = -0.35;

    if (idx === 2) {
      const rudolphNose = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.036, 8, 8)),
        track(new THREE.MeshStandardMaterial({ color: 0xff2a3c, emissive: 0xff2a3c, emissiveIntensity: 2.5 })),
      );
      rudolphNose.position.set(0, 0.26, 0.37);
      deer.add(rudolphNose);
    }

    deer.add(body, neck, head, antL, antR);
    sleighRig.add(deer);
    skyReindeer.push(deer);
  });

  const reinMat = track(new THREE.LineBasicMaterial({ color: 0xfde047 }));
  const reinGeo = track(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-0.2, 0.45, 0.5),
      new THREE.Vector3(-0.24, 0.35, 1.45),
      new THREE.Vector3(0, 0.4, 2.25),
      new THREE.Vector3(0.24, 0.35, 1.45),
      new THREE.Vector3(0.2, 0.45, 0.5),
    ]),
  );
  sleighRig.add(new THREE.Line(reinGeo, reinMat));

  const sleighGlow = new THREE.PointLight(0xffd770, 2.2, 8, 1.4);
  sleighGlow.position.set(0, 0.6, 0.2);
  sleighRig.add(sleighGlow);
  sleighRig.scale.setScalar(0.95);
  scene.add(sleighRig);

  const sparkles: SparkleParticle[] = [];
  const sparkleGeo = track(new THREE.OctahedronGeometry(0.065, 0));
  const sparkleBaseMat = track(new THREE.MeshBasicMaterial({ color: 0xffe478, transparent: true, opacity: 0.9 }));
  for (let i = 0; i < 24; i++) {
    const spMesh = new THREE.Mesh(sparkleGeo, sparkleBaseMat.clone());
    track(spMesh.material);
    spMesh.visible = false;
    scene.add(spMesh);
    sparkles.push({ mesh: spMesh, age: (i / 24) * 1.4, vx: 0, vy: 0, vz: 0 });
  }

  // Standing Waving Santa Claus by the tree (shared)
  const groundSanta = new THREE.Group();
  groundSanta.position.set(-3.45, 0.02, 2.25);
  groundSanta.rotation.y = 0.55;
  const gsBootGeo = track(new THREE.CylinderGeometry(0.075, 0.085, 0.14, 10));
  const gsBootL = new THREE.Mesh(gsBootGeo, darkInkMat);
  gsBootL.position.set(-0.1, 0.07, 0);
  const gsBootR = new THREE.Mesh(gsBootGeo, darkInkMat);
  gsBootR.position.set(0.1, 0.07, 0);
  const gsCoat = new THREE.Mesh(track(new THREE.ConeGeometry(0.32, 0.64, 16)), redSuitMat);
  gsCoat.position.y = 0.42;
  gsCoat.castShadow = true;
  const gsFurHem = new THREE.Mesh(track(new THREE.TorusGeometry(0.31, 0.045, 8, 20)), furWhiteMat);
  gsFurHem.position.y = 0.14;
  gsFurHem.rotation.x = Math.PI / 2;
  const gsBelt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.24, 0.07, 16)), darkInkMat);
  gsBelt.position.y = 0.38;
  const gsBuckle = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.08, 0.04)), goldMat);
  gsBuckle.position.set(0, 0.38, 0.22);
  const gsHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.17, 16, 14)), skinMat);
  gsHead.position.y = 0.85;
  gsHead.castShadow = true;
  const gsBeard = new THREE.Mesh(track(new THREE.ConeGeometry(0.15, 0.25, 12)), furWhiteMat);
  gsBeard.position.set(0, 0.72, 0.11);
  gsBeard.rotation.x = Math.PI;
  const gsHatBrim = new THREE.Mesh(track(new THREE.TorusGeometry(0.16, 0.04, 8, 18)), furWhiteMat);
  gsHatBrim.position.y = 0.95;
  gsHatBrim.rotation.x = Math.PI / 2;
  const gsHat = new THREE.Mesh(track(new THREE.ConeGeometry(0.16, 0.3, 14)), redSuitMat);
  gsHat.position.set(-0.02, 1.1, -0.02);
  gsHat.rotation.z = 0.2;
  const gsPom = new THREE.Mesh(track(new THREE.SphereGeometry(0.05, 10, 10)), furWhiteMat);
  gsPom.position.set(-0.08, 1.24, -0.02);
  const gsEyeL = new THREE.Mesh(gsEyeGeo, darkInkMat);
  gsEyeL.position.set(-0.055, 0.88, 0.15);
  const gsEyeR = new THREE.Mesh(gsEyeGeo, darkInkMat);
  gsEyeR.position.set(0.055, 0.88, 0.15);
  const gsWavePivot = new THREE.Group();
  gsWavePivot.position.set(0.24, 0.65, 0);
  const gsArm = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.06, 0.22, 6, 8)), redSuitMat);
  gsArm.position.set(0.12, 0.12, 0);
  gsArm.rotation.z = -0.8;
  const gsMitten = new THREE.Mesh(track(new THREE.SphereGeometry(0.065, 10, 10)), furWhiteMat);
  gsMitten.position.set(0.22, 0.21, 0);
  gsWavePivot.add(gsArm, gsMitten);
  groundSanta.add(
    gsBootL,
    gsBootR,
    gsCoat,
    gsFurHem,
    gsBelt,
    gsBuckle,
    gsHead,
    gsBeard,
    gsHatBrim,
    gsHat,
    gsPom,
    gsEyeL,
    gsEyeR,
    gsWavePivot,
  );
  scene.add(groundSanta);

  // =========================================================================
  // HELPER FACTORIES FOR WOODLAND FRIENDS
  // =========================================================================
  function buildFawn(px: number, pz: number, rotY: number) {
    const fawnGroup = new THREE.Group();
    fawnGroup.position.set(px, 0.02, pz);
    fawnGroup.rotation.y = rotY;
    const fawnBody = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.19, 0.38, 8, 14)), deerBrownMat);
    fawnBody.position.y = 0.44;
    fawnBody.rotation.x = Math.PI / 2;
    fawnBody.castShadow = true;
    const fawnBelly = new THREE.Mesh(track(new THREE.SphereGeometry(0.15, 12, 10)), deerBellyMat);
    fawnBelly.position.set(0, 0.4, 0.08);
    const legGeo = track(new THREE.CylinderGeometry(0.036, 0.028, 0.36, 8));
    [
      [-0.1, 0.18, 0.18],
      [0.1, 0.18, 0.18],
      [-0.1, 0.18, -0.18],
      [0.1, 0.18, -0.18],
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(legGeo, deerBrownMat);
      leg.position.set(lx, ly, lz);
      leg.castShadow = true;
      fawnGroup.add(leg);
    });
    const fawnCollar = new THREE.Mesh(track(new THREE.TorusGeometry(0.14, 0.032, 8, 16)), redSuitMat);
    fawnCollar.position.set(0, 0.56, 0.24);
    fawnCollar.rotation.x = 0.9;
    const fawnBell = new THREE.Mesh(track(new THREE.SphereGeometry(0.045, 10, 10)), goldMat);
    fawnBell.position.set(0, 0.47, 0.34);
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.58, 0.26);
    const fNeck = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.08, 0.18, 6, 10)), deerBrownMat);
    fNeck.position.set(0, 0.12, 0.05);
    fNeck.rotation.x = 0.3;
    const fHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.14, 14, 12)), deerBrownMat);
    fHead.position.set(0, 0.26, 0.14);
    fHead.scale.set(0.85, 0.88, 1.18);
    const fNose = new THREE.Mesh(track(new THREE.SphereGeometry(0.036, 10, 10)), redSuitMat);
    fNose.position.set(0, 0.24, 0.3);
    const fEyeL = new THREE.Mesh(gsEyeGeo, darkInkMat);
    fEyeL.position.set(-0.075, 0.29, 0.21);
    const fEyeR = new THREE.Mesh(gsEyeGeo, darkInkMat);
    fEyeR.position.set(0.075, 0.29, 0.21);
    const fAntlerL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.02, 0.22, 6)), antlerMat);
    fAntlerL.position.set(-0.07, 0.42, 0.11);
    fAntlerL.rotation.z = 0.35;
    const fAntlerR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.02, 0.22, 6)), antlerMat);
    fAntlerR.position.set(0.07, 0.42, 0.11);
    fAntlerR.rotation.z = -0.35;
    headPivot.add(fNeck, fHead, fNose, fEyeL, fEyeR, fAntlerL, fAntlerR);
    const tail = new THREE.Mesh(track(new THREE.SphereGeometry(0.055, 8, 8)), furWhiteMat);
    tail.position.set(0, 0.52, -0.34);
    fawnGroup.add(fawnBody, fawnBelly, fawnCollar, fawnBell, headPivot, tail);
    return { fawnGroup, headPivot, tail };
  }

  function buildPenguin(px: number, pz: number, rotY: number, withLollipops = false) {
    const group = new THREE.Group();
    group.position.set(px, 0.02, pz);
    group.rotation.y = rotY;
    const pengBody = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.18, 0.2, 10, 16)), darkInkMat);
    pengBody.position.y = 0.28;
    pengBody.castShadow = true;
    const pengBelly = new THREE.Mesh(track(new THREE.SphereGeometry(0.145, 14, 12)), furWhiteMat);
    pengBelly.position.set(0, 0.25, 0.075);
    pengBelly.scale.set(0.95, 1.18, 0.75);
    const pengBeak = new THREE.Mesh(track(new THREE.ConeGeometry(0.04, 0.1, 8)), carrotMat);
    pengBeak.position.set(0, 0.41, 0.19);
    pengBeak.rotation.x = Math.PI / 2;
    const pengEyeL = new THREE.Mesh(gsEyeGeo, darkInkMat);
    pengEyeL.position.set(-0.06, 0.45, 0.15);
    const pengEyeR = new THREE.Mesh(gsEyeGeo, darkInkMat);
    pengEyeR.position.set(0.06, 0.45, 0.15);
    const pengScarf = new THREE.Mesh(track(new THREE.TorusGeometry(0.15, 0.036, 8, 18)), emeraldMat);
    pengScarf.position.y = 0.36;
    pengScarf.rotation.x = Math.PI / 2;
    const flipGeo = track(new THREE.CapsuleGeometry(0.038, 0.14, 4, 8));
    const flipL = new THREE.Mesh(flipGeo, darkInkMat);
    flipL.position.set(-0.19, 0.26, 0);
    flipL.rotation.z = 0.45;
    const flipR = new THREE.Mesh(flipGeo, darkInkMat);
    flipR.position.set(0.19, 0.26, 0);
    flipR.rotation.z = -0.45;

    if (withLollipops) {
      const pHat = new THREE.Mesh(track(new THREE.ConeGeometry(0.12, 0.22, 12)), redSuitMat);
      pHat.position.set(0, 0.56, 0);
      group.add(pHat);
      const stickGeo = track(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 6));
      const candyGeo = track(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 14));
      [-0.25, 0.25].forEach((lx) => {
        const stick = new THREE.Mesh(stickGeo, furWhiteMat);
        stick.position.set(lx, 0.38, 0.06);
        const disc = new THREE.Mesh(candyGeo, redSuitMat);
        disc.rotation.x = Math.PI / 2;
        disc.position.set(lx, 0.53, 0.06);
        group.add(stick, disc);
      });
    }

    const pengFootGeo = track(new THREE.BoxGeometry(0.08, 0.03, 0.12));
    const pengFootL = new THREE.Mesh(pengFootGeo, carrotMat);
    pengFootL.position.set(-0.07, 0.015, 0.04);
    const pengFootR = new THREE.Mesh(pengFootGeo, carrotMat);
    pengFootR.position.set(0.07, 0.015, 0.04);
    group.add(pengBody, pengBelly, pengBeak, pengEyeL, pengEyeR, pengScarf, flipL, flipR, pengFootL, pengFootR);
    return { group, flipL, flipR };
  }

  // =========================================================================
  // SCENE 1 ('village'): VAST SCATTERED CHRISTMAS VILLAGE WITH INTERACTIVE HOUSES
  // =========================================================================
  const villageWorld = buildVastChristmasVillage(textures);
  track(villageWorld);
  villageGroup.add(villageWorld.group);
  const interactiveHouses: InteractiveHouseTarget[] = [...villageWorld.interactiveHouses];

  const villageFawn = buildFawn(4.45, -1.05, -0.95);
  villageGroup.add(villageFawn.fawnGroup);

  const villagePenguin = buildPenguin(2.15, 3.45, -0.3, false);
  villageGroup.add(villagePenguin.group);

  // Bunny
  const bunnyGroup = new THREE.Group();
  bunnyGroup.position.set(-2.05, 0.02, 3.35);
  bunnyGroup.rotation.y = 0.45;
  const bunnyBody = new THREE.Mesh(track(new THREE.SphereGeometry(0.135, 14, 12)), furWhiteMat);
  bunnyBody.position.y = 0.13;
  bunnyBody.scale.set(0.95, 0.9, 1.15);
  bunnyBody.castShadow = true;
  const bunnyHead = new THREE.Mesh(track(new THREE.SphereGeometry(0.1, 14, 12)), furWhiteMat);
  bunnyHead.position.set(0, 0.25, 0.09);
  const earGeo = track(new THREE.CapsuleGeometry(0.025, 0.11, 4, 8));
  const earL = new THREE.Mesh(earGeo, furWhiteMat);
  earL.position.set(-0.04, 0.39, 0.07);
  earL.rotation.z = 0.18;
  const earR = new THREE.Mesh(earGeo, furWhiteMat);
  earR.position.set(0.04, 0.39, 0.07);
  earR.rotation.z = -0.18;
  const bunnyTail = new THREE.Mesh(track(new THREE.SphereGeometry(0.05, 8, 8)), furWhiteMat);
  bunnyTail.position.set(0, 0.13, -0.15);
  const bunnyNose = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.018, 8, 8)),
    track(new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.5 })),
  );
  bunnyNose.position.set(0, 0.25, 0.19);
  const bEyeL = new THREE.Mesh(gsEyeGeo, darkInkMat);
  bEyeL.scale.setScalar(0.75);
  bEyeL.position.set(-0.045, 0.27, 0.17);
  const bEyeR = new THREE.Mesh(gsEyeGeo, darkInkMat);
  bEyeR.scale.setScalar(0.75);
  bEyeR.position.set(0.045, 0.27, 0.17);
  bunnyGroup.add(bunnyBody, bunnyHead, earL, earR, bunnyTail, bunnyNose, bEyeL, bEyeR);
  villageGroup.add(bunnyGroup);

  // =========================================================================
  // SCENE 2 ('northpole'): NORTH POLE SIGNPOST + FESTIVE LLAMAS + REINDEER
  // =========================================================================
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 256;
  signCanvas.height = 96;
  const sctx = signCanvas.getContext('2d')!;
  sctx.fillStyle = '#a87042';
  sctx.fillRect(0, 0, 256, 96);
  sctx.fillStyle = '#3d2210';
  sctx.font = 'bold 34px sans-serif';
  sctx.textAlign = 'center';
  sctx.textBaseline = 'middle';
  sctx.fillText('NORTH POLE', 128, 52);
  const signTex = track(new THREE.CanvasTexture(signCanvas));
  signTex.colorSpace = THREE.SRGBColorSpace;

  const poleGroup = new THREE.Group();
  poleGroup.position.set(-2.15, 0.02, 3.45);
  poleGroup.rotation.y = 0.28;
  for (let s = 0; s < 6; s++) {
    const seg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.075, 0.075, 0.22, 12)), s % 2 === 0 ? redSuitMat : furWhiteMat);
    seg.position.y = 0.11 + s * 0.22;
    poleGroup.add(seg);
  }
  const poleBall = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 14, 12)), goldMat);
  poleBall.position.y = 1.44;
  const board = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.95, 0.36, 0.08)),
    track(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.75 })),
  );
  board.position.set(0, 1.12, 0.05);
  const boardSnow = new THREE.Mesh(track(new THREE.BoxGeometry(0.97, 0.08, 0.1)), snowMat);
  boardSnow.position.set(0, 1.31, 0.05);
  poleGroup.add(poleBall, board, boardSnow);
  northpoleGroup.add(poleGroup);

  function buildFestiveLlama(px: number, pz: number, rotY: number) {
    const llama = new THREE.Group();
    llama.position.set(px, 0.02, pz);
    llama.rotation.y = rotY;
    const body = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.24, 0.44, 8, 14)), llamaWoolMat);
    body.position.y = 0.56;
    body.rotation.x = Math.PI / 2;
    body.castShadow = true;
    const saddle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.25, 0.25, 0.34, 14)), redSuitMat);
    saddle.position.y = 0.57;
    saddle.rotation.x = Math.PI / 2;
    const saddleTrim = new THREE.Mesh(track(new THREE.CylinderGeometry(0.255, 0.255, 0.18, 14)), emeraldMat);
    saddleTrim.position.y = 0.57;
    saddleTrim.rotation.x = Math.PI / 2;
    const lLegGeo = track(new THREE.CylinderGeometry(0.055, 0.045, 0.44, 8));
    [
      [-0.12, 0.22, 0.2],
      [0.12, 0.22, 0.2],
      [-0.12, 0.22, -0.2],
      [0.12, 0.22, -0.2],
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(lLegGeo, llamaWoolMat);
      leg.position.set(lx, ly, lz);
      llama.add(leg);
    });
    const neckPivot = new THREE.Group();
    neckPivot.position.set(0, 0.68, 0.26);
    const neck = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.11, 0.36, 6, 12)), llamaWoolMat);
    neck.position.set(0, 0.22, 0.02);
    const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.14, 14, 12)), llamaWoolMat);
    head.position.set(0, 0.45, 0.08);
    head.scale.set(0.9, 0.9, 1.15);
    const earL = new THREE.Mesh(track(new THREE.ConeGeometry(0.035, 0.14, 8)), llamaWoolMat);
    earL.position.set(-0.07, 0.6, 0.04);
    earL.rotation.z = 0.25;
    const earR = new THREE.Mesh(track(new THREE.ConeGeometry(0.035, 0.14, 8)), llamaWoolMat);
    earR.position.set(0.07, 0.6, 0.04);
    earR.rotation.z = -0.25;
    const antL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.02, 0.18, 6)), redSuitMat);
    antL.position.set(-0.06, 0.62, 0.08);
    antL.rotation.z = 0.35;
    const antR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.015, 0.02, 0.18, 6)), redSuitMat);
    antR.position.set(0.06, 0.62, 0.08);
    antR.rotation.z = -0.35;
    const lEyeL = new THREE.Mesh(gsEyeGeo, darkInkMat);
    lEyeL.position.set(-0.065, 0.47, 0.2);
    const lEyeR = new THREE.Mesh(gsEyeGeo, darkInkMat);
    lEyeR.position.set(0.065, 0.47, 0.2);
    neckPivot.add(neck, head, earL, earR, antL, antR, lEyeL, lEyeR);
    llama.add(body, saddle, saddleTrim, neckPivot);
    return { llama, neckPivot };
  }

  const llamaL = buildFestiveLlama(-4.15, -0.2, 0.65);
  const llamaR = buildFestiveLlama(4.65, -1.35, -0.85);
  const npFawn = buildFawn(2.15, 3.35, -0.45);
  northpoleGroup.add(llamaL.llama, llamaR.llama, npFawn.fawnGroup);

  // =========================================================================
  // SCENE 3 ('fireworks'): EXPANDED COZY CHRISTMAS MARKET + COBBLESTONE STREET
  // + CARNIVAL FAIRGROUND + FIREWORKS
  // =========================================================================
  const neonCyanMat = track(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x00e5ff, emissiveIntensity: 2.1, roughness: 0.2 }),
  );
  const neonMagentaMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xff2e93, emissiveIntensity: 2.0, roughness: 0.2 }),
  );
  const neonLimeMat = track(
    new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x22ff66, emissiveIntensity: 2.0, roughness: 0.2 }),
  );
  const neonGoldMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xffb830, emissiveIntensity: 2.4, roughness: 0.2 }),
  );
  const neonRedMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf87171, emissive: 0xff2238, emissiveIntensity: 2.2, roughness: 0.2 }),
  );
  const carnivalBarnRedMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd91c2b, emissive: 0x5c0810, emissiveIntensity: 0.55, roughness: 0.65 }),
  );
  const carnivalTrimMat = track(
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe4b5, emissiveIntensity: 0.45, roughness: 0.5 }),
  );
  const glassTowerMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e2c52, roughness: 0.35, metalness: 0.6 }),
  );
  const terracottaMat = track(new THREE.MeshStandardMaterial({ color: 0xc2592c, roughness: 0.78 }));
  const realPineMat = track(
    new THREE.MeshStandardMaterial({ map: textures.pineMap, color: 0xd9f5e0, roughness: 0.88, flatShading: false }),
  );
  const goldMeshRibbonMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf6cf65,
      emissive: 0xb87718,
      emissiveIntensity: 0.35,
      metalness: 0.6,
      roughness: 0.35,
    }),
  );
  const ironBalconyMat = track(new THREE.MeshStandardMaterial({ color: 0x242833, metalness: 0.65, roughness: 0.45 }));
  const bollardGreenMat = track(new THREE.MeshStandardMaterial({ color: 0x1d4d32, roughness: 0.72 }));

  // Blinking fairground & warm market bulb pool
  const blinkNodes: Array<{
    mesh: THREE.Mesh;
    mat: THREE.MeshStandardMaterial;
    phase: number;
    colorA: THREE.Color;
    colorB: THREE.Color;
  }> = [];
  const blinkBulbGeo = track(new THREE.SphereGeometry(0.085, 8, 8));
  const BLINK_PALETTE = [0xffd54f, 0xff2e93, 0x00e5ff, 0xff9f40, 0x22ff66];

  function addBlinkBulb(
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    phase: number,
    scale = 1,
  ): void {
    const colA = new THREE.Color(BLINK_PALETTE[phase % BLINK_PALETTE.length]);
    const colB = new THREE.Color(BLINK_PALETTE[(phase + 2) % BLINK_PALETTE.length]);
    const mat = track(
      new THREE.MeshStandardMaterial({
        color: colA,
        emissive: colA,
        emissiveIntensity: 2.2,
        roughness: 0.2,
      }),
    );
    const bulb = new THREE.Mesh(blinkBulbGeo, mat);
    bulb.position.set(x, y, z);
    if (scale !== 1) bulb.scale.setScalar(scale);
    parent.add(bulb);
    blinkNodes.push({ mesh: bulb, mat, phase, colorA: colA, colorB: colB });
  }

  // A. EXPANDED COBBLESTONE PLAZA + PROMENADE STREET + REAR TRAM BOULEVARD
  const cobblePlazaMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.cobbleMap,
      color: 0xd9d0c7,
      roughness: 0.84,
      metalness: 0.04,
    }),
  );
  const streetCobbleTex = textures.cobbleMap.clone();
  streetCobbleTex.repeat.set(4, 12);
  streetCobbleTex.needsUpdate = true;
  track(streetCobbleTex);
  const cobbleStreetMat = track(
    new THREE.MeshStandardMaterial({
      map: streetCobbleTex,
      color: 0xe3d8cd,
      roughness: 0.82,
      metalness: 0.05,
    }),
  );

  // Vast market plaza floor
  const marketPlaza = new THREE.Mesh(track(new THREE.PlaneGeometry(54, 42)), cobblePlazaMat);
  marketPlaza.rotation.x = -Math.PI / 2;
  marketPlaza.position.set(0, 0.022, -6.0);
  marketPlaza.receiveShadow = true;

  // Wide grand cobblestone boulevard leading out from the plaza
  const boulevardStreet = new THREE.Mesh(track(new THREE.PlaneGeometry(16, 24)), cobbleStreetMat);
  boulevardStreet.rotation.x = -Math.PI / 2;
  boulevardStreet.position.set(0, 0.025, 13.5);
  boulevardStreet.receiveShadow = true;

  // Stone sidewalk curbs along the wide avenue
  const sidewalkGeo = track(new THREE.BoxGeometry(2.8, 0.14, 24));
  const sidewalkL = new THREE.Mesh(sidewalkGeo, stoneMat);
  sidewalkL.position.set(-9.2, 0.07, 13.5);
  const sidewalkR = new THREE.Mesh(sidewalkGeo, stoneMat);
  sidewalkR.position.set(9.2, 0.07, 13.5);
  fireworksGroup.add(marketPlaza, boulevardStreet, sidewalkL, sidewalkR);

  // Illuminated Festival Promenade Deck + Rear Tramway Avenue pushed well back for airy spaciousness
  const fairgroundDeck = new THREE.Mesh(
    track(new THREE.BoxGeometry(52, 0.24, 11.5)),
    track(new THREE.MeshStandardMaterial({ color: 0x2c2745, roughness: 0.72 })),
  );
  fairgroundDeck.position.set(0, 0.1, -21.0);
  const tramRoad = new THREE.Mesh(
    track(new THREE.BoxGeometry(58, 0.06, 4.0)),
    track(new THREE.MeshStandardMaterial({ color: 0x3b3847, roughness: 0.85 })),
  );
  tramRoad.position.set(0, 0.22, -25.8);
  const tramRailGeo = track(new THREE.BoxGeometry(58, 0.04, 0.08));
  const railA = new THREE.Mesh(tramRailGeo, goldMat);
  railA.position.set(0, 0.26, -25.3);
  const railB = new THREE.Mesh(tramRailGeo, goldMat);
  railB.position.set(0, 0.26, -26.3);
  fireworksGroup.add(fairgroundDeck, tramRoad, railA, railB);

  // Gliding Illuminated Christmas Streetcars / Trams on the rear avenue
  function buildStreetcar(bodyColor: number): THREE.Group {
    const tram = new THREE.Group();
    const hull = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.6, 0.88, 0.92)),
      track(new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.45 })),
    );
    hull.position.y = 0.56;
    const windows = new THREE.Mesh(track(new THREE.BoxGeometry(2.35, 0.36, 0.96)), warmWindowMat);
    windows.position.y = 0.64;
    const roof = new THREE.Mesh(track(new THREE.BoxGeometry(2.45, 0.14, 0.84)), furWhiteMat);
    roof.position.y = 1.06;
    const headLight = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 8, 8)), neonGoldMat);
    headLight.position.set(1.32, 0.48, 0);
    tram.add(hull, windows, roof, headLight);
    return tram;
  }
  const tramA = buildStreetcar(0xc81e30);
  tramA.position.set(-14, 0.25, -25.3);
  const tramB = buildStreetcar(0x2563eb);
  tramB.position.set(14, 0.25, -26.3);
  tramB.rotation.y = Math.PI;
  fireworksGroup.add(tramA, tramB);

  // Warm Glowing Plaza Rings around the Grand Hero Tree
  const plazaRing = new THREE.Mesh(track(new THREE.RingGeometry(4.4, 4.58, 48)), neonGoldMat);
  plazaRing.rotation.x = -Math.PI / 2;
  plazaRing.position.y = 0.035;
  const outerParkRing = new THREE.Mesh(track(new THREE.RingGeometry(10.2, 10.38, 64)), neonCyanMat);
  outerParkRing.rotation.x = -Math.PI / 2;
  outerParkRing.position.y = 0.036;
  fireworksGroup.add(plazaRing, outerParkRing);

  // B. 1. GIANT WARM-GOLDEN & NEON FERRIS WHEEL centered in rear skyline at (0, 0.22, -21.0)
  const ferrisGroup = new THREE.Group();
  ferrisGroup.position.set(0, 0.22, -21.0);
  const ferrisLegGeo = track(new THREE.CylinderGeometry(0.12, 0.16, 6.2, 8));
  [
    [-1.95, 2.8, -0.38, -0.32],
    [1.95, 2.8, -0.38, 0.32],
    [-1.95, 2.8, 0.38, -0.32],
    [1.95, 2.8, 0.38, 0.32],
  ].forEach(([lx, ly, lz, rz]) => {
    const leg = new THREE.Mesh(ferrisLegGeo, neonGoldMat);
    leg.position.set(lx, ly, lz);
    leg.rotation.z = rz;
    ferrisGroup.add(leg);
  });

  const ferrisWheelPivot = new THREE.Group();
  ferrisWheelPivot.position.set(0, 5.45, 0);
  const outerWheelRimA = new THREE.Mesh(track(new THREE.TorusGeometry(4.25, 0.09, 10, 48)), neonGoldMat);
  outerWheelRimA.position.z = 0.25;
  const outerWheelRimB = new THREE.Mesh(track(new THREE.TorusGeometry(4.25, 0.09, 10, 48)), neonCyanMat);
  outerWheelRimB.position.z = -0.25;
  const innerWheelRim = new THREE.Mesh(track(new THREE.TorusGeometry(2.9, 0.06, 8, 40)), neonMagentaMat);
  const ferrisHub = new THREE.Mesh(track(new THREE.CylinderGeometry(0.55, 0.55, 0.78, 16)), neonGoldMat);
  ferrisHub.rotation.x = Math.PI / 2;
  ferrisWheelPivot.add(outerWheelRimA, outerWheelRimB, innerWheelRim, ferrisHub);

  const ferrisGondolas: THREE.Group[] = [];
  const spokeGeo = track(new THREE.CylinderGeometry(0.032, 0.032, 4.25, 6));
  const gondolaGeo = track(new THREE.BoxGeometry(0.46, 0.38, 0.52));
  const gondolaRoofGeo = track(new THREE.ConeGeometry(0.35, 0.22, 4));
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const spoke = new THREE.Mesh(spokeGeo, i % 2 === 0 ? neonGoldMat : warmWindowMat);
    spoke.position.set(Math.cos(a) * 2.12, Math.sin(a) * 2.12, 0);
    spoke.rotation.z = a - Math.PI / 2;
    ferrisWheelPivot.add(spoke);

    addBlinkBulb(ferrisWheelPivot, Math.cos(a) * 4.25, Math.sin(a) * 4.25, 0.34, i, 1.35);
    addBlinkBulb(ferrisWheelPivot, Math.cos(a) * 2.9, Math.sin(a) * 2.9, 0.16, i + 3, 1.1);

    const gondola = new THREE.Group();
    gondola.position.set(Math.cos(a) * 4.25, Math.sin(a) * 4.25, 0);
    const cabin = new THREE.Mesh(gondolaGeo, i % 3 === 0 ? neonRedMat : i % 3 === 1 ? neonGoldMat : warmWindowMat);
    cabin.position.y = -0.26;
    const gRoof = new THREE.Mesh(gondolaRoofGeo, carnivalTrimMat);
    gRoof.position.y = -0.02;
    gRoof.rotation.y = Math.PI / 4;
    gondola.add(cabin, gRoof);
    ferrisWheelPivot.add(gondola);
    ferrisGondolas.push(gondola);
  }
  ferrisGroup.add(ferrisWheelPivot);
  fireworksGroup.add(ferrisGroup);

  // 2. LOOPING NEON ROLLER COASTER at right-rear (13.5, 0.22, -19.5)
  const coasterGroup = new THREE.Group();
  coasterGroup.position.set(13.5, 0.22, -19.5);
  const coasterCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-2.8, 0.6, 1.2),
      new THREE.Vector3(-1.2, 2.9, 0.5),
      new THREE.Vector3(0.0, 4.3, 0.0),
      new THREE.Vector3(1.2, 2.5, -0.5),
      new THREE.Vector3(2.4, 1.1, -0.8),
      new THREE.Vector3(2.8, 3.0, 0.4),
      new THREE.Vector3(1.3, 0.9, 1.3),
      new THREE.Vector3(-0.9, 0.6, 1.5),
    ],
    true,
  );
  const trackMesh = new THREE.Mesh(track(new THREE.TubeGeometry(coasterCurve, 90, 0.085, 8, true)), neonCyanMat);
  const railLoopA = new THREE.Mesh(track(new THREE.TorusGeometry(1.15, 0.065, 8, 28)), neonMagentaMat);
  railLoopA.position.set(-0.2, 1.85, 0.35);
  const railLoopB = new THREE.Mesh(track(new THREE.TorusGeometry(0.95, 0.06, 8, 26)), neonLimeMat);
  railLoopB.position.set(1.45, 1.65, -0.2);
  coasterGroup.add(trackMesh, railLoopA, railLoopB);

  for (let b = 0; b < 10; b++) {
    const pt = coasterCurve.getPoint(b / 10);
    addBlinkBulb(coasterGroup, pt.x, pt.y + 0.12, pt.z, b, 0.95);
    const pylon = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.06, pt.y, 6)), neonRedMat);
    pylon.position.set(pt.x, pt.y / 2, pt.z);
    coasterGroup.add(pylon);
  }

  const coasterCars: THREE.Mesh[] = [];
  const carGeo = track(new THREE.BoxGeometry(0.32, 0.22, 0.44));
  for (let c = 0; c < 4; c++) {
    const car = new THREE.Mesh(carGeo, c === 0 ? neonGoldMat : c % 2 === 0 ? neonRedMat : neonLimeMat);
    coasterGroup.add(car);
    coasterCars.push(car);
  }
  fireworksGroup.add(coasterGroup);

  // 3. TALL BLINK-BLINK BOOSTER DROP TOWER (Far Left: -18.5, 0, -19.2)
  const dropTowerGroup = new THREE.Group();
  dropTowerGroup.position.set(-18.5, 0, -19.2);
  const dtSpine = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 9.0, 0.38)), glassTowerMat);
  dtSpine.position.y = 4.5;
  const dtRailL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.05, 9.0, 8)), neonRedMat);
  dtRailL.position.set(-0.34, 4.5, 0.16);
  const dtRailR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.05, 9.0, 8)), neonLimeMat);
  dtRailR.position.set(0.34, 4.5, 0.16);
  const dtCrown = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.4, 0)), neonGoldMat);
  dtCrown.position.y = 9.25;
  dropTowerGroup.add(dtSpine, dtRailL, dtRailR, dtCrown);
  for (let r = 0; r < 14; r++) {
    addBlinkBulb(dropTowerGroup, -0.34, 0.6 + r * 0.58, 0.24, r, 0.9);
    addBlinkBulb(dropTowerGroup, 0.34, 0.6 + r * 0.58, 0.24, r + 1, 0.9);
  }
  const dropCarriage = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 0.38, 0.68)), neonCyanMat);
  dropCarriage.position.set(0, 2.0, 0.28);
  dropTowerGroup.add(dropCarriage);
  fireworksGroup.add(dropTowerGroup);

  // 4. STAR-FLYER SWING TOWER (Far Right: 20.5, 0, -18.5)
  const starFlyerGroup = new THREE.Group();
  starFlyerGroup.position.set(20.5, 0, -18.5);
  const sfPole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.28, 8.4, 12)), neonCyanMat);
  sfPole.position.y = 4.2;
  starFlyerGroup.add(sfPole);
  const starFlyerSpin = new THREE.Group();
  starFlyerSpin.position.y = 8.0;
  const sfTopRing = new THREE.Mesh(track(new THREE.TorusGeometry(1.3, 0.08, 8, 24)), neonMagentaMat);
  sfTopRing.rotation.x = Math.PI / 2;
  starFlyerSpin.add(sfTopRing);
  for (let s = 0; s < 6; s++) {
    const a = (s / 6) * Math.PI * 2;
    const cable = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.02, 2.2, 6)), neonGoldMat);
    cable.position.set(Math.cos(a) * 1.45, -1.0, Math.sin(a) * 1.45);
    cable.rotation.z = -Math.cos(a) * 0.24;
    cable.rotation.x = Math.sin(a) * 0.24;
    const seat = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.22, 0.24)), s % 2 === 0 ? neonGoldMat : neonLimeMat);
    seat.position.set(Math.cos(a) * 1.72, -2.05, Math.sin(a) * 1.72);
    starFlyerSpin.add(cable, seat);
    addBlinkBulb(starFlyerSpin, Math.cos(a) * 1.3, 0.1, Math.sin(a) * 1.3, s, 1.0);
  }
  starFlyerGroup.add(starFlyerSpin);
  fireworksGroup.add(starFlyerGroup);

  // 5. COZY RED-ROOFED CHRISTMAS MARKET CHALETS (widely spaced around outer plaza arc)
  const marketChalets: Array<{ x: number; z: number; rot: number; w: number; hasParasol: boolean }> = [
    { x: -8.6, z: -6.8, rot: 0.45, w: 2.3, hasParasol: true },
    { x: 8.6, z: -6.8, rot: -0.45, w: 2.3, hasParasol: true },
    { x: -11.4, z: -11.2, rot: 0.35, w: 2.4, hasParasol: false },
    { x: 11.4, z: -11.2, rot: -0.35, w: 2.4, hasParasol: false },
    { x: -5.2, z: -13.6, rot: 0.15, w: 2.5, hasParasol: true },
    { x: 5.2, z: -13.6, rot: -0.15, w: 2.5, hasParasol: true },
  ];

  const parasolPoleGeo = track(new THREE.CylinderGeometry(0.035, 0.04, 1.75, 8));
  const parasolTopGeo = track(new THREE.ConeGeometry(0.92, 0.42, 8));
  marketChalets.forEach((st, idx) => {
    const chalet = new THREE.Group();
    chalet.position.set(st.x, 0, st.z);
    chalet.rotation.y = st.rot;

    const body = new THREE.Mesh(track(new THREE.BoxGeometry(st.w, 1.35, 1.55)), timberMat);
    body.position.y = 0.675;
    body.castShadow = true;

    const counter = new THREE.Mesh(track(new THREE.BoxGeometry(st.w * 0.86, 0.62, 0.12)), warmWindowMat);
    counter.position.set(0, 0.88, 0.78);

    const roof = new THREE.Mesh(
      track(new THREE.ConeGeometry(st.w * 0.78, 0.85, 4)),
      idx % 2 === 0 ? carnivalBarnRedMat : roofTileMat,
    );
    roof.position.y = 1.78;
    roof.rotation.y = Math.PI / 4;

    const roofSnow = new THREE.Mesh(track(new THREE.ConeGeometry(st.w * 0.74, 0.38, 4)), snowMat);
    roofSnow.position.y = 1.98;
    roofSnow.rotation.y = Math.PI / 4;

    const eaveLight = new THREE.Mesh(track(new THREE.BoxGeometry(st.w * 0.96, 0.08, 1.66)), neonGoldMat);
    eaveLight.position.y = 1.36;

    const garland = new THREE.Mesh(track(new THREE.TorusGeometry(0.24, 0.06, 8, 14)), realPineMat);
    garland.position.set(0, 1.54, 0.78);

    chalet.add(body, counter, roof, roofSnow, eaveLight, garland);
    addBlinkBulb(chalet, -st.w * 0.42, 1.38, 0.84, idx, 0.9);
    addBlinkBulb(chalet, 0, 1.38, 0.84, idx + 1, 0.9);
    addBlinkBulb(chalet, st.w * 0.42, 1.38, 0.84, idx + 2, 0.9);

    if (st.hasParasol) {
      const pPole = new THREE.Mesh(parasolPoleGeo, darkTimberMat);
      pPole.position.set(st.w * 0.68, 0.88, 0.95);
      const pTop = new THREE.Mesh(parasolTopGeo, carnivalBarnRedMat);
      pTop.position.set(st.w * 0.68, 1.75, 0.95);
      chalet.add(pPole, pTop);
    }

    fireworksGroup.add(chalet);
  });

  // 6. DOUBLE-STAIRCASE WOODEN PEDESTRIAN BRIDGE on Far Right Flank
  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.set(16.8, 0, -14.8);
  bridgeGroup.rotation.y = -0.35;
  const bridgeDeck = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.22, 1.45)), timberMat);
  bridgeDeck.position.y = 1.55;
  const bridgeRampGeo = track(new THREE.BoxGeometry(2.1, 0.18, 1.35));
  const rampL = new THREE.Mesh(bridgeRampGeo, timberMat);
  rampL.position.set(-2.4, 0.82, 0);
  rampL.rotation.z = 0.68;
  const rampR = new THREE.Mesh(bridgeRampGeo, timberMat);
  rampR.position.set(2.4, 0.82, 0);
  rampR.rotation.z = -0.68;
  const bridgeRailGeo = track(new THREE.BoxGeometry(3.4, 0.08, 0.08));
  const bRailF = new THREE.Mesh(bridgeRailGeo, neonGoldMat);
  bRailF.position.set(0, 2.08, 0.68);
  const bRailB = new THREE.Mesh(bridgeRailGeo, neonGoldMat);
  bRailB.position.set(0, 2.08, -0.68);
  const postBGeo = track(new THREE.CylinderGeometry(0.06, 0.07, 0.72, 8));
  [-1.5, 0, 1.5].forEach((bx, bi) => {
    const p = new THREE.Mesh(postBGeo, darkTimberMat);
    p.position.set(bx, 1.92, 0.68);
    bridgeGroup.add(p);
    addBlinkBulb(bridgeGroup, bx, 2.32, 0.68, bi + 2, 1.05);
  });
  bridgeGroup.add(bridgeDeck, rampL, rampR, bRailF, bRailB);
  fireworksGroup.add(bridgeGroup);

  // 7. TWO GLOWING STRIPED CAROUSEL PAGODAS spaced generously on opposite plaza corners
  const marketCarousels: THREE.Group[] = [];
  [
    { x: -10.5, z: -0.6, s: 1.05 },
    { x: 10.5, z: -0.6, s: 1.0 },
  ].forEach((cfg) => {
    const cGrp = new THREE.Group();
    cGrp.position.set(cfg.x, 0, cfg.z);
    cGrp.scale.setScalar(cfg.s);
    const deck = new THREE.Mesh(track(new THREE.CylinderGeometry(1.55, 1.65, 0.22, 20)), timberMat);
    deck.position.y = 0.11;
    const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.2, 2.2, 12)), goldMat);
    pole.position.y = 1.2;
    const top = new THREE.Mesh(track(new THREE.ConeGeometry(1.78, 0.85, 16)), carnivalBarnRedMat);
    top.position.y = 2.65;
    const rim = new THREE.Mesh(track(new THREE.TorusGeometry(1.68, 0.075, 8, 24)), neonGoldMat);
    rim.position.y = 2.24;
    rim.rotation.x = Math.PI / 2;
    const spinPivot = new THREE.Group();
    for (let h = 0; h < 4; h++) {
      const a = (h / 4) * Math.PI * 2;
      const rod = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.028, 2.0, 6)), goldMat);
      rod.position.set(Math.cos(a) * 1.05, 1.15, Math.sin(a) * 1.05);
      const seat = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.22, 0.42)), h % 2 === 0 ? furWhiteMat : goldMat);
      seat.position.set(Math.cos(a) * 1.05, 0.78, Math.sin(a) * 1.05);
      seat.rotation.y = -a;
      spinPivot.add(rod, seat);
      addBlinkBulb(cGrp, Math.cos(a) * 1.68, 2.24, Math.sin(a) * 1.68, h, 0.95);
    }
    cGrp.add(deck, pole, top, rim, spinPivot);
    fireworksGroup.add(cGrp);
    marketCarousels.push(spinPivot);
  });

  // 8. BRIGHT RED "WINTER BARN" + CIRCUS TENT set cleanly in the spacious rear fairground
  const barnCanvas = document.createElement('canvas');
  barnCanvas.width = 256;
  barnCanvas.height = 96;
  const bctx = barnCanvas.getContext('2d')!;
  bctx.fillStyle = '#c8102e';
  bctx.fillRect(0, 0, 256, 96);
  bctx.strokeStyle = '#ffd54f';
  bctx.lineWidth = 6;
  bctx.strokeRect(6, 6, 244, 84);
  bctx.fillStyle = '#ffffff';
  bctx.font = 'bold 34px sans-serif';
  bctx.textAlign = 'center';
  bctx.textBaseline = 'middle';
  bctx.fillText('WINTER BARN', 128, 50);
  const barnSignTex = track(new THREE.CanvasTexture(barnCanvas));
  barnSignTex.colorSpace = THREE.SRGBColorSpace;

  const barnGroup = new THREE.Group();
  barnGroup.position.set(7.8, 0, -17.6);
  barnGroup.rotation.y = -0.35;
  const barnBody = new THREE.Mesh(track(new THREE.BoxGeometry(2.9, 1.75, 2.4)), carnivalBarnRedMat);
  barnBody.position.y = 0.875;
  barnBody.castShadow = true;
  const barnGableShape = new THREE.Shape();
  barnGableShape.moveTo(-1.55, 0);
  barnGableShape.lineTo(1.55, 0);
  barnGableShape.lineTo(0, 1.08);
  barnGableShape.closePath();
  const barnGableGeo = track(new THREE.ExtrudeGeometry(barnGableShape, { depth: 2.45, bevelEnabled: false }));
  barnGableGeo.translate(0, 1.75, -1.22);
  const barnRoof = new THREE.Mesh(barnGableGeo, carnivalBarnRedMat);
  const barnTrimL = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 0.08, 2.55)), carnivalTrimMat);
  barnTrimL.position.set(-0.78, 2.3, 0);
  barnTrimL.rotation.z = 0.61;
  const barnTrimR = new THREE.Mesh(track(new THREE.BoxGeometry(1.9, 0.08, 2.55)), carnivalTrimMat);
  barnTrimR.position.set(0.78, 2.3, 0);
  barnTrimR.rotation.z = -0.61;
  const barnSign = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.65, 0.56, 0.08)),
    track(new THREE.MeshBasicMaterial({ map: barnSignTex })),
  );
  barnSign.position.set(0, 2.02, 1.27);
  const barnDoorGlow = new THREE.Mesh(track(new THREE.BoxGeometry(1.05, 1.1, 0.08)), warmWindowMat);
  barnDoorGlow.position.set(0, 0.62, 1.22);
  barnGroup.add(barnBody, barnRoof, barnTrimL, barnTrimR, barnSign, barnDoorGlow);
  for (let b = -3; b <= 3; b++) {
    addBlinkBulb(barnGroup, b * 0.44, 1.78 + (3 - Math.abs(b)) * 0.3, 1.29, b + 4, 0.95);
  }
  fireworksGroup.add(barnGroup);

  const circusGroup = new THREE.Group();
  circusGroup.position.set(-9.5, 0, -18.2);
  const circusBase = new THREE.Mesh(track(new THREE.CylinderGeometry(1.85, 1.95, 1.2, 16)), warmWindowMat);
  circusBase.position.y = 0.6;
  const circusRoof = new THREE.Mesh(track(new THREE.ConeGeometry(2.2, 1.55, 16)), carnivalBarnRedMat);
  circusRoof.position.y = 1.95;
  const circusRim = new THREE.Mesh(track(new THREE.TorusGeometry(2.02, 0.08, 8, 24)), neonGoldMat);
  circusRim.position.y = 1.22;
  circusRim.rotation.x = Math.PI / 2;
  circusGroup.add(circusBase, circusRoof, circusRim);
  for (let c = 0; c < 10; c++) {
    const a = (c / 10) * Math.PI * 2;
    addBlinkBulb(circusGroup, Math.cos(a) * 2.02, 1.22, Math.sin(a) * 2.02, c, 1.0);
  }
  fireworksGroup.add(circusGroup);

  // C. FESTIVE CHRISTMAS PROMENADE: TIMBERED ALPINE COTTAGES, CANDY AWNINGS, WREATHS & HOLIDAY LANDMARKS
  const candyStripeMat = track(
    new THREE.MeshStandardMaterial({
      map: textures.candyStripeMap,
      roughness: 0.42,
      metalness: 0.08,
    }),
  );
  const cottageTimberMats = [0xfff2df, 0xc93b44, 0x2c6e49, 0xa86434].map((tint) =>
    track(
      new THREE.MeshStandardMaterial({
        map: textures.cottageWallMap,
        color: tint,
        roughness: 0.78,
      }),
    ),
  );
  const awningStripeGeo = track(new THREE.BoxGeometry(3.45, 0.1, 0.78));
  const cottageGableShape = new THREE.Shape();
  cottageGableShape.moveTo(-2.15, 0);
  cottageGableShape.lineTo(2.15, 0);
  cottageGableShape.lineTo(0, 1.55);
  cottageGableShape.closePath();
  const cottageGableGeo = track(new THREE.ExtrudeGeometry(cottageGableShape, { depth: 2.8, bevelEnabled: false }));
  cottageGableGeo.translate(0, 0, -1.4);

  const snowRoofSlopeGeo = track(new THREE.BoxGeometry(2.68, 0.14, 3.05));
  const cottageChimneyGeo = track(new THREE.BoxGeometry(0.42, 1.15, 0.42));
  const cottageChimneyCapGeo = track(new THREE.BoxGeometry(0.52, 0.14, 0.52));
  const cottageWreathGeo = track(new THREE.TorusGeometry(0.24, 0.068, 8, 16));
  const cottageBowGeo = track(new THREE.OctahedronGeometry(0.085, 0));
  const giftBoxSmallGeo = track(new THREE.BoxGeometry(0.36, 0.34, 0.36));
  const giftRibGeo = track(new THREE.BoxGeometry(0.38, 0.36, 0.07));
  const cottageLanternGeo = track(new THREE.SphereGeometry(0.13, 10, 10));

  // Giant Peppermint Candy Cane Geometry
  const caneCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.95, 0),
    new THREE.Vector3(0.08, 1.18, 0),
    new THREE.Vector3(0.24, 1.24, 0),
    new THREE.Vector3(0.36, 1.12, 0),
    new THREE.Vector3(0.36, 0.98, 0),
  ]);
  const candyCaneGeo = track(new THREE.TubeGeometry(caneCurve, 24, 0.068, 8, false));

  const fwCottagePlacements: Array<{ x: number; z: number; rotY: number; wallH: number; tintIdx: number; porchDx: number; porchDz: number }> = [
    { x: -14.6, z: 17.8, rotY: 1.12, wallH: 2.5, tintIdx: 0, porchDx: 2.5, porchDz: -1.1 },
    { x: 14.6, z: 17.8, rotY: -1.12, wallH: 2.65, tintIdx: 1, porchDx: -2.5, porchDz: -1.1 },
    { x: -16.2, z: 7.6, rotY: 1.28, wallH: 2.6, tintIdx: 2, porchDx: 2.6, porchDz: -0.7 },
    { x: 16.2, z: 7.6, rotY: -1.28, wallH: 2.5, tintIdx: 3, porchDx: -2.6, porchDz: -0.7 },
    { x: -18.4, z: -2.8, rotY: 1.05, wallH: 2.7, tintIdx: 3, porchDx: 2.4, porchDz: 1.3 },
    { x: 18.4, z: -2.8, rotY: -1.05, wallH: 2.55, tintIdx: 0, porchDx: -2.4, porchDz: 1.3 },
    { x: -17.0, z: -12.2, rotY: 0.78, wallH: 2.6, tintIdx: 1, porchDx: 2.0, porchDz: 2.0 },
    { x: 17.0, z: -12.2, rotY: -0.78, wallH: 2.7, tintIdx: 2, porchDx: -2.0, porchDz: 2.0 },
  ];

  fwCottagePlacements.forEach((cfg, h) => {
    const hx = cfg.x;
    const hz = cfg.z;
    const wallH = cfg.wallH;
    const cottage = new THREE.Group();
    cottage.position.set(hx, 0, hz);
    cottage.rotation.y = cfg.rotY;

    // Stone foundation plinth
    const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(4.05, 0.32, 2.7)), stoneMat);
    plinth.position.y = 0.16;
    cottage.add(plinth);

    // Richly textured half-timbered Christmas cottage body
    const body = new THREE.Mesh(
      track(new THREE.BoxGeometry(3.9, wallH, 2.55)),
      cottageTimberMats[cfg.tintIdx % cottageTimberMats.length],
    );
    body.position.y = 0.32 + wallH / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    cottage.add(body);

    // Steep pitched roof + thick snow slopes + chimney
    const gable = new THREE.Mesh(cottageGableGeo, darkTimberMat);
    gable.position.y = 0.32 + wallH;
    const roofSlopeL = new THREE.Mesh(snowRoofSlopeGeo, roofTileMat);
    roofSlopeL.position.set(-1.14, 0.32 + wallH + 0.78, 0);
    roofSlopeL.rotation.z = 0.62;
    const roofSlopeR = new THREE.Mesh(snowRoofSlopeGeo, roofTileMat);
    roofSlopeR.position.set(1.14, 0.32 + wallH + 0.78, 0);
    roofSlopeR.rotation.z = -0.62;
    const snowSlopeL = new THREE.Mesh(snowRoofSlopeGeo, snowMat);
    snowSlopeL.position.set(-1.12, 0.32 + wallH + 0.87, 0);
    snowSlopeL.rotation.z = 0.62;
    const snowSlopeR = new THREE.Mesh(snowRoofSlopeGeo, snowMat);
    snowSlopeR.position.set(1.12, 0.32 + wallH + 0.87, 0);
    snowSlopeR.rotation.z = -0.62;
    const chimney = new THREE.Mesh(cottageChimneyGeo, carnivalBarnRedMat);
    chimney.position.set(1.05, 0.32 + wallH + 1.25, -0.55);
    const chimneyCap = new THREE.Mesh(cottageChimneyCapGeo, snowMat);
    chimneyCap.position.set(1.05, 0.32 + wallH + 1.85, -0.55);
    cottage.add(gable, roofSlopeL, roofSlopeR, snowSlopeL, snowSlopeR, chimney, chimneyCap);

    // Candy-cane striped shopfront awning
    const awning = new THREE.Mesh(awningStripeGeo, candyStripeMat);
    awning.position.set(0, 2.08, 1.56);
    awning.rotation.x = 0.32;
    cottage.add(awning);

    // Arched-style wooden door + festive pine wreath with red bow
    const doorFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.96, 1.54, 0.14)), darkTimberMat);
    doorFrame.position.set(0, 1.02, 1.29);
    const door = new THREE.Mesh(track(new THREE.BoxGeometry(0.78, 1.42, 0.16)), timberMat);
    door.position.set(0, 0.98, 1.3);
    const wreath = new THREE.Mesh(cottageWreathGeo, realPineMat);
    wreath.position.set(0, 1.28, 1.41);
    const bow = new THREE.Mesh(cottageBowGeo, redSuitMat);
    bow.position.set(0, 1.5, 1.44);
    cottage.add(doorFrame, door, wreath, bow);

    // Warm glowing shopfront windows + dark-oak cross mullions + upper gable window
    [-1.18, 1.18].forEach((wx) => {
      const wFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 0.92, 0.1)), darkTimberMat);
      wFrame.position.set(wx, 1.28, 1.28);
      const wGlow = new THREE.Mesh(track(new THREE.BoxGeometry(0.7, 0.78, 0.12)), warmWindowMat);
      wGlow.position.set(wx, 1.28, 1.29);
      const wMullionV = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.8, 0.14)), darkTimberMat);
      wMullionV.position.set(wx, 1.28, 1.3);
      const wMullionH = new THREE.Mesh(track(new THREE.BoxGeometry(0.72, 0.05, 0.14)), darkTimberMat);
      wMullionH.position.set(wx, 1.28, 1.3);
      const boxSill = new THREE.Mesh(track(new THREE.BoxGeometry(0.88, 0.12, 0.22)), snowMat);
      boxSill.position.set(wx, 0.82, 1.35);
      cottage.add(wFrame, wGlow, wMullionV, wMullionH, boxSill);
    });
    const gableWin = new THREE.Mesh(track(new THREE.CircleGeometry(0.32, 14)), warmWindowMat);
    gableWin.position.set(0, 0.32 + wallH + 0.56, 1.42);
    const gableGarland = new THREE.Mesh(track(new THREE.TorusGeometry(0.38, 0.06, 6, 14)), realPineMat);
    gableGarland.position.set(0, 0.32 + wallH + 0.56, 1.43);
    cottage.add(gableWin, gableGarland);

    // Twinkling / Blinking Christmas String Lights along Eaves & Gable Peak
    for (let b = -3; b <= 3; b++) {
      const bx = b * 0.56;
      const by = 0.32 + wallH + 1.48 - Math.abs(b) * 0.42;
      addBlinkBulb(cottage, bx, by, 1.48, h + b + 4, 0.92);
    }

    // Porch Giant Candy Canes, Warm Lanterns & Stacked Christmas Gifts
    const caneL = new THREE.Mesh(candyCaneGeo, candyStripeMat);
    caneL.position.set(-1.68, 0.04, 1.56);
    caneL.rotation.y = 0.25;
    const caneR = new THREE.Mesh(candyCaneGeo, candyStripeMat);
    caneR.position.set(1.68, 0.04, 1.56);
    caneR.rotation.y = Math.PI - 0.25;
    const lantern = new THREE.Mesh(cottageLanternGeo, warmWindowMat);
    lantern.position.set(-0.56, 1.92, 1.48);
    const gift = new THREE.Mesh(giftBoxSmallGeo, h % 2 === 0 ? redSuitMat : emeraldMat);
    gift.position.set(0.68, 0.22, 1.52);
    gift.rotation.y = 0.35;
    const giftRib = new THREE.Mesh(giftRibGeo, goldMat);
    giftRib.position.set(0.68, 0.22, 1.52);
    giftRib.rotation.y = 0.35;
    cottage.add(caneL, caneR, lantern, gift, giftRib);

    // Register cottage as an interactive Christmas Greeting House in Pháo Hoa too
    const fwHouseId = `fw-cottage-${h}`;
    const fwWishMeta = FIREWORKS_COTTAGE_WISHES[h % FIREWORKS_COTTAGE_WISHES.length];
    cottage.userData.houseId = fwHouseId;
    const fwBeaconMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffe066,
        emissive: 0xffb703,
        emissiveIntensity: 2.3,
        roughness: 0.25,
      }),
    );
    const fwBeacon = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.28, 0)), fwBeaconMat);
    const fwBaseBeaconY = 0.32 + wallH + 2.25;
    fwBeacon.position.set(0, fwBaseBeaconY, 0);
    cottage.add(fwBeacon);

    const porchWorldX = hx + cfg.porchDx;
    const porchWorldZ = hz + cfg.porchDz;
    const camWorldX = hx + cfg.porchDx * 2.45;
    const camWorldZ = hz + cfg.porchDz * 2.45;
    interactiveHouses.push({
      info: {
        id: fwHouseId,
        name: `${fwWishMeta.name} #${Math.floor(h / 4) + 1}`,
        subtitle: fwWishMeta.subtitle,
        sceneTheme: 'fireworks',
        wishes: fwWishMeta.wishes,
        porchX: porchWorldX,
        porchY: 1.0,
        porchZ: porchWorldZ,
        camX: camWorldX,
        camY: 2.85,
        camZ: camWorldZ,
      },
      group: cottage,
      beacon: fwBeacon,
      beaconMat: fwBeaconMat,
      baseBeaconY: fwBaseBeaconY,
    });

    fireworksGroup.add(cottage);
  });

  // C2. TWO GRAND, WIDE ILLUMINATED CHRISTMAS ARCHES + NUTCRACKERS + SNOWMEN + PERIMETER PINES
  const archSpan = 15.2;
  [6.8, 17.5].forEach((az, aIdx) => {
    const archGroup = new THREE.Group();
    archGroup.position.set(0, 0, az);

    [-archSpan / 2, archSpan / 2].forEach((px) => {
      const base = new THREE.Mesh(track(new THREE.BoxGeometry(0.52, 0.5, 0.52)), stoneMat);
      base.position.set(px, 0.25, 0);
      const pillar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.18, 4.9, 12)), candyStripeMat);
      pillar.position.set(px, 2.9, 0);
      archGroup.add(base, pillar);
    });

    const garlandArch = new THREE.Mesh(
      track(new THREE.TorusGeometry(archSpan / 2, 0.24, 10, 36, Math.PI)),
      realPineMat,
    );
    garlandArch.position.y = 5.35;
    garlandArch.scale.y = 0.42;
    archGroup.add(garlandArch);

    for (let k = 1; k < 12; k++) {
      const t = (k / 12) * Math.PI;
      const gx = -Math.cos(t) * (archSpan / 2);
      const gy = 5.35 + Math.sin(t) * (archSpan / 2) * 0.42;
      addBlinkBulb(archGroup, gx, gy - 0.18, 0.2, k + aIdx * 2, 1.2);
      if (k % 2 === 0) {
        const bauble = new THREE.Mesh(
          track(new THREE.SphereGeometry(0.15, 10, 10)),
          k % 4 === 0 ? goldMat : redSuitMat,
        );
        bauble.position.set(gx, gy - 0.32, 0);
        archGroup.add(bauble);
      }
    }

    const crownStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.44, 0)), neonGoldMat);
    crownStar.position.set(0, 5.35 + (archSpan / 2) * 0.42 + 0.4, 0);
    archGroup.add(crownStar);

    fireworksGroup.add(archGroup);
  });

  // 4 Wooden Toy-Soldier Nutcrackers & 4 Jolly Scarfed Snowmen framing the Wide Promenade
  const nutBootGeo = track(new THREE.CylinderGeometry(0.11, 0.13, 0.42, 10));
  const nutCoatGeo = track(new THREE.CylinderGeometry(0.18, 0.2, 0.56, 12));
  const nutHeadGeo = track(new THREE.SphereGeometry(0.16, 12, 12));
  const nutHatGeo = track(new THREE.CylinderGeometry(0.18, 0.15, 0.38, 12));

  [
    [-7.1, 8.8],
    [7.1, 8.8],
    [-7.1, 16.5],
    [7.1, 16.5],
  ].forEach(([nx, nz]) => {
    const nut = new THREE.Group();
    nut.position.set(nx, 0.14, nz);
    nut.rotation.y = nx < 0 ? Math.PI / 2 : -Math.PI / 2;
    const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.14, 0.46)), goldMat);
    plinth.position.y = 0.07;
    const boots = new THREE.Mesh(nutBootGeo, darkInkMat);
    boots.position.y = 0.35;
    const coat = new THREE.Mesh(nutCoatGeo, redSuitMat);
    coat.position.y = 0.82;
    const belt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 12)), goldMat);
    belt.position.y = 0.68;
    const head = new THREE.Mesh(nutHeadGeo, skinMat);
    head.position.y = 1.24;
    const beard = new THREE.Mesh(track(new THREE.ConeGeometry(0.12, 0.22, 8)), furWhiteMat);
    beard.position.set(0, 1.14, 0.13);
    beard.rotation.x = Math.PI;
    const shako = new THREE.Mesh(nutHatGeo, darkInkMat);
    shako.position.y = 1.54;
    const plume = new THREE.Mesh(track(new THREE.SphereGeometry(0.06, 8, 8)), goldMat);
    plume.position.y = 1.76;
    nut.add(plinth, boots, coat, belt, head, beard, shako, plume);
    fireworksGroup.add(nut);
  });

  const smBaseGeo = track(new THREE.SphereGeometry(0.38, 14, 12));
  const smMidGeo = track(new THREE.SphereGeometry(0.28, 14, 12));
  const smHeadGeo = track(new THREE.SphereGeometry(0.2, 12, 12));
  [
    [-7.4, 12.6],
    [7.4, 12.6],
    [-7.4, 4.2],
    [7.4, 4.2],
  ].forEach(([sx, sz], si) => {
    const sm = new THREE.Group();
    sm.position.set(sx, 0.1, sz);
    sm.rotation.y = sx < 0 ? Math.PI / 2.6 : -Math.PI / 2.6;
    const b1 = new THREE.Mesh(smBaseGeo, snowMat);
    b1.position.y = 0.32;
    const b2 = new THREE.Mesh(smMidGeo, snowMat);
    b2.position.y = 0.78;
    const b3 = new THREE.Mesh(smHeadGeo, snowMat);
    b3.position.y = 1.14;
    const scarf = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.19, 0.055, 8, 14)),
      si % 2 === 0 ? redSuitMat : emeraldMat,
    );
    scarf.position.y = 0.96;
    scarf.rotation.x = Math.PI / 2;
    const nose = new THREE.Mesh(track(new THREE.ConeGeometry(0.036, 0.14, 8)), carrotMat);
    nose.position.set(0, 1.14, 0.22);
    nose.rotation.x = Math.PI / 2;
    const hatBrim = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 12)), darkInkMat);
    hatBrim.position.y = 1.32;
    const hatCrown = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.15, 0.24, 12)), darkInkMat);
    hatCrown.position.y = 1.45;
    sm.add(b1, b2, b3, scarf, nose, hatBrim, hatCrown);
    fireworksGroup.add(sm);
  });

  // Cozy Perimeter Snow-Dusted Christmas Pines framing the Outer Park Flanks
  const bgPineConeA = track(new THREE.ConeGeometry(1.1, 2.1, 10));
  const bgPineConeB = track(new THREE.ConeGeometry(0.85, 1.85, 10));
  const bgPineSnow = track(new THREE.ConeGeometry(0.55, 0.85, 10));
  for (let side = -1; side <= 1; side += 2) {
    for (let t = 0; t < 8; t++) {
      const pine = new THREE.Group();
      pine.position.set(side * (23.2 + (t % 2) * 2.4), 0, -14.0 + t * 5.2);
      const s = 0.95 + (t % 3) * 0.24;
      pine.scale.setScalar(s);
      const trunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.22, 0.9, 8)), timberMat);
      trunk.position.y = 0.45;
      const tier1 = new THREE.Mesh(bgPineConeA, realPineMat);
      tier1.position.y = 1.65;
      const tier2 = new THREE.Mesh(bgPineConeB, realPineMat);
      tier2.position.y = 2.7;
      const cap = new THREE.Mesh(bgPineSnow, snowMat);
      cap.position.y = 3.45;
      pine.add(trunk, tier1, tier2, cap);
      addBlinkBulb(pine, 0, 3.92, 0, t + 1, 1.1);
      fireworksGroup.add(pine);
    }
  }

  // 8 Spaced Potted Real Pine Trees + Garland Bollards along Wide Avenue Curbs
  const potGeo = track(new THREE.CylinderGeometry(0.34, 0.24, 0.44, 14));
  const bollardGeo = track(new THREE.CylinderGeometry(0.11, 0.14, 0.68, 10));
  const pottedTierA = track(new THREE.ConeGeometry(0.56, 0.85, 12));
  const pottedTierB = track(new THREE.ConeGeometry(0.45, 0.78, 12));
  const pottedTierC = track(new THREE.ConeGeometry(0.32, 0.65, 10));
  const potOrnGeo = track(new THREE.SphereGeometry(0.055, 8, 8));

  const ribbonPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const ry = 0.55 + t * 1.42;
    const rr = Math.max(0.14, 0.55 * (1 - t * 0.75));
    const ra = t * Math.PI * 2 * 3.1;
    ribbonPts.push(new THREE.Vector3(Math.cos(ra) * rr, ry, Math.sin(ra) * rr));
  }
  const pottedRibbonGeo = track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ribbonPts), 48, 0.045, 6, false));

  for (let side = -1; side <= 1; side += 2) {
    for (let p = 0; p < 4; p++) {
      const pz = 5.4 + p * 4.4;
      const px = side * 8.15;

      const potted = new THREE.Group();
      potted.position.set(px, 0.04, pz);

      const pot = new THREE.Mesh(potGeo, terracottaMat);
      pot.position.y = 0.22;
      pot.castShadow = true;

      const t1 = new THREE.Mesh(pottedTierA, realPineMat);
      t1.position.y = 0.82;
      t1.castShadow = true;
      const t2 = new THREE.Mesh(pottedTierB, realPineMat);
      t2.position.y = 1.32;
      t2.castShadow = true;
      const t3 = new THREE.Mesh(pottedTierC, realPineMat);
      t3.position.y = 1.76;

      const ribbon = new THREE.Mesh(pottedRibbonGeo, goldMeshRibbonMat);
      const poinsettia = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.12, 0)), neonRedMat);
      poinsettia.position.y = 2.12;

      potted.add(pot, t1, t2, t3, ribbon, poinsettia);
      for (let o = 0; o < 4; o++) {
        const oa = (o / 4) * Math.PI * 2 + p;
        const oy = 0.78 + o * 0.26;
        const or = 0.44 - o * 0.07;
        const orn = new THREE.Mesh(potOrnGeo, o % 2 === 0 ? redSuitMat : goldMat);
        orn.position.set(Math.cos(oa) * or, oy, Math.sin(oa) * or);
        potted.add(orn);
      }
      fireworksGroup.add(potted);

      const bollard = new THREE.Group();
      bollard.position.set(side * 6.5, 0.03, pz + 2.0);
      const bBody = new THREE.Mesh(bollardGeo, bollardGreenMat);
      bBody.position.y = 0.34;
      const bWrap = new THREE.Mesh(track(new THREE.TorusGeometry(0.13, 0.042, 6, 12)), realPineMat);
      bWrap.position.y = 0.44;
      bWrap.rotation.x = Math.PI / 2;
      bollard.add(bBody, bWrap);
      fireworksGroup.add(bollard);
    }
  }

  // D. LIVELY COZY MARKET CROWD (46 Nicely Spaced Visitors Across the Wide Plaza & Avenue)
  const crowdCoords: Array<[number, number]> = [];
  for (let i = 0; i < 32; i++) {
    const ring = 5.4 + (i % 5) * 1.4;
    const ang = i * 2.3999 + (i % 3) * 0.14;
    const cx = Math.cos(ang) * ring;
    const cz = Math.sin(ang) * ring - 1.2;
    if (Math.hypot(cx, cz) > 4.6) crowdCoords.push([cx, cz]);
  }
  for (let i = 0; i < 14; i++) {
    const cx = ((i % 4) - 1.5) * 2.6 + Math.sin(i * 1.9) * 0.45;
    const cz = 5.5 + i * 1.05;
    crowdCoords.push([cx, cz]);
  }

  const crowdBodyGeo = track(new THREE.CapsuleGeometry(0.14, 0.34, 4, 8));
  const crowdHeadGeo = track(new THREE.SphereGeometry(0.11, 8, 8));
  const crowdBodyMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }));
  const crowdHeadMat = track(new THREE.MeshStandardMaterial({ color: 0xf7d1b5, roughness: 0.72 }));
  const crowdBodies = new THREE.InstancedMesh(crowdBodyGeo, crowdBodyMat, crowdCoords.length);
  const crowdHeads = new THREE.InstancedMesh(crowdHeadGeo, crowdHeadMat, crowdCoords.length);
  const crowdDummy = new THREE.Object3D();
  const coatPalette = [0xc81e30, 0x1e40af, 0x15803d, 0xd97706, 0x7c2d12, 0x334155, 0xbe185d];
  const crowdColor = new THREE.Color();

  crowdCoords.forEach(([cx, cz], i) => {
    const hScale = 0.88 + (i % 4) * 0.08;
    crowdDummy.position.set(cx, 0.34 * hScale, cz);
    crowdDummy.rotation.set(0, (i * 1.7) % (Math.PI * 2), 0);
    crowdDummy.scale.set(1, hScale, 1);
    crowdDummy.updateMatrix();
    crowdBodies.setMatrixAt(i, crowdDummy.matrix);
    crowdColor.setHex(coatPalette[i % coatPalette.length]);
    crowdBodies.setColorAt(i, crowdColor);

    crowdDummy.position.set(cx, 0.72 * hScale, cz);
    crowdDummy.scale.setScalar(hScale);
    crowdDummy.updateMatrix();
    crowdHeads.setMatrixAt(i, crowdDummy.matrix);
  });
  crowdBodies.instanceMatrix.needsUpdate = true;
  if (crowdBodies.instanceColor) crowdBodies.instanceColor.needsUpdate = true;
  crowdBodies.computeBoundingSphere();
  crowdHeads.instanceMatrix.needsUpdate = true;
  crowdHeads.computeBoundingSphere();
  fireworksGroup.add(crowdBodies, crowdHeads);

  // Overhead Cozy Warm String-Light Canopies Across Wide Market & Avenue
  const festoonAnchors: THREE.Vector3[] = [
    new THREE.Vector3(-8.6, 2.35, -6.8),
    new THREE.Vector3(8.6, 2.35, -6.8),
    new THREE.Vector3(-10.5, 2.8, -0.6),
    new THREE.Vector3(10.5, 2.8, -0.6),
    new THREE.Vector3(-7.6, 4.9, 6.8),
    new THREE.Vector3(7.6, 4.9, 6.8),
    new THREE.Vector3(0, 6.0, -16.5),
  ];
  festoonAnchors.forEach((anc, idx) => {
    const start = new THREE.Vector3(0, 6.65, 0);
    const mid = start.clone().lerp(anc, 0.5);
    mid.y -= 0.72;
    const curve = new THREE.QuadraticBezierCurve3(start, mid, anc);
    const pts = curve.getPoints(14);
    const lGeo = track(new THREE.BufferGeometry().setFromPoints(pts));
    fireworksGroup.add(
      new THREE.Line(lGeo, track(new THREE.LineBasicMaterial({ color: 0xffe49e, transparent: true, opacity: 0.42 }))),
    );
    for (let k = 2; k < pts.length - 1; k += 2) {
      addBlinkBulb(fireworksGroup, pts[k].x, pts[k].y, pts[k].z, idx * 3 + k, 0.85);
    }
  });

  // Distant Snow-Dusted Christmas Village Horizon Silhouettes & Alpine Pines
  const skylineSpecs: [number, number, number, number][] = [
    [-22.5, -29.5, 2.1, 3.8],
    [-11.5, -30.5, 2.2, 4.3],
    [0.5, -31.0, 2.1, 4.0],
    [11.8, -30.0, 2.2, 4.4],
    [22.8, -29.0, 2.0, 3.8],
  ];
  skylineSpecs.forEach(([sx, sz, w, h], idx) => {
    const chalet = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, 1.4)), glassTowerMat);
    chalet.position.set(sx, h / 2, sz);
    const roof = new THREE.Mesh(track(new THREE.ConeGeometry(w * 0.85, 1.65, 4)), carnivalBarnRedMat);
    roof.position.set(sx, h + 0.82, sz);
    roof.rotation.y = Math.PI / 4;
    const roofCap = new THREE.Mesh(track(new THREE.ConeGeometry(w * 0.65, 0.72, 4)), snowMat);
    roofCap.position.set(sx, h + 1.32, sz);
    roofCap.rotation.y = Math.PI / 4;
    const winGlow = new THREE.Mesh(track(new THREE.BoxGeometry(w * 0.45, h * 0.55, 1.44)), warmWindowMat);
    winGlow.position.set(sx, h * 0.46, sz);
    fireworksGroup.add(chalet, roof, roofCap, winGlow);
    addBlinkBulb(fireworksGroup, sx, h + 1.68, sz, idx, 1.15);
  });

  // Soft radial spark sprite for fireworks
  const fwCanvas = document.createElement('canvas');
  fwCanvas.width = 64;
  fwCanvas.height = 64;
  const fctx = fwCanvas.getContext('2d')!;
  const fgrad = fctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  fgrad.addColorStop(0, 'rgba(255,255,255,1)');
  fgrad.addColorStop(0.35, 'rgba(255,220,160,0.88)');
  fgrad.addColorStop(1, 'rgba(255,150,50,0)');
  fctx.fillStyle = fgrad;
  fctx.fillRect(0, 0, 64, 64);
  const fwSprite = track(new THREE.CanvasTexture(fwCanvas));
  fwSprite.colorSpace = THREE.SRGBColorSpace;

  // 6 Lush Staggered Fireworks Bursting High Above the Wide Skyline
  const fireworkBursts: FireworkBurst[] = [];
  const fwSpecs: Array<{ pos: [number, number, number]; c1: number; c2: number; phase: number; period: number }> = [
    { pos: [-10.5, 13.8, -24.5], c1: 0xffd166, c2: 0xff4d6d, phase: 0.0, period: 3.1 },
    { pos: [9.8, 14.4, -25.0], c1: 0x00e5ff, c2: 0xffe066, phase: 0.55, period: 3.4 },
    { pos: [-1.2, 15.8, -26.2], c1: 0xff2e93, c2: 0xfff3b0, phase: 1.15, period: 3.7 },
    { pos: [16.5, 12.8, -23.5], c1: 0x22ff66, c2: 0xffd166, phase: 1.8, period: 3.3 },
    { pos: [-16.8, 13.0, -23.8], c1: 0xff9f1c, c2: 0xff4d6d, phase: 2.35, period: 3.2 },
    { pos: [3.6, 13.6, -24.5], c1: 0xffe066, c2: 0x38bdf8, phase: 2.8, period: 3.5 },
  ];

  fwSpecs.forEach((spec) => {
    const pCount = 130;
    const positions = new Float32Array(pCount * 3);
    const colors = new Float32Array(pCount * 3);
    const dirs = new Float32Array(pCount * 3);
    const speeds = new Float32Array(pCount);

    for (let i = 0; i < pCount; i++) {
      const y = 1 - (i / (pCount - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = i * 2.39996323;
      const dx = Math.cos(theta) * radiusAtY;
      const dz = Math.sin(theta) * radiusAtY;
      dirs[i * 3] = dx;
      dirs[i * 3 + 1] = y;
      dirs[i * 3 + 2] = dz;
      speeds[i] = 2.8 + (i % 7) * 0.45;
    }

    const geo = track(new THREE.BufferGeometry());
    const posAttr = new THREE.BufferAttribute(positions, 3);
    const colAttr = new THREE.BufferAttribute(colors, 3);
    geo.setAttribute('position', posAttr);
    geo.setAttribute('color', colAttr);

    const mat = track(
      new THREE.PointsMaterial({
        size: 0.5,
        map: fwSprite,
        vertexColors: true,
        transparent: true,
        opacity: 0.96,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );

    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    fireworksGroup.add(pts);

    fireworkBursts.push({
      points: pts,
      posAttr,
      colAttr,
      dirs,
      speeds,
      origin: new THREE.Vector3(spec.pos[0], spec.pos[1], spec.pos[2]),
      baseColor: new THREE.Color(spec.c1),
      secColor: new THREE.Color(spec.c2),
      phaseOffset: spec.phase,
      period: spec.period,
      particleCount: pCount,
    });
  });

  // Warm Cozy Golden Tungsten Lights + Fairground Glow Illuminating Market, Houses & Plaza
  const fireworksGlow = new THREE.PointLight(0xffcf75, 3.6, 36, 1.0);
  fireworksGlow.position.set(0, 10.2, -18.0);
  const warmMarketLightL = new THREE.PointLight(0xffae4d, 3.4, 28, 1.05);
  warmMarketLightL.position.set(-12.5, 4.6, -2.5);
  const warmMarketLightR = new THREE.PointLight(0xffb454, 3.4, 28, 1.05);
  warmMarketLightR.position.set(12.5, 4.6, -2.5);
  const cozyStreetLight = new THREE.PointLight(0xffb85c, 3.2, 26, 1.05);
  cozyStreetLight.position.set(0, 5.2, 9.2);
  const farStreetLight = new THREE.PointLight(0xffa94d, 3.0, 26, 1.05);
  farStreetLight.position.set(0, 5.2, 18.4);
  fireworksGroup.add(fireworksGlow, warmMarketLightL, warmMarketLightR, cozyStreetLight, farStreetLight);

  const fwBunny = buildFawn(-4.15, -0.55, 0.85);
  const fwPenguin = buildPenguin(2.15, 3.45, -0.3, true);
  fireworksGroup.add(fwBunny.fawnGroup, fwPenguin.group);

  function setSceneTheme(theme: SceneThemeId): void {
    villageGroup.visible = theme === 'village';
    northpoleGroup.visible = theme === 'northpole';
    fireworksGroup.visible = theme === 'fireworks';
  }

  const _fwCol = new THREE.Color();
  const _coasterPos = new THREE.Vector3();
  const _coasterNext = new THREE.Vector3();

  // =========================================================================
  // ANIMATION UPDATE (Zero GC Allocations)
  // =========================================================================
  function update(deltaSec: number, elapsedSec: number, animateMotion: boolean): void {
    if (!animateMotion) return;

    // Shared flying Santa sleigh gliding high above and behind the grand 7.5m tree
    const sweepProgress = (elapsedSec * 0.085) % 1;
    const sx = -18 + sweepProgress * 36;
    const sy = 7.4 + Math.sin(sweepProgress * Math.PI) * 2.1 + Math.sin(elapsedSec * 2.1) * 0.18;
    const sz = -12.8 - Math.sin(sweepProgress * Math.PI) * 2.8;
    sleighRig.position.set(sx, sy, sz);

    const nextP = sweepProgress + 0.015;
    const nx = -18 + nextP * 36;
    const ny = 7.4 + Math.sin(nextP * Math.PI) * 2.1 + Math.sin((elapsedSec + 0.15) * 2.1) * 0.18;
    const nz = -12.8 - Math.sin(nextP * Math.PI) * 2.8;
    sleighRig.lookAt(nx, ny, nz);
    sleighRig.rotateZ(-0.12);

    santaWaveArm.rotation.z = Math.sin(elapsedSec * 5.2) * 0.34;
    skyReindeer.forEach((deer, idx) => {
      deer.position.y = (idx === 2 ? 0.28 : 0.22) + Math.sin(elapsedSec * 6.5 + idx * 1.4) * 0.09;
      deer.rotation.x = Math.sin(elapsedSec * 6.5 + idx * 1.4) * 0.09;
    });

    const step = Math.min(deltaSec, 0.05);
    for (let i = 0; i < sparkles.length; i++) {
      const sp = sparkles[i];
      sp.age += step;
      if (sp.age >= 1.2) {
        sp.age = 0;
        sp.mesh.position.set(
          sx - 0.55 + (Math.random() - 0.5) * 0.35,
          sy + 0.22 + (Math.random() - 0.5) * 0.25,
          sz + (Math.random() - 0.5) * 0.35,
        );
        sp.vx = -0.6 - Math.random() * 0.4;
        sp.vy = (Math.random() - 0.5) * 0.28;
        sp.vz = (Math.random() - 0.5) * 0.25;
        sp.mesh.visible = sweepProgress > 0.03 && sweepProgress < 0.97;
      }
      if (sp.mesh.visible) {
        sp.mesh.position.x += sp.vx * step;
        sp.mesh.position.y += sp.vy * step;
        sp.mesh.position.z += sp.vz * step;
        sp.mesh.rotation.y += step * 3;
        const fade = Math.max(0, 1 - sp.age / 1.2);
        sp.mesh.scale.setScalar(0.35 + fade * 0.9);
        (sp.mesh.material as THREE.MeshBasicMaterial).opacity = fade * 0.9;
      }
    }

    // Shared Standing Santa wave
    gsWavePivot.rotation.z = Math.sin(elapsedSec * 4.2) * 0.35;
    groundSanta.rotation.z = Math.sin(elapsedSec * 1.6) * 0.03;

    // Scene 1: Vast Christmas Village animations
    if (villageGroup.visible) {
      villageWorld.update(elapsedSec, animateMotion);
      villageFawn.headPivot.rotation.x = 0.08 + Math.sin(elapsedSec * 1.8) * 0.14;
      villageFawn.tail.rotation.y = Math.sin(elapsedSec * 8) * 0.25;
      villagePenguin.group.rotation.z = Math.sin(elapsedSec * 3.8) * 0.14;
      villagePenguin.group.position.y = 0.02 + Math.abs(Math.sin(elapsedSec * 3.8)) * 0.04;
      villagePenguin.flipL.rotation.z = 0.45 + Math.sin(elapsedSec * 7.6) * 0.28;
      villagePenguin.flipR.rotation.z = -0.45 - Math.sin(elapsedSec * 7.6) * 0.28;
      const hopCycle = Math.max(0, Math.sin(elapsedSec * 3.1));
      bunnyGroup.position.y = 0.02 + hopCycle * hopCycle * 0.22;
      bunnyGroup.rotation.x = -hopCycle * 0.16;
      earL.rotation.x = Math.sin(elapsedSec * 6.2) * 0.14;
      earR.rotation.x = Math.sin(elapsedSec * 6.2 + 0.4) * 0.14;
    }

    // Scene 2: North Pole Llamas & Reindeer
    if (northpoleGroup.visible) {
      llamaL.neckPivot.rotation.x = Math.sin(elapsedSec * 2.2) * 0.12;
      llamaL.llama.position.y = 0.02 + Math.abs(Math.sin(elapsedSec * 2.5)) * 0.05;
      llamaR.neckPivot.rotation.x = Math.sin(elapsedSec * 2.2 + 1.2) * 0.12;
      llamaR.llama.position.y = 0.02 + Math.abs(Math.sin(elapsedSec * 2.5 + 1.2)) * 0.05;
      npFawn.headPivot.rotation.x = 0.08 + Math.sin(elapsedSec * 2.0) * 0.15;
      npFawn.tail.rotation.y = Math.sin(elapsedSec * 8) * 0.25;
    }

    // Scene 3: Winter Carnival Fairground Rides + Blink-Blink Lights + Fireworks
    if (fireworksGroup.visible) {
      // Ferris wheel slow majestic spin + upright gondolas
      const wheelAngle = elapsedSec * 0.26;
      ferrisWheelPivot.rotation.z = wheelAngle;
      for (let g = 0; g < ferrisGondolas.length; g++) {
        ferrisGondolas[g].rotation.z = -wheelAngle;
      }

      // Roller coaster train speeding continuously along spline
      for (let c = 0; c < coasterCars.length; c++) {
        const t = (elapsedSec * 0.22 - c * 0.028 + 10) % 1;
        const tNext = (t + 0.015) % 1;
        coasterCurve.getPointAt(t, _coasterPos);
        coasterCurve.getPointAt(tNext, _coasterNext);
        coasterCars[c].position.copy(_coasterPos);
        coasterCars[c].position.y += 0.14;
        coasterCars[c].lookAt(coasterGroup.position.x + _coasterNext.x, coasterGroup.position.y + _coasterNext.y + 0.14, coasterGroup.position.z + _coasterNext.z);
      }

      // Drop tower rising & exhilarating plunge
      const dropPhase = (elapsedSec * 0.32) % 1;
      const dropHeight = dropPhase < 0.65 ? (dropPhase / 0.65) * 6.4 : 6.4 * Math.pow(1 - (dropPhase - 0.65) / 0.35, 2.2);
      dropCarriage.position.y = 1.2 + dropHeight;

      // Star Flyer rotating crown & Market Carousels
      starFlyerSpin.rotation.y = elapsedSec * 1.35;
      for (let mc = 0; mc < marketCarousels.length; mc++) {
        marketCarousels[mc].rotation.y = elapsedSec * (mc === 0 ? 0.72 : -0.82);
      }

      // Gliding Christmas Streetcars along the wide rear boulevard
      tramA.position.x = -26 + ((elapsedSec * 2.4) % 52);
      tramB.position.x = 26 - ((elapsedSec * 2.8 + 14) % 52);

      // Blink-Blink chasing carnival bulbs!
      for (let b = 0; b < blinkNodes.length; b++) {
        const node = blinkNodes[b];
        const pulse = Math.sin(elapsedSec * 8.5 - node.phase * 0.85);
        const on = pulse > -0.15;
        node.mat.emissive.copy(pulse > 0.35 ? node.colorA : node.colorB);
        node.mat.emissiveIntensity = on ? 2.65 : 0.45;
      }

      // Live Fireworks Bursts
      let flashSum = 0;
      for (let f = 0; f < fireworkBursts.length; f++) {
        const fw = fireworkBursts[f];
        const cycle = ((elapsedSec + fw.phaseOffset) % fw.period) / fw.period;
        const posArr = fw.posAttr.array as Float32Array;
        const colArr = fw.colAttr.array as Float32Array;
        const mat = fw.points.material as THREE.PointsMaterial;

        if (cycle < 0.2) {
          const rise = cycle / 0.2;
          const ry = 0.5 + rise * (fw.origin.y - 0.5);
          for (let i = 0; i < fw.particleCount; i++) {
            const idx = i * 3;
            const trail = (i / fw.particleCount) * 0.7;
            posArr[idx] = fw.origin.x + Math.sin(rise * 12 + i) * 0.05;
            posArr[idx + 1] = ry - trail;
            posArr[idx + 2] = fw.origin.z;
            colArr[idx] = 1;
            colArr[idx + 1] = 0.92;
            colArr[idx + 2] = 0.65;
          }
          mat.opacity = 0.88;
        } else {
          const burstT = (cycle - 0.2) / 0.8;
          const easeOut = 1 - Math.pow(1 - burstT, 2.3);
          const gravityDrop = burstT * burstT * 2.15;
          const fade = Math.max(0, 1 - Math.pow(burstT, 1.6));
          flashSum += Math.max(0, 1 - burstT * 3.5);

          for (let i = 0; i < fw.particleCount; i++) {
            const idx = i * 3;
            const dist = fw.speeds[i] * easeOut;
            posArr[idx] = fw.origin.x + fw.dirs[idx] * dist;
            posArr[idx + 1] = fw.origin.y + fw.dirs[idx + 1] * dist - gravityDrop;
            posArr[idx + 2] = fw.origin.z + fw.dirs[idx + 2] * dist;

            _fwCol.copy(i % 2 === 0 ? fw.baseColor : fw.secColor).multiplyScalar(fade);
            colArr[idx] = _fwCol.r;
            colArr[idx + 1] = _fwCol.g;
            colArr[idx + 2] = _fwCol.b;
          }
          mat.opacity = fade * 0.96;
        }
        fw.posAttr.needsUpdate = true;
        fw.colAttr.needsUpdate = true;
      }
      fireworksGlow.intensity = 3.2 + flashSum * 2.4;
      warmMarketLightL.intensity = 3.2 + Math.sin(elapsedSec * 4.5) * 0.35;
      warmMarketLightR.intensity = 3.2 + Math.cos(elapsedSec * 4.5) * 0.35;
      fwBunny.headPivot.rotation.x = 0.08 + Math.sin(elapsedSec * 2.1) * 0.14;
      fwPenguin.group.rotation.z = Math.sin(elapsedSec * 4.0) * 0.14;
      fwPenguin.flipL.rotation.z = 0.45 + Math.sin(elapsedSec * 7.2) * 0.28;
      fwPenguin.flipR.rotation.z = -0.45 - Math.sin(elapsedSec * 7.2) * 0.28;
    }
  }

  function setVisitedHouses(visitedIds: Set<string>): void {
    villageWorld.setVisitedIds(visitedIds);
    for (let i = 0; i < interactiveHouses.length; i++) {
      const h = interactiveHouses[i];
      if (h.info.sceneTheme === 'fireworks') {
        if (visitedIds.has(h.info.id)) {
          h.beaconMat.color.setHex(0x6ee7b7);
          h.beaconMat.emissive.setHex(0x10b981);
          h.beaconMat.emissiveIntensity = 1.5;
        } else {
          h.beaconMat.color.setHex(0xffe066);
          h.beaconMat.emissive.setHex(0xffb703);
          h.beaconMat.emissiveIntensity = 2.1;
        }
      }
    }
  }

  return {
    interactiveHouses,
    setVisitedHouses,
    setSceneTheme,
    update,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
