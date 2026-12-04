import * as THREE from 'three';
import type { ProceduralTexturePack } from './textures';

export interface SnowSystem {
  group: THREE.Group;
  update: (deltaSec: number, elapsedSec: number, enabled: boolean) => void;
  dispose: () => void;
}

interface SnowLayer {
  points: THREE.Points;
  posAttr: THREE.BufferAttribute;
  speeds: Float32Array;
  drifts: Float32Array;
  swayAmp: number;
  windX: number;
  count: number;
  spreadX: number;
  spreadZ: number;
  maxY: number;
  geo: THREE.BufferGeometry;
  mat: THREE.PointsMaterial;
}

function createSnowLayer(
  count: number,
  spreadX: number,
  spreadZ: number,
  maxY: number,
  minSpeed: number,
  speedRange: number,
  size: number,
  opacity: number,
  swayAmp: number,
  windX: number,
  map: THREE.CanvasTexture,
  tint: number,
): SnowLayer {
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  const drifts = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * spreadX;
    positions[i * 3 + 1] = Math.random() * maxY + 0.15;
    positions[i * 3 + 2] = (Math.random() - 0.5) * spreadZ;
    speeds[i] = minSpeed + Math.random() * speedRange;
    drifts[i] = Math.random() * Math.PI * 2;
  }

  const geo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  geo.setAttribute('position', posAttr);

  const mat = new THREE.PointsMaterial({
    color: tint,
    size,
    map,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;

  return {
    points,
    posAttr,
    speeds,
    drifts,
    swayAmp,
    windX,
    count,
    spreadX,
    spreadZ,
    maxY,
    geo,
    mat,
  };
}

export function createSnowSystem(scene: THREE.Scene, textures: ProceduralTexturePack): SnowSystem {
  const group = new THREE.Group();

  // Layer 1: Dense ambient powder snowfall (1450 particles across expanded plaza & street)
  const fineLayer = createSnowLayer(
    1450,
    48,
    48,
    14.5,
    0.72,
    0.95,
    0.15,
    0.85,
    0.34,
    0.18,
    textures.snowFlakeMap,
    0xffffff,
  );

  // Layer 2: Large fluffy 6-point crystal snowflakes drifting closer & slower
  const crystalLayer = createSnowLayer(
    620,
    42,
    42,
    13.5,
    0.95,
    1.15,
    0.32,
    0.92,
    0.55,
    0.26,
    textures.crystalFlakeMap,
    0xf0f8ff,
  );

  // Layer 3: Gentle wind-swept sparkling frost motes near ground & street
  const shimmerLayer = createSnowLayer(
    320,
    28,
    28,
    8.5,
    0.45,
    0.55,
    0.21,
    0.65,
    0.65,
    0.32,
    textures.snowFlakeMap,
    0xfff6dc,
  );

  const layers = [fineLayer, crystalLayer, shimmerLayer];
  layers.forEach((l) => group.add(l.points));
  scene.add(group);

  return {
    group,
    update: (deltaSec: number, elapsedSec: number, enabled: boolean) => {
      group.visible = enabled;
      if (!enabled) return;
      const step = Math.min(deltaSec, 0.05);

      for (let li = 0; li < layers.length; li++) {
        const layer = layers[li];
        const arr = layer.posAttr.array as Float32Array;
        const halfX = layer.spreadX * 0.5;
        for (let i = 0; i < layer.count; i++) {
          const idx = i * 3;
          arr[idx + 1] -= layer.speeds[i] * step;
          arr[idx] += (layer.windX + Math.sin(elapsedSec * 0.95 + layer.drifts[i]) * layer.swayAmp) * step;
          arr[idx + 2] += Math.cos(elapsedSec * 0.8 + layer.drifts[i]) * (layer.swayAmp * 0.72) * step;

          if (arr[idx] > halfX) arr[idx] -= layer.spreadX;
          else if (arr[idx] < -halfX) arr[idx] += layer.spreadX;

          if (arr[idx + 1] < 0.05) {
            arr[idx + 1] = layer.maxY + Math.random() * 1.6;
            arr[idx] = (Math.random() - 0.5) * layer.spreadX;
            arr[idx + 2] = (Math.random() - 0.5) * layer.spreadZ;
          }
        }
        layer.posAttr.needsUpdate = true;
      }
    },
    dispose: () => {
      layers.forEach((l) => {
        l.geo.dispose();
        l.mat.dispose();
      });
    },
  };
}
