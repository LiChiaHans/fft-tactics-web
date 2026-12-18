import * as THREE from 'three';
import { TerrainType } from '../types/game';

const terrainTextureCache = new Map<
  TerrainType,
  { top: THREE.CanvasTexture; side: THREE.CanvasTexture }
>();

function makeCanvas(
  w: number,
  h: number
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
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

/** Deterministic integer hash in [0, 1) for crisp pixel-art micro-variation. */
function hash2d(x: number, y: number, seed = 1337): number {
  let n = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  n = (n ^ (n >>> 13)) * 1274126177;
  n = n ^ (n >>> 16);
  return (n >>> 0) / 4294967296;
}

/** Subtle ambient-occlusion border darkening for stepped 3D diorama blocks. */
function applyTopEdgeAO(ctx: CanvasRenderingContext2D, strength = 0.22): void {
  ctx.fillStyle = `rgba(10, 14, 24, ${strength})`;
  ctx.fillRect(0, 0, 32, 1);
  ctx.fillRect(0, 31, 32, 1);
  ctx.fillRect(0, 1, 1, 30);
  ctx.fillRect(31, 1, 1, 30);

  // Extra corner AO
  ctx.fillStyle = `rgba(10, 14, 24, ${Math.min(0.45, strength * 1.4)})`;
  ctx.fillRect(0, 0, 2, 2);
  ctx.fillRect(30, 0, 2, 2);
  ctx.fillRect(0, 30, 2, 2);
  ctx.fillRect(30, 30, 2, 2);
}

function applySideEdgeAO(ctx: CanvasRenderingContext2D, topShadow = 0.16, bottomShadow = 0.3): void {
  ctx.fillStyle = `rgba(8, 12, 20, ${topShadow})`;
  ctx.fillRect(0, 0, 32, 1);
  ctx.fillStyle = `rgba(8, 12, 20, ${bottomShadow})`;
  ctx.fillRect(0, 30, 32, 2);
  ctx.fillStyle = 'rgba(8, 12, 20, 0.14)';
  ctx.fillRect(0, 0, 1, 32);
  ctx.fillRect(31, 0, 1, 32);
}

function drawGrassTile(topCtx: CanvasRenderingContext2D, sideCtx: CanvasRenderingContext2D): void {
  // Top: lush multi-tone Tactics Ogre / FFT meadow turf
  const palette = ['#387134', '#417f3a', '#4d9043', '#5ba24d', '#6fb658'];
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const r = hash2d(x, y, 11);
      const idx = r < 0.18 ? 0 : r < 0.45 ? 1 : r < 0.78 ? 2 : r < 0.93 ? 3 : 4;
      px(topCtx, x, y, palette[idx]);
    }
  }

  // Organic blade clusters & warm highlight tips
  const bladeSpots: Array<[number, number, number]> = [
    [3, 4, 2],
    [11, 3, 3],
    [22, 6, 2],
    [7, 13, 3],
    [17, 11, 2],
    [26, 15, 3],
    [4, 22, 2],
    [13, 25, 3],
    [23, 23, 2],
    [28, 27, 2],
  ];
  for (const [bx, by, h] of bladeSpots) {
    px(topCtx, bx, by + 1, '#2a5627', 2, h);
    px(topCtx, bx, by, '#7ec85f', 1, 1);
    px(topCtx, bx + 1, by - 1, '#a5de78', 1, 1);
  }

  // Tiny wild clover & pebble accents
  px(topCtx, 9, 18, '#bfe88e', 1, 1);
  px(topCtx, 10, 19, '#bfe88e', 1, 1);
  px(topCtx, 20, 19, '#6c685e', 2, 1);
  px(topCtx, 21, 18, '#8a8579', 1, 1);

  applyTopEdgeAO(topCtx, 0.2);

  // Side: overhanging mossy grass lip over warm loamy earth strata
  px(sideCtx, 0, 0, '#4f9043', 32, 4);
  px(sideCtx, 0, 0, '#78be59', 32, 1); // sunlit upper rim
  // Irregular hanging grass blades + lip shadow
  for (let x = 0; x < 32; x++) {
    const drop = hash2d(x, 1, 29) < 0.4 ? 2 : hash2d(x, 2, 31) < 0.75 ? 1 : 0;
    px(sideCtx, x, 4, '#2d5c29', 1, drop);
    if (drop > 0) {
      px(sideCtx, x, 4 + drop, '#291a10', 1, 1);
    } else {
      px(sideCtx, x, 4, '#291a10', 1, 1);
    }
  }

  // Warm loamy soil strata
  for (let y = 5; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const r = hash2d(x, y, 47);
      const band = y < 14 ? 0 : y < 23 ? 1 : 2;
      let col = '#5a3b26';
      if (band === 0) col = r < 0.3 ? '#68462e' : r < 0.75 ? '#5a3b26' : '#4a2f1d';
      else if (band === 1) col = r < 0.25 ? '#573924' : r < 0.72 ? '#492f1d' : '#3a2416';
      else col = r < 0.25 ? '#442b1b' : r < 0.75 ? '#352013' : '#29180e';
      px(sideCtx, x, y, col);
    }
  }

  // Embedded pebbles & earth crevices
  const stones: Array<[number, number, number, number]> = [
    [4, 10, 4, 2],
    [16, 8, 3, 2],
    [25, 13, 4, 3],
    [9, 19, 5, 3],
    [21, 22, 4, 2],
    [3, 26, 3, 2],
  ];
  for (const [sx, sy, sw, sh] of stones) {
    px(sideCtx, sx, sy, '#2e1d12', sw, sh);
    px(sideCtx, sx, sy, '#7b746a', sw - 1, sh - 1);
    px(sideCtx, sx, sy, '#9a9286', Math.max(1, sw - 2), 1);
  }

  applySideEdgeAO(sideCtx, 0.08, 0.34);
}

