import * as THREE from 'three';

export interface ProceduralTexturePack {
  barkMap: THREE.CanvasTexture;
  pineMap: THREE.CanvasTexture;
  cobbleMap: THREE.CanvasTexture;
  candyStripeMap: THREE.CanvasTexture;
  cottageWallMap: THREE.CanvasTexture;
  skirtMap: THREE.CanvasTexture;
  skyMap: THREE.CanvasTexture;
  northpoleSkyMap: THREE.CanvasTexture;
  fireworksSkyMap: THREE.CanvasTexture;
  snowFlakeMap: THREE.CanvasTexture;
  crystalFlakeMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  glowSpriteMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeSkyGradientTexture(stops: [number, string][]): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  for (const [pos, color] of stops) {
    grad.addColorStop(pos, color);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTexturePack {
  const aniso = Math.max(1, Math.min(8, maxAnisotropy));

  // 1. Warm cinnamon-cedar bark texture
  const barkCanvas = document.createElement('canvas');
  barkCanvas.width = 256;
  barkCanvas.height = 256;
  const bctx = barkCanvas.getContext('2d')!;
  bctx.fillStyle = '#633d24';
  bctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const x = (i * 53) % 256;
    const y = (i * 97) % 256;
    const w = 2 + (i % 5);
    const h = 16 + (i % 34);
    bctx.fillStyle = i % 2 === 0 ? 'rgba(42, 22, 10, 0.35)' : 'rgba(135, 90, 56, 0.32)';
    bctx.fillRect(x, y, w, h);
  }
  const barkMap = new THREE.CanvasTexture(barkCanvas);
  barkMap.colorSpace = THREE.SRGBColorSpace;
  barkMap.wrapS = THREE.RepeatWrapping;
  barkMap.wrapT = THREE.RepeatWrapping;
  barkMap.repeat.set(2, 2);
  barkMap.anisotropy = aniso;

  // 2. Realistic deep Norway spruce pine needle texture ("cây thông thật")
  const pineCanvas = document.createElement('canvas');
  pineCanvas.width = 512;
  pineCanvas.height = 512;
  const pctx = pineCanvas.getContext('2d')!;
  pctx.fillStyle = '#0f361e';
  pctx.fillRect(0, 0, 512, 512);
  // Subtle woody twig backdrop
  for (let w = 0; w < 90; w++) {
    pctx.strokeStyle = 'rgba(58, 38, 22, 0.38)';
    pctx.lineWidth = 2.4;
    pctx.beginPath();
    const wx = (w * 67) % 512;
    const wy = (w * 113) % 512;
    pctx.moveTo(wx, wy);
    pctx.lineTo(wx + ((w % 2 === 0 ? 1 : -1) * 28), wy + 18);
    pctx.stroke();
  }
  for (let i = 0; i < 6500; i++) {
    const x = (i * 73 + (i % 17) * 19) % 512;
    const y = (i * 41 + (i % 23) * 13) % 512;
    const angle = (((i * 29) % 100) / 100) * Math.PI * 2;
    const len = 7 + (i % 11);
    const tone = i % 5;
    pctx.strokeStyle =
      tone === 0
        ? 'rgba(13, 46, 26, 0.85)'
        : tone === 1
          ? 'rgba(26, 86, 48, 0.72)'
          : tone === 2
            ? 'rgba(38, 114, 65, 0.62)'
            : tone === 3
              ? 'rgba(54, 138, 82, 0.42)'
              : 'rgba(195, 225, 208, 0.14)';
    pctx.lineWidth = 1.3;
    pctx.beginPath();
    pctx.moveTo(x, y);
    pctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    pctx.stroke();
  }
  const pineMap = new THREE.CanvasTexture(pineCanvas);
  pineMap.colorSpace = THREE.SRGBColorSpace;
  pineMap.wrapS = THREE.RepeatWrapping;
  pineMap.wrapT = THREE.RepeatWrapping;
  pineMap.repeat.set(5, 3);
  pineMap.anisotropy = aniso;

  // 2b. Procedural European Cobblestone Street & Market Plaza Texture
  const cobbleCanvas = document.createElement('canvas');
  cobbleCanvas.width = 512;
  cobbleCanvas.height = 512;
  const cbctx = cobbleCanvas.getContext('2d')!;
  cbctx.fillStyle = '#36333a';
  cbctx.fillRect(0, 0, 512, 512);
  const rows = 16;
  const cols = 10;
  const rowH = 512 / rows;
  const colW = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const xOffset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const hash = (r * 31 + (c + 2) * 17) % 100;
      const shade = 74 + (hash % 36);
      const warmShift = (hash % 18) - 6;
      cbctx.fillStyle = `rgb(${shade + 14 + warmShift}, ${shade + 7 + Math.floor(warmShift * 0.5)}, ${shade})`;
      const rx = c * colW + xOffset + 2.5;
      const ry = r * rowH + 2.5;
      const rw = colW - 5;
      const rh = rowH - 5;
      cbctx.beginPath();
      cbctx.roundRect(rx, ry, rw, rh, 6);
      cbctx.fill();
      cbctx.fillStyle = 'rgba(255, 232, 200, 0.12)';
      cbctx.fillRect(rx + 4, ry + 2, rw - 8, 3);
    }
  }
  const cobbleMap = new THREE.CanvasTexture(cobbleCanvas);
  cobbleMap.colorSpace = THREE.SRGBColorSpace;
  cobbleMap.wrapS = THREE.RepeatWrapping;
  cobbleMap.wrapT = THREE.RepeatWrapping;
  cobbleMap.repeat.set(10, 14);
  cobbleMap.anisotropy = aniso;

  // 2c. Festive Red-and-Cream Candy Cane / Market Awning Stripe Texture
  const stripeCanvas = document.createElement('canvas');
  stripeCanvas.width = 256;
  stripeCanvas.height = 256;
  const stctx = stripeCanvas.getContext('2d')!;
  stctx.fillStyle = '#fff5ea';
  stctx.fillRect(0, 0, 256, 256);
  stctx.fillStyle = '#c8192b';
  for (let i = -256; i < 512; i += 48) {
    stctx.beginPath();
    stctx.moveTo(i, 0);
    stctx.lineTo(i + 24, 0);
    stctx.lineTo(i + 24 + 256, 256);
    stctx.lineTo(i + 256, 256);
    stctx.closePath();
    stctx.fill();
  }
  const candyStripeMap = new THREE.CanvasTexture(stripeCanvas);
  candyStripeMap.colorSpace = THREE.SRGBColorSpace;
  candyStripeMap.wrapS = THREE.RepeatWrapping;
  candyStripeMap.wrapT = THREE.RepeatWrapping;
  candyStripeMap.repeat.set(2, 2);
  candyStripeMap.anisotropy = aniso;

  // 2d. Warm Half-Timbered Alpine Cottage Brick & Wood Beam Texture
  const wallCanvas = document.createElement('canvas');
  wallCanvas.width = 256;
  wallCanvas.height = 256;
  const wctx = wallCanvas.getContext('2d')!;
  wctx.fillStyle = '#e8d7c3';
  wctx.fillRect(0, 0, 256, 256);
  // Subtle plaster grain
  for (let i = 0; i < 650; i++) {
    const px = (i * 47) % 256;
    const py = (i * 83) % 256;
    wctx.fillStyle = i % 2 === 0 ? 'rgba(130, 88, 54, 0.08)' : 'rgba(255, 250, 240, 0.14)';
    wctx.fillRect(px, py, 4, 3);
  }
  // Rich dark-oak Tudor timber beams
  wctx.fillStyle = '#4f2c17';
  wctx.fillRect(0, 0, 256, 16);
  wctx.fillRect(0, 120, 256, 16);
  wctx.fillRect(0, 240, 256, 16);
  wctx.fillRect(0, 0, 16, 256);
  wctx.fillRect(120, 0, 16, 256);
  wctx.fillRect(240, 0, 16, 256);
  // Diagonal braces in upper timber panels
  wctx.strokeStyle = '#4f2c17';
  wctx.lineWidth = 12;
  wctx.beginPath();
  wctx.moveTo(14, 124);
  wctx.lineTo(124, 14);
  wctx.moveTo(242, 124);
  wctx.lineTo(132, 14);
  wctx.stroke();
  const cottageWallMap = new THREE.CanvasTexture(wallCanvas);
  cottageWallMap.colorSpace = THREE.SRGBColorSpace;
  cottageWallMap.wrapS = THREE.RepeatWrapping;
  cottageWallMap.wrapT = THREE.RepeatWrapping;
  cottageWallMap.anisotropy = aniso;

  // 3. Festive crimson & gold embroidered velvet tree skirt
  const skirtCanvas = document.createElement('canvas');
  skirtCanvas.width = 512;
  skirtCanvas.height = 512;
  const sctx = skirtCanvas.getContext('2d')!;
  const grad = sctx.createRadialGradient(256, 256, 36, 256, 256, 256);
  grad.addColorStop(0, '#a61b2b');
  grad.addColorStop(0.8, '#d62839');
  grad.addColorStop(0.9, '#f4c430');
  grad.addColorStop(1, '#fff9eb');
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 512, 512);
  sctx.strokeStyle = 'rgba(255, 224, 115, 0.65)';
  sctx.lineWidth = 2.5;
  for (let r = 0; r < 24; r++) {
    const a = (r / 24) * Math.PI * 2;
    sctx.beginPath();
    sctx.moveTo(256 + Math.cos(a) * 162, 256 + Math.sin(a) * 162);
    sctx.lineTo(256 + Math.cos(a) * 204, 256 + Math.sin(a) * 204);
    sctx.stroke();
  }
  const skirtMap = new THREE.CanvasTexture(skirtCanvas);
  skirtMap.colorSpace = THREE.SRGBColorSpace;
  skirtMap.anisotropy = aniso;

  // 4. Three distinct Christmas Sky Dome Gradients
  const skyMap = makeSkyGradientTexture([
    [0.0, '#0f1938'],
    [0.36, '#1a2a54'],
    [0.62, '#343563'],
    [0.82, '#5c4168'],
    [0.94, '#925d69'],
    [1.0, '#bd7e68'],
  ]);
  const northpoleSkyMap = makeSkyGradientTexture([
    [0.0, '#70151d'],
    [0.42, '#96212c'],
    [0.7, '#b43541'],
    [0.9, '#d66664'],
    [1.0, '#ed9f8e'],
  ]);
  const fireworksSkyMap = makeSkyGradientTexture([
    [0.0, '#0c1029'],
    [0.38, '#171c45'],
    [0.68, '#2d2856'],
    [0.88, '#5a324e'],
    [1.0, '#8d484d'],
  ]);

  // 5. Soft radial snowflake sprite
  const snowCanvas = document.createElement('canvas');
  snowCanvas.width = 64;
  snowCanvas.height = 64;
  const snctx = snowCanvas.getContext('2d')!;
  const sgrad = snctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  sgrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  sgrad.addColorStop(0.5, 'rgba(240, 249, 255, 0.92)');
  sgrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  snctx.fillStyle = sgrad;
  snctx.fillRect(0, 0, 64, 64);
  const snowFlakeMap = new THREE.CanvasTexture(snowCanvas);
  snowFlakeMap.colorSpace = THREE.SRGBColorSpace;

  // 5b. 6-point crystal snowflake sprite for large foreground flakes
  const crystalCanvas = document.createElement('canvas');
  crystalCanvas.width = 64;
  crystalCanvas.height = 64;
  const cctx = crystalCanvas.getContext('2d')!;
  const cgrad = cctx.createRadialGradient(32, 32, 1, 32, 32, 28);
  cgrad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
  cgrad.addColorStop(0.45, 'rgba(225, 242, 255, 0.65)');
  cgrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  cctx.fillStyle = cgrad;
  cctx.fillRect(0, 0, 64, 64);
  cctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  cctx.lineWidth = 2;
  cctx.lineCap = 'round';
  for (let arm = 0; arm < 6; arm++) {
    const a = (arm / 6) * Math.PI * 2;
    cctx.beginPath();
    cctx.moveTo(32, 32);
    cctx.lineTo(32 + Math.cos(a) * 22, 32 + Math.sin(a) * 22);
    cctx.stroke();
  }
  const crystalFlakeMap = new THREE.CanvasTexture(crystalCanvas);
  crystalFlakeMap.colorSpace = THREE.SRGBColorSpace;

  // 6. Soft bluish-slate contact shadow on bright snow
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const shctx = shadowCanvas.getContext('2d')!;
  const shgrad = shctx.createRadialGradient(128, 128, 22, 128, 128, 124);
  shgrad.addColorStop(0, 'rgba(26, 48, 72, 0.45)');
  shgrad.addColorStop(0.6, 'rgba(26, 48, 72, 0.16)');
  shgrad.addColorStop(1, 'rgba(26, 48, 72, 0)');
  shctx.fillStyle = shgrad;
  shctx.fillRect(0, 0, 256, 256);
  const contactShadowMap = new THREE.CanvasTexture(shadowCanvas);

  // 7. Warm golden halo sprite
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 128;
  glowCanvas.height = 128;
  const gctx = glowCanvas.getContext('2d')!;
  const ggrad = gctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  ggrad.addColorStop(0, 'rgba(255, 248, 208, 1)');
  ggrad.addColorStop(0.35, 'rgba(255, 214, 102, 0.42)');
  ggrad.addColorStop(1, 'rgba(255, 190, 80, 0)');
  gctx.fillStyle = ggrad;
  gctx.fillRect(0, 0, 128, 128);
  const glowSpriteMap = new THREE.CanvasTexture(glowCanvas);
  glowSpriteMap.colorSpace = THREE.SRGBColorSpace;

  return {
    barkMap,
    pineMap,
    cobbleMap,
    candyStripeMap,
    cottageWallMap,
    skirtMap,
    skyMap,
    northpoleSkyMap,
    fireworksSkyMap,
    snowFlakeMap,
    crystalFlakeMap,
    contactShadowMap,
    glowSpriteMap,
    dispose: () => {
      barkMap.dispose();
      pineMap.dispose();
      cobbleMap.dispose();
      candyStripeMap.dispose();
      cottageWallMap.dispose();
      skirtMap.dispose();
      skyMap.dispose();
      northpoleSkyMap.dispose();
      fireworksSkyMap.dispose();
      snowFlakeMap.dispose();
      crystalFlakeMap.dispose();
      contactShadowMap.dispose();
      glowSpriteMap.dispose();
    },
  };
}
