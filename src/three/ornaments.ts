import * as THREE from 'three';

export interface OrnamentSharedAssets {
  capGeo: THREE.CylinderGeometry;
  ringGeo: THREE.TorusGeometry;
  sphereGeo: THREE.SphereGeometry;
  bandGeo: THREE.TorusGeometry;
  // Gingerbread geometries
  gbHeadGeo: THREE.SphereGeometry;
  gbTorsoGeo: THREE.CapsuleGeometry;
  gbLimbGeo: THREE.CapsuleGeometry;
  gbDotGeo: THREE.SphereGeometry;
  // Snowman geometries
  smBodyGeo: THREE.SphereGeometry;
  smHeadGeo: THREE.SphereGeometry;
  smScarfGeo: THREE.TorusGeometry;
  smNoseGeo: THREE.ConeGeometry;
  smBrimGeo: THREE.CylinderGeometry;
  smHatGeo: THREE.CylinderGeometry;
  // Stocking geometries
  stLegGeo: THREE.CapsuleGeometry;
  stFootGeo: THREE.CapsuleGeometry;
  stCuffGeo: THREE.CylinderGeometry;
  // Gift, Bell, Star, Cane
  giftBoxGeo: THREE.BoxGeometry;
  giftRibbonA: THREE.BoxGeometry;
  giftRibbonB: THREE.BoxGeometry;
  bellGeo: THREE.LatheGeometry;
  clapperGeo: THREE.SphereGeometry;
  starGeo: THREE.ExtrudeGeometry;
  caneMeshes: { geo: THREE.TubeGeometry; mat: THREE.MeshPhysicalMaterial }[];
  // Materials
  goldHardwareMat: THREE.MeshStandardMaterial;
  silverHardwareMat: THREE.MeshStandardMaterial;
  ribbonGoldMat: THREE.MeshStandardMaterial;
  redVelvetMat: THREE.MeshStandardMaterial;
  rubyBallMat: THREE.MeshPhysicalMaterial;
  gingerCookieMat: THREE.MeshStandardMaterial;
  icingWhiteMat: THREE.MeshStandardMaterial;
  mintGreenMat: THREE.MeshStandardMaterial;
  snowWhiteMat: THREE.MeshStandardMaterial;
  darkCoalMat: THREE.MeshStandardMaterial;
  carrotOrangeMat: THREE.MeshStandardMaterial;
  giftBodyMat: THREE.MeshStandardMaterial;
  bellBrassMat: THREE.MeshPhysicalMaterial;
  starCrystalMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createOrnamentAssets(): OrnamentSharedAssets {
  const capGeo = new THREE.CylinderGeometry(0.042, 0.054, 0.048, 12);
  const ringGeo = new THREE.TorusGeometry(0.032, 0.008, 8, 18);
  const sphereGeo = new THREE.SphereGeometry(0.175, 24, 20);
  const bandGeo = new THREE.TorusGeometry(0.176, 0.012, 8, 28);

  // Cute Gingerbread Man parts
  const gbHeadGeo = new THREE.SphereGeometry(0.088, 16, 14);
  const gbTorsoGeo = new THREE.CapsuleGeometry(0.072, 0.1, 6, 12);
  const gbLimbGeo = new THREE.CapsuleGeometry(0.03, 0.08, 4, 8);
  const gbDotGeo = new THREE.SphereGeometry(0.016, 8, 8);

  // Cute Mini Snowman parts
  const smBodyGeo = new THREE.SphereGeometry(0.125, 18, 14);
  const smHeadGeo = new THREE.SphereGeometry(0.088, 18, 14);
  const smScarfGeo = new THREE.TorusGeometry(0.082, 0.022, 8, 18);
  const smNoseGeo = new THREE.ConeGeometry(0.018, 0.075, 8);
  const smBrimGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.018, 14);
  const smHatGeo = new THREE.CylinderGeometry(0.062, 0.068, 0.095, 14);

  // Cozy Stocking parts
  const stLegGeo = new THREE.CapsuleGeometry(0.072, 0.17, 8, 14);
  const stFootGeo = new THREE.CapsuleGeometry(0.068, 0.11, 8, 14);
  const stCuffGeo = new THREE.CylinderGeometry(0.084, 0.084, 0.072, 16);