function drawStoneTile(topCtx: CanvasRenderingContext2D, sideCtx: CanvasRenderingContext2D): void {
  // Top: dressed limestone/slate flagstones with dark mortar, bevels & moss
  px(topCtx, 0, 0, '#303642', 32, 32); // dark mortar base

  const drawFlagstone = (
    x: number,
    y: number,
    w: number,
    h: number,
    base: string,
    hi: string,
    sh: string,
    seed: number
  ) => {
    px(topCtx, x, y, base, w, h);
    // Subtle internal stone texture
    for (let py0 = y + 1; py0 < y + h - 1; py0++) {
      for (let px0 = x + 1; px0 < x + w - 1; px0++) {
        const r = hash2d(px0, py0, seed);
        if (r < 0.14) px(topCtx, px0, py0, sh);
        else if (r > 0.88) px(topCtx, px0, py0, hi);
      }
    }
    // Crisp top-left bevel highlight & bottom-right bevel shadow
    px(topCtx, x, y, hi, w - 1, 1);
    px(topCtx, x, y, hi, 1, h - 1);
    px(topCtx, x + 1, y + h - 1, sh, w - 1, 1);
    px(topCtx, x + w - 1, y + 1, sh, 1, h - 1);
  };

  drawFlagstone(1, 1, 14, 14, '#88909e', '#a9b1bf', '#5c6473', 101);
  drawFlagstone(16, 1, 15, 9, '#7c8493', '#9da5b3', '#525a69', 102);
  drawFlagstone(16, 11, 15, 10, '#8f97a6', '#b2bac7', '#616978', 103);
  drawFlagstone(1, 16, 9, 15, '#7e8694', '#9fa7b5', '#555d6b', 104);
  drawFlagstone(11, 16, 9, 15, '#868e9c', '#a8b0bd', '#5b6370', 105);
  drawFlagstone(21, 22, 10, 9, '#7a8290', '#9aa2b0', '#505866', 106);

  // Moss patches tucked along mortar joints
  px(topCtx, 14, 13, '#437338', 3, 3);
  px(topCtx, 15, 14, '#639b4f', 2, 2);
  px(topCtx, 9, 24, '#437338', 3, 2);
  px(topCtx, 10, 24, '#6ca456', 1, 1);
  px(topCtx, 25, 9, '#437338', 2, 3);
  px(topCtx, 25, 10, '#639b4f', 1, 1);

  applyTopEdgeAO(topCtx, 0.24);

  // Side: coursed ashlar masonry blocks with staggered mortar & moss
  px(sideCtx, 0, 0, '#252a34', 32, 32); // deep mortar

  const drawSideBlock = (
    x: number,
    y: number,
    w: number,
    h: number,
    base: string,
    hi: string,
    sh: string,
    seed: number
  ) => {
    px(sideCtx, x, y, base, w, h);
    for (let py0 = y + 1; py0 < y + h - 1; py0++) {
      for (let px0 = x + 1; px0 < x + w - 1; px0++) {
        const r = hash2d(px0, py0, seed);
        if (r < 0.16) px(sideCtx, px0, py0, sh);
        else if (r > 0.9) px(sideCtx, px0, py0, hi);
      }
    }
    px(sideCtx, x, y, hi, w, 1);
    px(sideCtx, x, y + h - 1, sh, w, 1);
    px(sideCtx, x + w - 1, y, sh, 1, h);
  };

  // Row 1 (y: 1..9)
  drawSideBlock(1, 1, 14, 8, '#77808f', '#9ba4b3', '#4c5361', 201);
  drawSideBlock(16, 1, 15, 8, '#6e7786', '#919aa8', '#454c59', 202);
  // Row 2 (y: 10..19)
  drawSideBlock(1, 10, 8, 9, '#6a7280', '#8c95a3', '#424957', 203);
  drawSideBlock(10, 10, 13, 9, '#737c8b', '#969fae', '#49505e', 204);
  drawSideBlock(24, 10, 7, 9, '#666e7d', '#87909e', '#3f4654', 205);
  // Row 3 (y: 20..30)
  drawSideBlock(1, 20, 16, 10, '#5e6675', '#7e8796', '#39404d', 206);
  drawSideBlock(18, 20, 13, 10, '#58606e', '#78808f', '#353b47', 207);

  // Moss creeping down top mortar
  px(sideCtx, 6, 0, '#4a7d3e', 4, 2);
  px(sideCtx, 7, 1, '#68a355', 2, 2);
  px(sideCtx, 21, 0, '#4a7d3e', 3, 3);
  px(sideCtx, 22, 1, '#68a355', 1, 2);

  applySideEdgeAO(sideCtx, 0.12, 0.32);
}

