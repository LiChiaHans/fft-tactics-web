import * as THREE from 'three';

export type StageTheme = 'rainy_bridge' | 'crystal_canyon' | 'cathedral' | 'astral_citadel';

export type PropKind =
  | 'tree_pine'
  | 'tree_oak'
  | 'flower_yellow'
  | 'flower_blue'
  | 'grass_tuft'
  | 'rock_mossy'
  | 'lantern'
  | 'crystal_cluster';

export type WildlifeKind = 'bird' | 'butterfly' | 'frog' | 'bunny';

const backdropCache = new Map<StageTheme, string>();
const propTextureCache = new Map<PropKind, THREE.Texture>();
const wildlifeCache = new Map<WildlifeKind, [THREE.CanvasTexture, THREE.CanvasTexture]>();
const assetPropLoader = new THREE.TextureLoader();

const ASSET_PROP_PATHS: Partial<Record<PropKind, string>> = {
  tree_pine: './assets/props/prop_tree_pine.png',
  tree_oak: './assets/props/prop_tree_oak.png',
  flower_yellow: './assets/props/prop_flowers_gold.png',
  flower_blue: './assets/props/prop_flowers_blue.png',
  grass_tuft: './assets/props/prop_fern_tuft.png',
};

function makeCanvas(
  w: number,
  h: number,
  pixelated = true
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  if (pixelated) {
    ctx.imageSmoothingEnabled = false;
  }
  return { canvas, ctx };
}