  // Gift, Bell, Star
  const giftBoxGeo = new THREE.BoxGeometry(0.24, 0.24, 0.24);
  const giftRibbonA = new THREE.BoxGeometry(0.252, 0.252, 0.05);
  const giftRibbonB = new THREE.BoxGeometry(0.05, 0.252, 0.252);

  const bellPoints = [
    new THREE.Vector2(0.001, 0.14),
    new THREE.Vector2(0.048, 0.135),
    new THREE.Vector2(0.088, 0.105),
    new THREE.Vector2(0.105, 0.04),
    new THREE.Vector2(0.124, -0.045),
    new THREE.Vector2(0.16, -0.105),
    new THREE.Vector2(0.17, -0.12),
    new THREE.Vector2(0.145, -0.125),
    new THREE.Vector2(0.118, -0.075),
  ];
  const bellGeo = new THREE.LatheGeometry(bellPoints, 24);
  const clapperGeo = new THREE.SphereGeometry(0.038, 12, 10);

  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.19 : 0.082;
    const angle = Math.PI / 2 + (i * Math.PI) / 5;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();
  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  starGeo.center();

  // Materials
  const goldHardwareMat = new THREE.MeshStandardMaterial({
    color: 0xf6cc46,
    metalness: 0.9,
    roughness: 0.2,
  });
  const silverHardwareMat = new THREE.MeshStandardMaterial({
    color: 0xeaf0f4,
    metalness: 0.9,
    roughness: 0.18,
  });
  const ribbonGoldMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    metalness: 0.5,
    roughness: 0.25,
  });
  const redVelvetMat = new THREE.MeshStandardMaterial({
    color: 0xe63946,
    metalness: 0.05,
    roughness: 0.78,
  });
  const rubyBallMat = new THREE.MeshPhysicalMaterial({
    color: 0xe63946,
    metalness: 0.35,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const gingerCookieMat = new THREE.MeshStandardMaterial({
    color: 0xc97b36,
    roughness: 0.82,
    metalness: 0.02,
  });
  const icingWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xfffcf5,
    roughness: 0.35,
    metalness: 0.02,
  });
  const mintGreenMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    roughness: 0.4,
    metalness: 0.1,
  });
  const snowWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.85,
    metalness: 0.02,
  });
  const darkCoalMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.55,
  });
  const carrotOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.5,
  });
  const giftBodyMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    metalness: 0.06,
    roughness: 0.65,
  });
  const bellBrassMat = new THREE.MeshPhysicalMaterial({
    color: 0xfbbf24,
    metalness: 0.92,
    roughness: 0.18,
    clearcoat: 0.4,
  });
  const starCrystalMat = new THREE.MeshStandardMaterial({
    color: 0xffe478,
    emissive: 0xffb300,
    emissiveIntensity: 0.85,
    metalness: 0.5,
    roughness: 0.16,
  });

  // Candy cane segments
  const canePoints: THREE.Vector3[] = [];
  for (let a = 0; a <= 10; a++) {
    canePoints.push(new THREE.Vector3(0, -0.22 + a * 0.036, 0));
  }
  for (let b = 1; b <= 8; b++) {
    const th = (b / 8) * Math.PI;
    canePoints.push(new THREE.Vector3(0.088 - 0.088 * Math.cos(th), 0.14 + 0.088 * Math.sin(th), 0));
  }
  const caneCurve = new THREE.CatmullRomCurve3(canePoints);
  const caneRedMat = new THREE.MeshPhysicalMaterial({
    color: 0xe63946,
    roughness: 0.2,
    metalness: 0.08,
    clearcoat: 0.9,
  });
  const caneWhiteMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.22,
    metalness: 0.05,
    clearcoat: 0.85,
  });
  const caneMeshes: { geo: THREE.TubeGeometry; mat: THREE.MeshPhysicalMaterial }[] = [];
  for (let s = 0; s < 10; s++) {
    const segPts: THREE.Vector3[] = [];
    for (let q = 0; q <= 5; q++) {
      segPts.push(caneCurve.getPoint((s + q / 5) / 10));
    }
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(segPts), 8, 0.038, 8, false);
    caneMeshes.push({ geo, mat: s % 2 === 0 ? caneRedMat : caneWhiteMat });
  }

  return {
    capGeo,
    ringGeo,
    sphereGeo,
    bandGeo,
    gbHeadGeo,
    gbTorsoGeo,
    gbLimbGeo,
    gbDotGeo,
    smBodyGeo,
    smHeadGeo,
    smScarfGeo,
    smNoseGeo,
    smBrimGeo,
    smHatGeo,
    stLegGeo,
    stFootGeo,
    stCuffGeo,
    giftBoxGeo,
    giftRibbonA,
    giftRibbonB,
    bellGeo,
    clapperGeo,
    starGeo,
    caneMeshes,
    goldHardwareMat,
    silverHardwareMat,
    ribbonGoldMat,
    redVelvetMat,
    rubyBallMat,
    gingerCookieMat,
    icingWhiteMat,
    mintGreenMat,
    snowWhiteMat,
    darkCoalMat,
    carrotOrangeMat,
    giftBodyMat,
    bellBrassMat,
    starCrystalMat,
    dispose: () => {
      capGeo.dispose();
      ringGeo.dispose();
      sphereGeo.dispose();
      bandGeo.dispose();
      gbHeadGeo.dispose();
      gbTorsoGeo.dispose();
      gbLimbGeo.dispose();
      gbDotGeo.dispose();
      smBodyGeo.dispose();
      smHeadGeo.dispose();
      smScarfGeo.dispose();
      smNoseGeo.dispose();
      smBrimGeo.dispose();
      smHatGeo.dispose();
      stLegGeo.dispose();
      stFootGeo.dispose();
      stCuffGeo.dispose();
      giftBoxGeo.dispose();
      giftRibbonA.dispose();
      giftRibbonB.dispose();
      bellGeo.dispose();
      clapperGeo.dispose();
      starGeo.dispose();
      caneMeshes.forEach((c) => c.geo.dispose());
      goldHardwareMat.dispose();
      silverHardwareMat.dispose();
      ribbonGoldMat.dispose();
      redVelvetMat.dispose();
      rubyBallMat.dispose();
      gingerCookieMat.dispose();
      icingWhiteMat.dispose();
      mintGreenMat.dispose();
      snowWhiteMat.dispose();
      darkCoalMat.dispose();
      carrotOrangeMat.dispose();
      giftBodyMat.dispose();
      bellBrassMat.dispose();
      starCrystalMat.dispose();
      caneRedMat.dispose();
      caneWhiteMat.dispose();
    },
  };
}