function drawCrystalTile(topCtx: CanvasRenderingContext2D, sideCtx: CanvasRenderingContext2D): void {
  // Top: dark arcane slate bed with glowing faceted crystal veins
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const r = hash2d(x, y, 301);
      px(topCtx, x, y, r < 0.35 ? '#151d36' : r < 0.8 ? '#1c2747' : '#243259');
    }
  }

  // Faceted crystal cluster plates in center
  px(topCtx, 6, 6, '#0c4a6e', 20, 20);
  px(topCtx, 7, 7, '#0369a1', 18, 18);
  px(topCtx, 9, 9, '#0ea5e9', 14, 14);
  px(topCtx, 11, 11, '#38bdf8', 10, 10);
  px(topCtx, 12, 12, '#bae6fd', 4, 5);
  px(topCtx, 17, 16, '#7dd3fc', 4, 4);
  px(topCtx, 13, 13, '#f0f9ff', 2, 2);

  // Glowing crystal veins radiating to edges
  const veins: Array<[number, number, number, number]> = [
    [2, 5, 5, 2],
    [5, 7, 3, 2],
    [25, 4, 4, 2],
    [23, 6, 3, 2],
    [4, 24, 4, 2],
    [24, 25, 5, 2],
    [15, 2, 2, 5],
    [16, 25, 2, 5],
  ];
  for (const [vx, vy, vw, vh] of veins) {
    px(topCtx, vx, vy, '#0284c7', vw, vh);
    px(topCtx, vx, vy, '#7dd3fc', Math.max(1, vw - 1), Math.max(1, vh - 1));
  }

  applyTopEdgeAO(topCtx, 0.25);

  // Side: dark basalt fractured by glowing cyan crystal seams
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const r = hash2d(x, y, 319);
      px(sideCtx, x, y, r < 0.3 ? '#11172b' : r < 0.8 ? '#18213d' : '#202c4f');
    }
  }
  // Vertical & diagonal crystal fissures
  px(sideCtx, 6, 2, '#0369a1', 4, 22);
  px(sideCtx, 7, 3, '#38bdf8', 2, 19);
  px(sideCtx, 7, 5, '#e0f2fe', 1, 7);

  px(sideCtx, 19, 6, '#0284c7', 5, 20);
  px(sideCtx, 20, 7, '#38bdf8', 3, 17);
  px(sideCtx, 21, 9, '#bae6fd', 1, 9);

  px(sideCtx, 12, 14, '#0ea5e9', 3, 12);
  px(sideCtx, 13, 16, '#7dd3fc', 1, 7);

  applySideEdgeAO(sideCtx, 0.14, 0.34);
}

