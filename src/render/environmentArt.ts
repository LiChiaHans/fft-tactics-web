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
const propTextureCache = new Map<PropKind, THREE.CanvasTexture>();
const wildlifeCache = new Map<WildlifeKind, [THREE.CanvasTexture, THREE.CanvasTexture]>();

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

function configurePixelTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  w = 1,
  h = 1
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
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

export function getPropTexture(kind: PropKind): THREE.CanvasTexture {
  const cached = propTextureCache.get(kind);
  if (cached) return cached;

  const isLarge = kind === 'tree_pine' || kind === 'tree_oak' || kind === 'lantern';
  const size = isLarge ? 32 : 24;
  const { canvas, ctx } = makeCanvas(size, size, true);

  switch (kind) {
    case 'tree_pine': {
      // Ground shadow & warm bark trunk
      px(ctx, 11, 29, 'rgba(15, 23, 18, 0.4)', 10, 2);
      px(ctx, 13, 22, '#3d2516', 6, 8);
      px(ctx, 14, 22, '#6e4527', 3, 8);
      px(ctx, 15, 22, '#8c5a35', 1, 7);

      // Tiered Tactics Ogre pine boughs (deep forest -> warm moss -> sunlit tip)
      // Bottom tier
      px(ctx, 4, 19, '#1a3b22', 24, 5);
      px(ctx, 5, 18, '#285831', 22, 4);
      px(ctx, 7, 17, '#3a753f', 16, 3);
      px(ctx, 9, 17, '#55964e', 8, 2);
      // Mid tier
      px(ctx, 6, 13, '#1a3b22', 20, 5);
      px(ctx, 7, 12, '#285831', 18, 4);
      px(ctx, 9, 11, '#3f7d43', 13, 3);
      px(ctx, 10, 11, '#60a454', 7, 2);
      // Upper tier
      px(ctx, 9, 7, '#1e4426', 14, 5);
      px(ctx, 10, 6, '#346b3a', 12, 4);
      px(ctx, 11, 5, '#55964e', 8, 3);
      // Crown
      px(ctx, 13, 2, '#2d5c33', 6, 4);
      px(ctx, 14, 1, '#72b85f', 4, 3);
      px(ctx, 15, 1, '#9cd977', 2, 2);
      break;
    }
    case 'tree_oak': {
      // Ground shadow & gnarled warm oak trunk
      px(ctx, 11, 29, 'rgba(15, 23, 18, 0.4)', 10, 2);
      px(ctx, 12, 19, '#3b2415', 8, 11);
      px(ctx, 13, 19, '#6b4226', 5, 11);
      px(ctx, 14, 20, '#8b5936', 2, 9);
      px(ctx, 10, 28, '#4d2f1a', 3, 2); // root flare
      px(ctx, 19, 28, '#4d2f1a', 3, 2);

      // Lush multi-cluster canopy
      px(ctx, 4, 8, '#1a3b22', 24, 13);
      px(ctx, 6, 5, '#25522d', 20, 14);
      px(ctx, 8, 4, '#366f3b', 16, 11);
      // Sunlit leaf clusters
      px(ctx, 6, 7, '#4c8c48', 8, 6);
      px(ctx, 7, 6, '#6cb057', 6, 4);
      px(ctx, 8, 6, '#93cf72', 3, 2);

      px(ctx, 14, 5, '#54964d', 9, 6);
      px(ctx, 15, 4, '#79bd60', 6, 4);
      px(ctx, 16, 4, '#a2db7d', 3, 2);

      px(ctx, 17, 11, '#4c8c48', 7, 5);
      px(ctx, 18, 11, '#6cb057', 4, 3);
      break;
    }
    case 'lantern': {
      // Wrought-iron & warm brass street lantern
      px(ctx, 11, 29, '#111827', 10, 3);
      px(ctx, 12, 28, '#283244', 8, 2);
      px(ctx, 14, 17, '#1e2636', 4, 12);
      px(ctx, 15, 17, '#475569', 2, 11);
      // Lantern housing
      px(ctx, 10, 7, '#1e2636', 12, 2);
      px(ctx, 12, 4, '#334155', 8, 3);
      px(ctx, 14, 2, '#64748b', 4, 2);
      px(ctx, 11, 9, '#1e2636', 10, 8);
      // Warm amber glass glow
      px(ctx, 12, 10, '#d97706', 8, 6);
      px(ctx, 13, 10, '#fbbf24', 6, 5);
      px(ctx, 14, 11, '#fef08a', 4, 3);
      px(ctx, 15, 11, '#fffbeb', 2, 2);
      break;
    }
    case 'flower_yellow': {
      // Warm golden-amber wildflower
      px(ctx, 11, 13, '#2d5c29', 2, 9);
      px(ctx, 8, 16, '#3f7d3a', 3, 2);
      px(ctx, 13, 17, '#3f7d3a', 3, 2);
      px(ctx, 7, 7, '#b45309', 10, 7);
      px(ctx, 8, 6, '#f59e0b', 8, 7);
      px(ctx, 9, 5, '#fbbf24', 6, 6);
      px(ctx, 10, 6, '#fef08a', 4, 4);
      px(ctx, 11, 8, '#78350f', 2, 2);
      break;
    }
    case 'flower_blue': {
      // Azure-periwinkle wildflower
      px(ctx, 11, 13, '#2d5c29', 2, 9);
      px(ctx, 8, 17, '#3f7d3a', 3, 2);
      px(ctx, 7, 7, '#1d4ed8', 10, 7);
      px(ctx, 8, 6, '#3b82f6', 8, 7);
      px(ctx, 9, 5, '#60a5fa', 6, 6);
      px(ctx, 10, 6, '#dbeafe', 4, 4);
      px(ctx, 11, 8, '#fef08a', 2, 2);
      break;
    }
    case 'grass_tuft': {
      px(ctx, 6, 14, '#244d22', 2, 8);
      px(ctx, 7, 13, '#3f7d3a', 2, 9);
      px(ctx, 11, 10, '#2d5c29', 2, 12);
      px(ctx, 12, 9, '#5ba24d', 2, 12);
      px(ctx, 16, 13, '#3f7d3a', 2, 9);
      px(ctx, 17, 12, '#7ec85f', 1, 7);
      px(ctx, 5, 12, '#6fb658', 1, 3);
      px(ctx, 18, 11, '#9cd977', 1, 2);
      break;
    }
    case 'rock_mossy': {
      // Beveled limestone boulder with lush moss cap
      px(ctx, 4, 15, '#2b313d', 16, 7);
      px(ctx, 5, 11, '#475163', 14, 9);
      px(ctx, 6, 9, '#687387', 11, 8);
      px(ctx, 7, 9, '#8d97ab', 7, 4);
      px(ctx, 8, 9, '#aeb7c7', 4, 2);
      // Moss cap
      px(ctx, 6, 9, '#2d5c29', 7, 4);
      px(ctx, 7, 8, '#4f9043', 6, 3);
      px(ctx, 8, 8, '#78be59', 3, 2);
      px(ctx, 14, 13, '#3f7d3a', 4, 3);
      px(ctx, 15, 13, '#63a84f', 2, 2);
      break;
    }
    case 'crystal_cluster': {
      // Faceted glowing turquoise-cyan crystal cluster
      px(ctx, 9, 5, '#075985', 6, 17);
      px(ctx, 10, 3, '#0284c7', 4, 18);
      px(ctx, 11, 2, '#38bdf8', 2, 17);
      px(ctx, 11, 4, '#e0f2fe', 1, 7);

      px(ctx, 4, 11, '#0369a1', 5, 11);
      px(ctx, 5, 10, '#0ea5e9', 3, 11);
      px(ctx, 6, 11, '#bae6fd', 1, 5);

      px(ctx, 15, 9, '#0369a1', 5, 13);
      px(ctx, 16, 8, '#38bdf8', 3, 13);
      px(ctx, 17, 10, '#e0f2fe', 1, 5);
      break;
    }
  }

  const tex = configurePixelTexture(canvas);
  propTextureCache.set(kind, tex);
  return tex;
}