function addHangerCap(group: THREE.Group, assets: OrnamentSharedAssets, yOffset: number, useSilver = false): void {
  const hwMat = useSilver ? assets.silverHardwareMat : assets.goldHardwareMat;
  const cap = new THREE.Mesh(assets.capGeo, hwMat);
  cap.position.y = yOffset;
  group.add(cap);

  const ring = new THREE.Mesh(assets.ringGeo, hwMat);
  ring.position.y = yOffset + 0.042;
  group.add(ring);
}

export function buildOrnamentGroup(
  kind: number,
  x: number,
  y: number,
  z: number,
  wishIndex: number,
  wishId: string,
  assets: OrnamentSharedAssets,
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.userData.wishIndex = wishIndex;
  group.userData.wishId = wishId;
  group.userData.phase = (x * 3.1 + y * 1.7 + z * 2.3) % (Math.PI * 2);
  group.rotation.y = Math.atan2(x, z);

  switch (kind) {
    case 0: {
      // Ruby Bauble with gold band & cute bow
      const ball = new THREE.Mesh(assets.sphereGeo, assets.rubyBallMat);
      ball.castShadow = true;
      group.add(ball);

      const band = new THREE.Mesh(assets.bandGeo, assets.goldHardwareMat);
      band.rotation.x = Math.PI / 2;
      group.add(band);

      const bowL = new THREE.Mesh(assets.ringGeo, assets.ribbonGoldMat);
      bowL.position.set(-0.036, 0.2, 0);
      bowL.rotation.z = 0.5;
      const bowR = new THREE.Mesh(assets.ringGeo, assets.ribbonGoldMat);
      bowR.position.set(0.036, 0.2, 0);
      bowR.rotation.z = -0.5;
      group.add(bowL, bowR);
      addHangerCap(group, assets, 0.175);
      break;
    }
    case 1: {
      // Cute Gingerbread Man
      const head = new THREE.Mesh(assets.gbHeadGeo, assets.gingerCookieMat);
      head.position.y = 0.11;
      head.scale.set(1, 0.95, 0.55);
      head.castShadow = true;

      const torso = new THREE.Mesh(assets.gbTorsoGeo, assets.gingerCookieMat);
      torso.position.y = -0.02;
      torso.scale.set(1, 1, 0.55);
      torso.castShadow = true;

      const armL = new THREE.Mesh(assets.gbLimbGeo, assets.gingerCookieMat);
      armL.position.set(-0.1, 0.02, 0);
      armL.rotation.z = 1.15;
      armL.scale.set(1, 1, 0.6);

      const armR = new THREE.Mesh(assets.gbLimbGeo, assets.gingerCookieMat);
      armR.position.set(0.1, 0.02, 0);
      armR.rotation.z = -1.15;
      armR.scale.set(1, 1, 0.6);

      const legL = new THREE.Mesh(assets.gbLimbGeo, assets.gingerCookieMat);
      legL.position.set(-0.045, -0.14, 0);
      legL.rotation.z = -0.18;
      legL.scale.set(1, 1, 0.6);

      const legR = new THREE.Mesh(assets.gbLimbGeo, assets.gingerCookieMat);
      legR.position.set(0.045, -0.14, 0);
      legR.rotation.z = 0.18;
      legR.scale.set(1, 1, 0.6);

      const eyeL = new THREE.Mesh(assets.gbDotGeo, assets.icingWhiteMat);
      eyeL.position.set(-0.028, 0.125, 0.044);
      const eyeR = new THREE.Mesh(assets.gbDotGeo, assets.icingWhiteMat);
      eyeR.position.set(0.028, 0.125, 0.044);

      const btn1 = new THREE.Mesh(assets.gbDotGeo, assets.icingWhiteMat);
      btn1.position.set(0, 0.015, 0.042);
      const btn2 = new THREE.Mesh(assets.gbDotGeo, assets.mintGreenMat);
      btn2.position.set(0, -0.035, 0.042);

      const bowtie = new THREE.Mesh(assets.gbDotGeo, assets.redVelvetMat);
      bowtie.scale.set(1.8, 1.0, 0.9);
      bowtie.position.set(0, 0.045, 0.043);

      group.add(head, torso, armL, armR, legL, legR, eyeL, eyeR, btn1, btn2, bowtie);
      addHangerCap(group, assets, 0.19);
      break;
    }
    case 2: {
      // Cute Mini Snowman Ornament
      const body = new THREE.Mesh(assets.smBodyGeo, assets.snowWhiteMat);
      body.position.y = -0.06;
      body.castShadow = true;

      const head = new THREE.Mesh(assets.smHeadGeo, assets.snowWhiteMat);
      head.position.y = 0.105;
      head.castShadow = true;

      const scarf = new THREE.Mesh(assets.smScarfGeo, assets.redVelvetMat);
      scarf.position.y = 0.03;
      scarf.rotation.x = Math.PI / 2;

      const nose = new THREE.Mesh(assets.smNoseGeo, assets.carrotOrangeMat);
      nose.position.set(0, 0.1, 0.095);
      nose.rotation.x = Math.PI / 2;

      const eyeL = new THREE.Mesh(assets.gbDotGeo, assets.darkCoalMat);
      eyeL.scale.setScalar(0.7);
      eyeL.position.set(-0.03, 0.128, 0.078);
      const eyeR = new THREE.Mesh(assets.gbDotGeo, assets.darkCoalMat);
      eyeR.scale.setScalar(0.7);
      eyeR.position.set(0.03, 0.128, 0.078);

      const brim = new THREE.Mesh(assets.smBrimGeo, assets.darkCoalMat);
      brim.position.y = 0.185;
      const hat = new THREE.Mesh(assets.smHatGeo, assets.darkCoalMat);
      hat.position.y = 0.235;

      group.add(body, head, scarf, nose, eyeL, eyeR, brim, hat);
      addHangerCap(group, assets, 0.275, true);
      break;
    }
    case 3: {
      // Cozy Christmas Stocking
      const leg = new THREE.Mesh(assets.stLegGeo, assets.redVelvetMat);
      leg.position.y = 0.03;
      leg.castShadow = true;

      const foot = new THREE.Mesh(assets.stFootGeo, assets.redVelvetMat);
      foot.position.set(0.065, -0.09, 0);
      foot.rotation.z = Math.PI / 2.2;
      foot.castShadow = true;

      const cuff = new THREE.Mesh(assets.stCuffGeo, assets.snowWhiteMat);
      cuff.position.y = 0.145;

      const ring = new THREE.Mesh(assets.ringGeo, assets.goldHardwareMat);
      ring.position.set(-0.04, 0.205, 0);

      group.add(leg, foot, cuff, ring);
      break;
    }
    case 4: {
      // Gift Box with 4-loop Ribbon Bow
      const box = new THREE.Mesh(assets.giftBoxGeo, assets.giftBodyMat);
      box.castShadow = true;
      group.add(box);

      const ribA = new THREE.Mesh(assets.giftRibbonA, assets.ribbonGoldMat);
      const ribB = new THREE.Mesh(assets.giftRibbonB, assets.ribbonGoldMat);
      group.add(ribA, ribB);

      const bowL = new THREE.Mesh(assets.ringGeo, assets.ribbonGoldMat);
      bowL.position.set(-0.035, 0.145, 0);
      bowL.rotation.z = 0.45;
      const bowR = new THREE.Mesh(assets.ringGeo, assets.ribbonGoldMat);
      bowR.position.set(0.035, 0.145, 0);
      bowR.rotation.z = -0.45;
      group.add(bowL, bowR);
      break;
    }
    case 5: {
      // Golden Bell with Velvet Red Bow
      const bell = new THREE.Mesh(assets.bellGeo, assets.bellBrassMat);
      bell.castShadow = true;
      group.add(bell);

      const clapper = new THREE.Mesh(assets.clapperGeo, assets.silverHardwareMat);
      clapper.position.y = -0.105;
      group.add(clapper);

      const bowL = new THREE.Mesh(assets.ringGeo, assets.redVelvetMat);
      bowL.position.set(-0.034, 0.155, 0);
      bowL.rotation.z = 0.5;
      const bowR = new THREE.Mesh(assets.ringGeo, assets.redVelvetMat);
      bowR.position.set(0.034, 0.155, 0);
      bowR.rotation.z = -0.5;
      group.add(bowL, bowR);
      addHangerCap(group, assets, 0.16);
      break;
    }
    case 6: {
      // Crystal Star
      const star = new THREE.Mesh(assets.starGeo, assets.starCrystalMat);
      star.castShadow = true;
      group.add(star);
      addHangerCap(group, assets, 0.195);
      break;
    }
    case 7:
    default: {
      // Peppermint Candy Cane + Green Bow
      const cane = new THREE.Group();
      assets.caneMeshes.forEach(({ geo, mat }) => {
        const seg = new THREE.Mesh(geo, mat);
        seg.castShadow = true;
        cane.add(seg);
      });
      const bow = new THREE.Mesh(assets.ringGeo, assets.mintGreenMat);
      bow.position.set(0, 0.04, 0.02);
      cane.add(bow);
      cane.scale.setScalar(1.15);
      group.add(cane);
      break;
    }
  }

  return group;
}

export function createPlacementMarker(): THREE.Group {
  const marker = new THREE.Group();
  const ringGeo = new THREE.RingGeometry(0.11, 0.16, 24);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xfde047,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);

  const dotGeo = new THREE.SphereGeometry(0.055, 14, 12);
  const dotMat = new THREE.MeshBasicMaterial({
    color: 0xfff3b0,
    transparent: true,
    opacity: 0.95,
  });
  const dot = new THREE.Mesh(dotGeo, dotMat);

  marker.add(ring, dot);
  marker.visible = false;
  return marker;
}