function drawBridgeTile(topCtx: CanvasRenderingContext2D, sideCtx: CanvasRenderingContext2D): void {
  // Top: weathered warm oak planks with grain, gaps & iron rivets
  px(topCtx, 0, 0, '#2a1609', 32, 32); // dark plank gaps

  const plankPalettes = [
    ['#8d5529', '#a66836', '#72421d'],
    ['#834d24', '#9c5f30', '#693b19'],
    ['#945a2d', '#ad6f3c', '#784620'],
    ['#7f4921', '#975b2d', '#643817'],
  ];

  for (let p = 0; p < 4; p++) {
    const py0 = p * 8 + 1;
    const pal = plankPalettes[p];
    px(topCtx, 0, py0, pal[0], 32, 6);
    px(topCtx, 0, py0, pal[1], 32, 1); // upper edge bevel
    px(topCtx, 0, py0 + 5, pal[2], 32, 1); // lower edge shadow

    // Wood grain streaks
    for (let x = 0; x < 32; x++) {
      const r = hash2d(x, p, 401);
      if (r < 0.22) px(topCtx, x, py0 + 2, pal[2], 2, 1);
      else if (r > 0.84) px(topCtx, x, py0 + 3, pal[1], 2, 1);
    }

    // Iron nail/bolt heads at plank ends
    px(topCtx, 3, py0 + 1, '#334155', 2, 2);
    px(topCtx, 3, py0 + 1, '#94a3b8', 1, 1);
    px(topCtx, 3, py0 + 4, '#334155', 2, 2);
    px(topCtx, 3, py0 + 4, '#94a3b8', 1, 1);

    px(topCtx, 27, py0 + 1, '#334155', 2, 2);
    px(topCtx, 27, py0 + 1, '#94a3b8', 1, 1);
    px(topCtx, 27, py0 + 4, '#334155', 2, 2);
    px(topCtx, 27, py0 + 4, '#94a3b8', 1, 1);
  }

  // Subtle damp moss weathering on edges
  px(topCtx, 0, 2, '#4a7038', 2, 4);
  px(topCtx, 29, 18, '#4a7038', 2, 3);

  applyTopEdgeAO(topCtx, 0.22);

  // Side: heavy timber stringer beam + vertical support posts + iron brackets
  px(sideCtx, 0, 0, '#6d3f1d', 32, 10);
  px(sideCtx, 0, 0, '#8f562b', 32, 2);
  px(sideCtx, 0, 8, '#3f220e', 32, 2);

  // Lower recessed beam & dark shadow
  px(sideCtx, 0, 10, '#4f2c13', 32, 22);
  px(sideCtx, 0, 10, '#2a1507', 32, 2);

  // Vertical timber posts
  for (const postX of [2, 14, 26]) {
    px(sideCtx, postX, 10, '#693c1b', 4, 22);
    px(sideCtx, postX, 10, '#854e25', 1, 22);
    px(sideCtx, postX + 3, 10, '#381e0c', 1, 22);
  }

  // Iron bracket & rivets
  px(sideCtx, 2, 3, '#475569', 4, 4);
  px(sideCtx, 3, 4, '#94a3b8', 1, 1);
  px(sideCtx, 26, 3, '#475569', 4, 4);
  px(sideCtx, 27, 4, '#94a3b8', 1, 1);

  applySideEdgeAO(sideCtx, 0.1, 0.36);
}