export function getStageBackdropUrl(theme: StageTheme): string {
  const cached = backdropCache.get(theme);
  if (cached) return cached;

  const W = 512;
  const H = 288;
  const { canvas: src, ctx } = makeCanvas(W, H, false);

  if (theme === 'rainy_bridge') {
    // Tactics Ogre nocturnal slate-indigo sky with warm amber horizon mist
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#090e1d');
    sky.addColorStop(0.42, '#14203b');
    sky.addColorStop(0.76, '#233452');
    sky.addColorStop(1, '#121b2b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Warm silver-ivory moon & atmospheric halo
    const moonGrad = ctx.createRadialGradient(386, 66, 9, 386, 66, 78);
    moonGrad.addColorStop(0, 'rgba(254, 249, 231, 0.96)');
    moonGrad.addColorStop(0.24, 'rgba(203, 226, 247, 0.45)');
    moonGrad.addColorStop(0.6, 'rgba(116, 154, 199, 0.14)');
    moonGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = moonGrad;
    ctx.beginPath();
    ctx.arc(386, 66, 78, 0, Math.PI * 2);
    ctx.fill();

    // Distant mountain ridges
    ctx.fillStyle = '#18243e';
    ctx.beginPath();
    ctx.moveTo(0, 198);
    ctx.lineTo(74, 128);
    ctx.lineTo(155, 168);
    ctx.lineTo(244, 110);
    ctx.lineTo(335, 162);
    ctx.lineTo(430, 122);
    ctx.lineTo(W, 174);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Closer ridge + ruined gothic watchtower & distant stone bridge silhouette
    ctx.fillStyle = '#0e1629';
    ctx.beginPath();
    ctx.moveTo(0, 224);
    ctx.lineTo(95, 172);
    ctx.lineTo(124, 184);
    ctx.lineTo(131, 106); // Watchtower
    ctx.lineTo(142, 95);
    ctx.lineTo(153, 106);
    ctx.lineTo(153, 178);
    ctx.lineTo(232, 198);
    ctx.lineTo(340, 168);
    ctx.lineTo(455, 196);
    ctx.lineTo(W, 182);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Warm torchlit castle windows
    ctx.fillStyle = 'rgba(251, 191, 36, 0.9)';
    ctx.fillRect(139, 120, 6, 9);
    ctx.fillRect(139, 140, 6, 9);
    ctx.fillRect(334, 180, 5, 7);

    // Misty valley band with subtle warm-blue dusk glow
    const mist = ctx.createLinearGradient(0, 182, 0, H);
    mist.addColorStop(0, 'rgba(148, 163, 184, 0)');
    mist.addColorStop(0.55, 'rgba(148, 173, 196, 0.22)');
    mist.addColorStop(1, 'rgba(12, 19, 34, 0.78)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, 182, W, H - 182);
  } else if (theme === 'crystal_canyon') {
    // crystal_canyon: rich amethyst/indigo twilight with turquoise crystal aurora
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#140929');
    sky.addColorStop(0.45, '#2b1652');
    sky.addColorStop(0.8, '#1e2c5e');
    sky.addColorStop(1, '#0b0f26');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Aurora ribbons
    const aurora = ctx.createLinearGradient(40, 30, 470, 145);
    aurora.addColorStop(0, 'rgba(56, 189, 248, 0.0)');
    aurora.addColorStop(0.32, 'rgba(45, 212, 191, 0.36)');
    aurora.addColorStop(0.68, 'rgba(192, 132, 252, 0.34)');
    aurora.addColorStop(1, 'rgba(56, 189, 248, 0.0)');
    ctx.fillStyle = aurora;
    ctx.beginPath();
    ctx.moveTo(0, 95);
    ctx.quadraticCurveTo(160, 25, 310, 88);
    ctx.quadraticCurveTo(420, 130, W, 55);
    ctx.lineTo(W, 132);
    ctx.quadraticCurveTo(390, 175, 270, 125);
    ctx.quadraticCurveTo(140, 80, 0, 150);
    ctx.closePath();
    ctx.fill();

    // Floating crystal monolith spires
    const drawMonolith = (x: number, y: number, w: number, h: number) => {
      ctx.fillStyle = '#1b1842';
      ctx.beginPath();
      ctx.moveTo(x + w * 0.5, y);
      ctx.lineTo(x + w, y + h * 0.28);
      ctx.lineTo(x + w * 0.78, y + h);
      ctx.lineTo(x + w * 0.22, y + h);
      ctx.lineTo(x, y + h * 0.28);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(56, 189, 248, 0.82)';
      ctx.fillRect(x + w * 0.45, y + h * 0.22, Math.max(2, w * 0.1), h * 0.55);
    };

    drawMonolith(62, 74, 34, 96);
    drawMonolith(210, 52, 42, 118);
    drawMonolith(380, 68, 38, 108);

    // Canyon abyss ridges
    ctx.fillStyle = '#100f2c';
    ctx.beginPath();
    ctx.moveTo(0, 200);
    ctx.lineTo(110, 165);
    ctx.lineTo(195, 215);
    ctx.lineTo(310, 158);
    ctx.lineTo(425, 205);
    ctx.lineTo(W, 172);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Misty glowing abyss
    const abyss = ctx.createLinearGradient(0, 195, 0, H);
    abyss.addColorStop(0, 'rgba(56, 189, 248, 0)');
    abyss.addColorStop(0.6, 'rgba(56, 189, 248, 0.2)');
    abyss.addColorStop(1, 'rgba(15, 23, 42, 0.86)');
    ctx.fillStyle = abyss;
    ctx.fillRect(0, 195, W, H - 195);
  } else if (theme === 'cathedral') {
    // cathedral: stained-glass amber/crimson gothic arches, warm candle haze, towering pillars
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#140c14');
    bg.addColorStop(0.42, '#2a1622');
    bg.addColorStop(0.8, '#3b1e24');
    bg.addColorStop(1, '#160d12');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Tall stained-glass gothic arch windows
    const windowXs = [86, 256, 426];
    for (const wx of windowXs) {
      const glassGrad = ctx.createLinearGradient(wx, 28, wx, 215);
      glassGrad.addColorStop(0, 'rgba(251, 191, 36, 0.72)');
      glassGrad.addColorStop(0.45, 'rgba(220, 38, 38, 0.58)');
      glassGrad.addColorStop(1, 'rgba(124, 45, 18, 0.35)');
      ctx.fillStyle = glassGrad;
      ctx.beginPath();
      ctx.moveTo(wx - 34, 210);
      ctx.lineTo(wx - 34, 92);
      ctx.quadraticCurveTo(wx - 34, 42, wx, 26);
      ctx.quadraticCurveTo(wx + 34, 42, wx + 34, 92);
      ctx.lineTo(wx + 34, 210);
      ctx.closePath();
      ctx.fill();

      // Rose window medallion
      const rose = ctx.createRadialGradient(wx, 72, 2, wx, 72, 22);
      rose.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
      rose.addColorStop(0.6, 'rgba(245, 158, 11, 0.45)');
      rose.addColorStop(1, 'rgba(185, 28, 28, 0)');
      ctx.fillStyle = rose;
      ctx.beginPath();
      ctx.arc(wx, 72, 22, 0, Math.PI * 2);
      ctx.fill();

      // Gothic tracery mullions
      ctx.fillStyle = 'rgba(20, 12, 20, 0.75)';
      ctx.fillRect(wx - 2, 34, 4, 176);
      ctx.fillRect(wx - 34, 128, 68, 4);
    }

    // Towering stone cathedral pillars
    const pillarXs = [0, 148, 326, 476];
    for (const pxPos of pillarXs) {
      ctx.fillStyle = '#120b12';
      ctx.fillRect(pxPos, 0, 36, H);
      ctx.fillStyle = 'rgba(251, 191, 36, 0.14)';
      ctx.fillRect(pxPos + 32, 0, 4, H);
    }

    // Warm golden candle haze along floor
    const candleHaze = ctx.createLinearGradient(0, 178, 0, H);
    candleHaze.addColorStop(0, 'rgba(251, 191, 36, 0)');
    candleHaze.addColorStop(0.55, 'rgba(245, 158, 11, 0.24)');
    candleHaze.addColorStop(1, 'rgba(20, 10, 14, 0.88)');
    ctx.fillStyle = candleHaze;
    ctx.fillRect(0, 178, W, H - 178);
  } else {
    // astral_citadel: cosmic deep-indigo/magenta astral vortex, shattered golden spires, starlight glow
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#09061a');
    sky.addColorStop(0.45, '#1e1042');
    sky.addColorStop(0.78, '#3b1459');
    sky.addColorStop(1, '#0c0820');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Astral vortex core
    const vortex = ctx.createRadialGradient(256, 108, 8, 256, 108, 165);
    vortex.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
    vortex.addColorStop(0.22, 'rgba(217, 70, 239, 0.48)');
    vortex.addColorStop(0.55, 'rgba(99, 102, 241, 0.25)');
    vortex.addColorStop(1, 'rgba(15, 10, 36, 0)');
    ctx.fillStyle = vortex;
    ctx.beginPath();
    ctx.arc(256, 108, 165, 0, Math.PI * 2);
    ctx.fill();

    // Swirling astral ring bands
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(256, 108, 128, 38, -0.18, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(192, 132, 252, 0.38)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(256, 108, 92, 26, 0.24, 0, Math.PI * 2);
    ctx.stroke();

    // Shattered golden spires
    const drawSpire = (x: number, y: number, w: number, h: number) => {
      ctx.fillStyle = '#171033';
      ctx.beginPath();
      ctx.moveTo(x + w * 0.5, y);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x, y + h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(251, 191, 36, 0.65)';
      ctx.fillRect(x + w * 0.46, y + h * 0.18, Math.max(2, w * 0.08), h * 0.65);
    };

    drawSpire(48, 86, 36, 148);
    drawSpire(138, 118, 28, 124);
    drawSpire(344, 112, 30, 130);
    drawSpire(422, 80, 38, 156);

    // Abyssal starlight mist
    const mist = ctx.createLinearGradient(0, 192, 0, H);
    mist.addColorStop(0, 'rgba(192, 132, 252, 0)');
    mist.addColorStop(0.55, 'rgba(168, 85, 247, 0.22)');
    mist.addColorStop(1, 'rgba(9, 6, 26, 0.88)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, 192, W, H - 192);
  }

  // Blur pass onto final canvas
  const { canvas: dst, ctx: dstCtx } = makeCanvas(W, H, false);
  dstCtx.filter = 'blur(6px)';
  dstCtx.drawImage(src, -10, -10, W + 20, H + 20);
  dstCtx.filter = 'none';

  // Soft atmospheric bokeh orbs
  const orbColor =
    theme === 'rainy_bridge'
      ? 'rgba(253, 230, 138, 0.14)'
      : theme === 'cathedral'
      ? 'rgba(251, 191, 36, 0.20)'
      : theme === 'astral_citadel'
      ? 'rgba(232, 121, 249, 0.20)'
      : 'rgba(103, 232, 249, 0.18)';
  const orbPositions = [
    [72, 85, 18],
    [188, 134, 24],
    [295, 64, 16],
    [422, 146, 26],
    [136, 224, 20],
    [360, 212, 22],
  ];
  for (const [ox, oy, r] of orbPositions) {
    const g = dstCtx.createRadialGradient(ox, oy, 1, ox, oy, r);
    g.addColorStop(0, orbColor);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    dstCtx.fillStyle = g;
    dstCtx.beginPath();
    dstCtx.arc(ox, oy, r, 0, Math.PI * 2);
    dstCtx.fill();
  }

  const url = dst.toDataURL();
  backdropCache.set(theme, url);
  return url;
}

let glowParticleTex: THREE.CanvasTexture | null = null;

export function getSoftGlowParticleTexture(): THREE.CanvasTexture {
  if (glowParticleTex) return glowParticleTex;
  const { canvas, ctx } = makeCanvas(64, 64, false);
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.28, 'rgba(255, 250, 230, 0.85)');
  g.addColorStop(0.62, 'rgba(255, 235, 190, 0.25)');
  g.addColorStop(1, 'rgba(255, 235, 190, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  glowParticleTex = tex;
  return tex;
}

function configurePaintedPropTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function drawInkedBlob(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  fillDark: string,
  fillMid: string,
  fillHi: string
): void {
  ctx.save();
  // Dark ink contour
  ctx.fillStyle = '#120e18';
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx + 2.5, ry + 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Base watercolor shadow
  ctx.fillStyle = fillDark;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mid watercolor body shifted slightly up-left
  ctx.fillStyle = fillMid;
  ctx.beginPath();
  ctx.ellipse(cx - rx * 0.08, cy - ry * 0.12, rx * 0.86, ry * 0.82, 0, 0, Math.PI * 2);
  ctx.fill();

  // Soft muted highlight
  ctx.fillStyle = fillHi;
  ctx.beginPath();
  ctx.ellipse(cx - rx * 0.22, cy - ry * 0.26, rx * 0.48, ry * 0.42, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function getPropTexture(kind: PropKind): THREE.Texture {
  const cached = propTextureCache.get(kind);
  if (cached) return cached;

  const assetPath = ASSET_PROP_PATHS[kind];
  if (assetPath) {
    const loaded = assetPropLoader.load(assetPath);
    loaded.colorSpace = THREE.SRGBColorSpace;
    loaded.magFilter = THREE.LinearFilter;
    loaded.minFilter = THREE.LinearMipmapLinearFilter;
    propTextureCache.set(kind, loaded);
    return loaded;
  }

  const isLarge = kind === 'tree_pine' || kind === 'tree_oak' || kind === 'lantern';
  const size = isLarge ? 128 : 96;
  const { canvas, ctx } = makeCanvas(size, size, false);

  switch (kind) {
    case 'tree_pine': {
      // Painterly muted gothic cypress/pine (Akihiko Yoshida palette)
      // Gnarled trunk with ink outline
      ctx.fillStyle = '#120e18';
      ctx.beginPath();
      ctx.moveTo(56, 122);
      ctx.lineTo(59, 86);
      ctx.lineTo(69, 86);
      ctx.lineTo(73, 122);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#3b2b22';
      ctx.beginPath();
      ctx.moveTo(58, 120);
      ctx.lineTo(61, 88);
      ctx.lineTo(67, 88);
      ctx.lineTo(70, 120);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#5c4638';
      ctx.fillRect(61, 88, 3, 30);

      // Layered painterly pine boughs (bottom -> top)
      const tiers: Array<[number, number, number]> = [
        [92, 42, 16],
        [72, 35, 15],
        [52, 27, 14],
        [34, 19, 13],
        [19, 11, 10],
      ];
      for (const [cy, rx, ry] of tiers) {
        drawInkedBlob(ctx, 64, cy, rx, ry, '#162920', '#243e2f', '#3d5e45');
        drawInkedBlob(ctx, 64 - rx * 0.45, cy + 4, rx * 0.42, ry * 0.65, '#13231b', '#20382a', '#35523d');
        drawInkedBlob(ctx, 64 + rx * 0.45, cy + 4, rx * 0.42, ry * 0.65, '#13231b', '#1d3226', '#2e4735');
      }
      // Fine watercolor needle strokes
      ctx.strokeStyle = 'rgba(130, 162, 122, 0.35)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 14; i++) {
        const bx = 46 + (i * 19) % 36;
        const by = 24 + (i * 17) % 68;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx - 5, by + 6);
        ctx.stroke();
      }
      break;
    }
    case 'tree_oak': {
      // Ancient gnarled fantasy oak tree
      ctx.fillStyle = '#120e18';
      ctx.beginPath();
      ctx.moveTo(46, 122);
      ctx.quadraticCurveTo(56, 104, 56, 74);
      ctx.lineTo(72, 74);
      ctx.quadraticCurveTo(72, 104, 82, 122);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#3a2b20';
      ctx.beginPath();
      ctx.moveTo(49, 120);
      ctx.quadraticCurveTo(58, 104, 58, 76);
      ctx.lineTo(70, 76);
      ctx.quadraticCurveTo(70, 104, 79, 120);
      ctx.closePath();
      ctx.fill();

      // Mossy bark highlight
      ctx.fillStyle = '#5b4534';
      ctx.fillRect(59, 78, 5, 38);
      ctx.fillStyle = '#3c573c';
      ctx.fillRect(54, 110, 6, 8);

      // Rich organic watercolor foliage clusters
      drawInkedBlob(ctx, 64, 58, 44, 30, '#182b20', '#274231', '#3e5e44');
      drawInkedBlob(ctx, 38, 56, 24, 21, '#14241b', '#233c2c', '#3c5a41');
      drawInkedBlob(ctx, 90, 58, 23, 20, '#14241b', '#203729', '#344f3a');
      drawInkedBlob(ctx, 54, 36, 28, 22, '#1c3325', '#304f39', '#4f734e');
      drawInkedBlob(ctx, 76, 40, 24, 20, '#192e22', '#2b4734', '#466847');
      drawInkedBlob(ctx, 62, 26, 19, 15, '#253f2d', '#3b5d42', '#64855c');
      break;
    }
    case 'flower_yellow':
    case 'flower_blue':
    case 'grass_tuft': {
      // Painterly damp meadow ferns & delicate muted wildflowers
      const bladeSpecs: Array<[number, number, number, number, string]> = [
        [48, 86, 24, 42, '#1b3124'],
        [48, 86, 36, 30, '#2a4734'],
        [48, 86, 52, 24, '#3c5d42'],
        [48, 86, 68, 34, '#274230'],
        [48, 86, 76, 48, '#1a2e22'],
        [42, 86, 28, 56, '#36543c'],
        [54, 86, 66, 52, '#4a6b4b'],
      ];
      for (const [x0, y0, x1, y1, col] of bladeSpecs) {
        ctx.strokeStyle = '#120e18';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo((x0 + x1) * 0.5, y0 - 24, x1, y1);
        ctx.stroke();

        ctx.strokeStyle = col;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo((x0 + x1) * 0.5, y0 - 24, x1, y1);
        ctx.stroke();
      }

      if (kind !== 'grass_tuft') {
        const petalDark = kind === 'flower_yellow' ? '#9e7834' : '#3b5d8a';
        const petalMid = kind === 'flower_yellow' ? '#d4b26a' : '#6f96c4';
        const petalHi = kind === 'flower_yellow' ? '#f3e5b8' : '#cfe2f7';
        const blooms: Array<[number, number, number]> = [
          [36, 32, 8],
          [54, 26, 9],
          [67, 36, 7],
        ];
        for (const [bx, by, br] of blooms) {
          drawInkedBlob(ctx, bx, by, br, br * 0.85, petalDark, petalMid, petalHi);
          ctx.fillStyle = '#4a3520';
          ctx.beginPath();
          ctx.arc(bx, by, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case 'rock_mossy': {
      drawInkedBlob(ctx, 48, 66, 32, 20, '#2a2f38', '#4a5260', '#707988');
      drawInkedBlob(ctx, 36, 56, 20, 14, '#242930', '#444c59', '#67707e');
      drawInkedBlob(ctx, 38, 48, 16, 8, '#1e3526', '#33523a', '#557554');
      break;
    }
    case 'lantern': {
      ctx.fillStyle = '#120e18';
      ctx.fillRect(58, 48, 12, 74);
      ctx.fillStyle = '#2d3340';
      ctx.fillRect(60, 50, 8, 70);
      drawInkedBlob(ctx, 64, 34, 18, 22, '#92400e', '#d97706', '#fef08a');
      break;
    }
    case 'crystal_cluster': {
      drawInkedBlob(ctx, 48, 52, 16, 32, '#0c4a6e', '#0284c7', '#bae6fd');
      drawInkedBlob(ctx, 30, 62, 12, 20, '#075985', '#0ea5e9', '#e0f2fe');
      drawInkedBlob(ctx, 66, 60, 12, 22, '#075985', '#38bdf8', '#e0f2fe');
      break;
    }
  }

  const tex = configurePaintedPropTexture(canvas);
  propTextureCache.set(kind, tex);
  return tex;
}

export function getWildlifeTextures(
  kind: WildlifeKind
): [THREE.CanvasTexture, THREE.CanvasTexture] {
  const cached = wildlifeCache.get(kind);
  if (cached) return cached;

  const { canvas: c1, ctx: ctx1 } = makeCanvas(64, 64, false);
  const { canvas: c2, ctx: ctx2 } = makeCanvas(64, 64, false);

  if (kind === 'bird') {
    // Graceful dark-indigo atmospheric bird silhouettes
    const drawBird = (ctx: CanvasRenderingContext2D, wingUp: boolean) => {
      ctx.strokeStyle = '#1b2434';
      ctx.fillStyle = '#2a364b';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      if (wingUp) {
        ctx.moveTo(10, 20);
        ctx.quadraticCurveTo(24, 18, 32, 34);
        ctx.quadraticCurveTo(40, 18, 54, 20);
      } else {
        ctx.moveTo(12, 42);
        ctx.quadraticCurveTo(24, 30, 32, 32);
        ctx.quadraticCurveTo(40, 30, 52, 42);
      }
      ctx.stroke();
    };
    drawBird(ctx1, true);
    drawBird(ctx2, false);
  } else {
    // Delicate luminous moth/butterfly silhouette
    const drawMoth = (ctx: CanvasRenderingContext2D, open: boolean) => {
      const rx = open ? 14 : 7;
      ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
      ctx.strokeStyle = '#120e18';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(32 - rx, 30, rx, 11, -0.3, 0, Math.PI * 2);
      ctx.ellipse(32 + rx, 30, rx, 11, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };
    drawMoth(ctx1, true);
    drawMoth(ctx2, false);
  }

  const pair: [THREE.CanvasTexture, THREE.CanvasTexture] = [
    configurePaintedPropTexture(c1),
    configurePaintedPropTexture(c2),
  ];
  wildlifeCache.set(kind, pair);
  return pair;
}