export function getWildlifeTextures(
  kind: WildlifeKind
): [THREE.CanvasTexture, THREE.CanvasTexture] {
  const cached = wildlifeCache.get(kind);
  if (cached) return cached;

  const { canvas: c1, ctx: ctx1 } = makeCanvas(16, 16, true);
  const { canvas: c2, ctx: ctx2 } = makeCanvas(16, 16, true);

  if (kind === 'bird') {
    // Frame 1: wings up
    px(ctx1, 6, 8, '#fefce8', 5, 3);
    px(ctx1, 11, 8, '#f59e0b', 2, 1);
    px(ctx1, 4, 4, '#cbd5e1', 4, 4);
    px(ctx1, 3, 3, '#e2e8f0', 2, 2);
    // Frame 2: wings down
    px(ctx2, 6, 7, '#fefce8', 5, 3);
    px(ctx2, 11, 7, '#f59e0b', 2, 1);
    px(ctx2, 5, 10, '#cbd5e1', 4, 4);
    px(ctx2, 4, 12, '#94a3b8', 2, 2);
  } else if (kind === 'butterfly') {
    // Frame 1: wings open
    px(ctx1, 7, 5, '#1e293b', 2, 6);
    px(ctx1, 3, 4, '#38bdf8', 4, 4);
    px(ctx1, 9, 4, '#38bdf8', 4, 4);
    px(ctx1, 4, 8, '#f59e0b', 3, 3);
    px(ctx1, 9, 8, '#f59e0b', 3, 3);
    // Frame 2: wings closed/fluttering
    px(ctx2, 7, 5, '#1e293b', 2, 6);
    px(ctx2, 5, 3, '#7dd3fc', 2, 5);
    px(ctx2, 9, 3, '#7dd3fc', 2, 5);
    px(ctx2, 6, 8, '#fbbf24', 1, 3);
    px(ctx2, 9, 8, '#fbbf24', 1, 3);
  } else if (kind === 'frog') {
    // Frame 1: crouch
    px(ctx1, 5, 10, '#3f7d3a', 6, 4);
    px(ctx1, 6, 9, '#6fb658', 4, 2);
    px(ctx1, 6, 8, '#fef08a', 1, 1);
    px(ctx1, 9, 8, '#fef08a', 1, 1);
    px(ctx1, 4, 13, '#2d5c29', 2, 2);
    px(ctx1, 10, 13, '#2d5c29', 2, 2);
    // Frame 2: leap
    px(ctx2, 5, 6, '#3f7d3a', 6, 4);
    px(ctx2, 6, 5, '#6fb658', 4, 2);
    px(ctx2, 6, 4, '#fef08a', 1, 1);
    px(ctx2, 9, 4, '#fef08a', 1, 1);
    px(ctx2, 4, 10, '#2d5c29', 2, 4);
    px(ctx2, 10, 10, '#2d5c29', 2, 4);
  } else {
    // bunny
    // Frame 1: crouch
    px(ctx1, 5, 9, '#fefce8', 6, 5);
    px(ctx1, 6, 5, '#e7e5e4', 1, 4);
    px(ctx1, 9, 5, '#e7e5e4', 1, 4);
    px(ctx1, 10, 10, '#f472b6', 1, 1);
    px(ctx1, 4, 12, '#d6d3d1', 2, 2);
    // Frame 2: leap
    px(ctx2, 5, 5, '#fefce8', 6, 5);
    px(ctx2, 6, 1, '#e7e5e4', 1, 4);
    px(ctx2, 9, 1, '#e7e5e4', 1, 4);
    px(ctx2, 10, 6, '#f472b6', 1, 1);
    px(ctx2, 4, 10, '#d6d3d1', 2, 3);
  }

  const pair: [THREE.CanvasTexture, THREE.CanvasTexture] = [
    configurePixelTexture(c1),
    configurePixelTexture(c2),
  ];
  wildlifeCache.set(kind, pair);
  return pair;
}