function drawWaterTile(topCtx: CanvasRenderingContext2D, sideCtx: CanvasRenderingContext2D): void {
  // Top: shimmering turquoise water with layered ripples & crisp foam highlights
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const r = hash2d(x, y, 503);
      const wave = Math.sin((x + y * 0.6) * 0.35);
      let col = '#0891b2';
      if (wave > 0.45) col = r > 0.5 ? '#06b6d4' : '#22d3ee';
      else if (wave < -0.45) col = '#0e7490';
      px(topCtx, x, y, col);
    }
  }

  // Crisp turquoise-white foam highlights
  const ripples: Array<[number, number, number, string]> = [
    [3, 5, 7, '#67e8f9'],
    [5, 5, 3, '#cffafe'],
    [18, 8, 8, '#67e8f9'],
    [20, 8, 4, '#ecfeff'],
    [8, 16, 9, '#67e8f9'],
    [11, 16, 4, '#cffafe'],
    [21, 23, 7, '#67e8f9'],
    [22, 23, 3, '#ecfeff'],
    [4, 27, 6, '#22d3ee'],
    [6, 27, 2, '#cffafe'],
  ];
  for (const [rx, ry, rw, col] of ripples) {
    px(topCtx, rx, ry, col, rw, 1);
  }

  applyTopEdgeAO(topCtx, 0.14);

  // Side: translucent-looking turquoise water column with caustic streaks
  for (let y = 0; y < 32; y++) {
    const depthCol = y < 8 ? '#0891b2' : y < 18 ? '#0e7490' : y < 26 ? '#155e75' : '#164e63';
    px(sideCtx, 0, y, depthCol, 32, 1);
  }
  px(sideCtx, 0, 0, '#67e8f9', 32, 1); // surface meniscus
  px(sideCtx, 5, 3, '#22d3ee', 2, 14);
  px(sideCtx, 14, 5, '#67e8f9', 2, 11);
  px(sideCtx, 24, 4, '#22d3ee', 2, 16);

  applySideEdgeAO(sideCtx, 0.05, 0.28);
}

function drawWallTile(topCtx: CanvasRenderingContext2D, sideCtx: CanvasRenderingContext2D): void {
  // Top: dark fortified battlement cap
  px(topCtx, 0, 0, '#1e2430', 32, 32);
  px(topCtx, 2, 2, '#475266', 28, 28);
  px(topCtx, 2, 2, '#64728a', 27, 1);
  px(topCtx, 2, 2, '#64728a', 1, 27);
  px(topCtx, 5, 5, '#364052', 22, 22);
  px(topCtx, 6, 6, '#3f4a5e', 20, 20);
  // Mortar cross
  px(topCtx, 5, 15, '#242b38', 22, 1);
  px(topCtx, 15, 5, '#242b38', 1, 22);
  applyTopEdgeAO(topCtx, 0.28);

  // Side: heavy fortress masonry
  px(sideCtx, 0, 0, '#181d26', 32, 32);
  for (let row = 0; row < 4; row++) {
    const y = row * 8 + 1;
    const offset = row % 2 === 0 ? 0 : 8;
    for (let b = 0; b < 3; b++) {
      const bx = ((b * 16 + offset) % 32);
      const bw = Math.min(15, 31 - bx);
      if (bw > 2) {
        px(sideCtx, bx + 1, y, '#2f3847', bw - 1, 6);
        px(sideCtx, bx + 1, y, '#475368', bw - 1, 1);
      }
    }
  }
  applySideEdgeAO(sideCtx, 0.16, 0.36);
}

function drawChasmTile(topCtx: CanvasRenderingContext2D, sideCtx: CanvasRenderingContext2D): void {
  px(topCtx, 0, 0, '#090d1a', 32, 32);
  px(topCtx, 5, 7, '#191840', 6, 3);
  px(topCtx, 19, 14, '#242159', 7, 3);
  px(topCtx, 10, 22, '#1c1a47', 8, 2);
  px(topCtx, 8, 9, '#4f46e5', 1, 1);
  px(topCtx, 23, 18, '#38bdf8', 1, 1);
  applyTopEdgeAO(topCtx, 0.3);

  px(sideCtx, 0, 0, '#050811', 32, 32);
  px(sideCtx, 0, 0, '#0e1326', 32, 6);
  applySideEdgeAO(sideCtx, 0.2, 0.4);
}

/**
 * Generates and caches 32×32 pixel-art top and side textures for each terrain type,
 * styled after Tactics Ogre: Reborn / Final Fantasy Tactics 3D isometric dioramas.
 */
export function getTerrainTileTextures(
  terrain: TerrainType
): { top: THREE.CanvasTexture; side: THREE.CanvasTexture } {
  const cached = terrainTextureCache.get(terrain);
  if (cached) return cached;

  const { canvas: topC, ctx: topCtx } = makeCanvas(32, 32);
  const { canvas: sideC, ctx: sideCtx } = makeCanvas(32, 32);

  switch (terrain) {
    case 'grass':
      drawGrassTile(topCtx, sideCtx);
      break;
    case 'stone':
      drawStoneTile(topCtx, sideCtx);
      break;
    case 'crystal':
      drawCrystalTile(topCtx, sideCtx);
      break;
    case 'bridge':
      drawBridgeTile(topCtx, sideCtx);
      break;
    case 'water':
      drawWaterTile(topCtx, sideCtx);
      break;
    case 'wall':
      drawWallTile(topCtx, sideCtx);
      break;
    case 'roof':
      drawStoneTile(topCtx, sideCtx);
      break;
    case 'chasm':
    default:
      drawChasmTile(topCtx, sideCtx);
      break;
  }

  const pair = {
    top: configurePixelTexture(topC),
    side: configurePixelTexture(sideC),
  };
  terrainTextureCache.set(terrain, pair);
  return pair;
}

const paintedTexLoader = new THREE.TextureLoader();
const paintedTexCache = new Map<string, THREE.Texture>();

function loadPaintedTile(path: string): THREE.Texture {
  let tex = paintedTexCache.get(path);
  if (!tex) {
    tex = paintedTexLoader.load(path);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.LinearMipmapNearestFilter;
    paintedTexCache.set(path, tex);
  }
  return tex;
}

/**
 * Hand-painted Nano Banana seamless textures for Stage 0 (雨夜的斷橋).
 */
export function getStage0PaintedTileTextures(
  terrain: TerrainType
): { top: THREE.Texture; side: THREE.Texture } {
  switch (terrain) {
    case 'grass':
      return {
        top: loadPaintedTile('./assets/maps/tile_grass_top.jpg'),
        side: loadPaintedTile('./assets/maps/tile_stone_masonry.jpg'),
      };
    case 'stone':
    case 'wall':
      return {
        top: loadPaintedTile('./assets/maps/tile_stone_masonry.jpg'),
        side: loadPaintedTile('./assets/maps/tile_stone_masonry.jpg'),
      };
    case 'roof':
      return {
        top: loadPaintedTile('./assets/maps/tile_roof_shingles.jpg'),
        side: loadPaintedTile('./assets/maps/tile_house_wall.jpg'),
      };
    case 'bridge':
      return {
        top: loadPaintedTile('./assets/maps/tile_wood_bridge.jpg'),
        side: loadPaintedTile('./assets/maps/tile_wood_bridge.jpg'),
      };
    case 'water':
      return {
        top: loadPaintedTile('./assets/maps/tile_water.jpg'),
        side: loadPaintedTile('./assets/maps/tile_water.jpg'),
      };
    default:
      return getTerrainTileTextures(terrain);
  }
}
