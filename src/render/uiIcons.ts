import { StatusEffect, WeaponType } from '../types/game';

const iconCache = new Map<string, string>();
let stoneFloorCache: string | null = null;

function makeCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, w = 1, h = 1): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function hexToRgb(hex: number): { r: number; g: number; b: number } {
  return {
    r: (hex >> 16) & 0xff,
    g: (hex >> 8) & 0xff,
    b: hex & 0xff,
  };
}

function shadeHex(hex: number, factor: number): string {
  const { r, g, b } = hexToRgb(hex);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const nr = clamp(r * factor);
  const ng = clamp(g * factor);
  const nb = clamp(b * factor);
  return `#${nr.toString(16).padStart(2, '0')}${ng.toString(16).padStart(2, '0')}${nb.toString(16).padStart(2, '0')}`;
}

function tintHex(hex: number, mixWhite: number): string {
  const { r, g, b } = hexToRgb(hex);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const nr = clamp(r + (255 - r) * mixWhite);
  const ng = clamp(g + (255 - g) * mixWhite);
  const nb = clamp(b + (255 - b) * mixWhite);
  return `#${nr.toString(16).padStart(2, '0')}${ng.toString(16).padStart(2, '0')}${nb.toString(16).padStart(2, '0')}`;
}

const OUTLINE = '#0f172a';

export function getWeaponIconUrl(weaponType: WeaponType, colorHex = 0xe2e8f0): string {
  const key = `wpn24|${weaponType}|${colorHex}`;
  const cached = iconCache.get(key);
  if (cached) return cached;

  const { canvas, ctx } = makeCanvas(24, 24);
  const base = shadeHex(colorHex, 1);
  const dark = shadeHex(colorHex, 0.65);
  const light = tintHex(colorHex, 0.45);
  const gleam = tintHex(colorHex, 0.8);

  switch (weaponType) {
    case 'sword': {
      // Diagonal broadsword (bottom-left hilt to top-right tip)
      // Tip & blade outline
      for (let i = 0; i < 12; i++) {
        const bx = 7 + i;
        const by = 15 - i;
        px(ctx, bx - 1, by - 1, OUTLINE, 4, 4);
      }
      px(ctx, 18, 2, OUTLINE, 4, 4);
      // Blade body
      for (let i = 0; i < 12; i++) {
        const bx = 7 + i;
        const by = 15 - i;
        px(ctx, bx, by, dark, 2, 2);
        px(ctx, bx, by - 1, base, 2, 1);
        px(ctx, bx + 1, by - 1, light, 1, 1);
      }
      px(ctx, 19, 3, gleam, 2, 2);
      // Crossguard
      px(ctx, 5, 13, OUTLINE, 7, 7);
      px(ctx, 5, 14, '#b45309', 2, 2);
      px(ctx, 6, 15, '#fbbf24', 3, 2);
      px(ctx, 8, 17, '#b45309', 2, 2);
      px(ctx, 7, 15, '#fef08a', 1, 1);
      // Grip & pommel
      px(ctx, 3, 17, OUTLINE, 5, 5);
      px(ctx, 4, 18, '#78350f', 2, 2);
      px(ctx, 3, 19, '#fbbf24', 2, 2);
      break;
    }
    case 'rapier': {
      // Slender ceremonial rapier with swept basket guard
      for (let i = 0; i < 14; i++) {
        const bx = 7 + i;
        const by = 16 - i;
        px(ctx, bx - 1, by - 1, OUTLINE, 3, 3);
      }
      for (let i = 0; i < 14; i++) {
        const bx = 7 + i;
        const by = 16 - i;
        px(ctx, bx, by, base, 1, 2);
        px(ctx, bx + 1, by, gleam, 1, 1);
      }
      // Swept gold basket guard
      px(ctx, 4, 13, OUTLINE, 7, 7);
      px(ctx, 5, 14, '#d97706', 5, 5);
      px(ctx, 6, 15, '#fbbf24', 3, 3);
      px(ctx, 6, 16, '#38bdf8', 1, 1);
      px(ctx, 2, 18, OUTLINE, 4, 4);
      px(ctx, 3, 19, '#78350f', 2, 2);
      px(ctx, 2, 20, '#fbbf24', 1, 1);
      break;
    }
    case 'staff': {
      // Arcane staff with crystal orb cradle
      for (let i = 0; i < 14; i++) {
        const sx = 4 + i;
        const sy = 19 - i;
        px(ctx, sx - 1, sy - 1, OUTLINE, 3, 3);
      }
      for (let i = 0; i < 14; i++) {
        const sx = 4 + i;
        const sy = 19 - i;
        px(ctx, sx, sy, '#78350f', 2, 2);
        px(ctx, sx, sy, '#b45309', 1, 1);
      }
      // Gold cradle prongs
      px(ctx, 13, 3, OUTLINE, 8, 8);
      px(ctx, 14, 7, '#fbbf24', 3, 3);
      px(ctx, 17, 7, '#d97706', 2, 2);
      // Glowing crystal
      px(ctx, 15, 3, dark, 5, 5);
      px(ctx, 15, 3, base, 4, 4);
      px(ctx, 16, 4, light, 2, 2);
      px(ctx, 16, 4, '#ffffff', 1, 1);
      // Butt cap
      px(ctx, 3, 19, '#fbbf24', 2, 2);
      break;
    }
    case 'fist': {
      // Armored spiked knuckle / gauntlet
      px(ctx, 4, 6, OUTLINE, 16, 14);
      px(ctx, 5, 7, dark, 14, 9);
      px(ctx, 6, 7, base, 12, 7);
      px(ctx, 7, 8, light, 10, 3);
      // Knuckle plates & spikes
      px(ctx, 6, 5, OUTLINE, 3, 3);
      px(ctx, 10, 4, OUTLINE, 4, 4);
      px(ctx, 15, 5, OUTLINE, 3, 3);
      px(ctx, 7, 6, '#fbbf24', 1, 2);
      px(ctx, 11, 5, '#fef08a', 2, 3);
      px(ctx, 16, 6, '#fbbf24', 1, 2);
      // Finger seams
      px(ctx, 9, 10, OUTLINE, 1, 4);
      px(ctx, 12, 10, OUTLINE, 1, 4);
      px(ctx, 15, 10, OUTLINE, 1, 4);
      // Leather wrist cuff
      px(ctx, 6, 16, '#78350f', 12, 3);
      px(ctx, 8, 17, '#fbbf24', 8, 1);
      break;
    }
    case 'bow': {
      // Recurve bow + nocked arrow
      px(ctx, 6, 2, OUTLINE, 8, 4);
      px(ctx, 11, 5, OUTLINE, 5, 14);
      px(ctx, 6, 18, OUTLINE, 8, 4);
      // Bow limbs
      px(ctx, 7, 3, '#78350f', 5, 2);
      px(ctx, 10, 4, '#92400e', 3, 2);
      px(ctx, 12, 6, '#b45309', 3, 12);
      px(ctx, 13, 9, '#fbbf24', 2, 6); // Grip wrap
      px(ctx, 10, 18, '#92400e', 3, 2);
      px(ctx, 7, 19, '#78350f', 5, 2);
      // Bowstring
      px(ctx, 7, 5, '#e2e8f0', 1, 14);
      // Nocked arrow
      px(ctx, 4, 11, OUTLINE, 16, 3);
      px(ctx, 5, 12, '#cbd5e1', 11, 1);
      px(ctx, 4, 11, '#ef4444', 3, 3); // Fletching
      px(ctx, 16, 11, base, 3, 3); // Arrowhead
      px(ctx, 18, 12, gleam, 2, 1);
      break;
    }
    case 'dagger': {
      // Curved assassin dirk
      for (let i = 0; i < 8; i++) {
        px(ctx, 9 + i - 1, 12 - i - 1, OUTLINE, 4, 4);
      }
      px(ctx, 16, 3, OUTLINE, 4, 4);
      for (let i = 0; i < 8; i++) {
        px(ctx, 9 + i, 12 - i, dark, 2, 2);
        px(ctx, 9 + i, 11 - i, base, 2, 1);
        px(ctx, 10 + i, 11 - i, gleam, 1, 1);
      }
      px(ctx, 17, 4, '#ffffff', 1, 1);
      // Guard & dark-wrapped hilt
      px(ctx, 6, 12, OUTLINE, 6, 6);
      px(ctx, 7, 13, '#64748b', 4, 2);
      px(ctx, 8, 15, '#94a3b8', 2, 2);
      px(ctx, 4, 16, OUTLINE, 5, 5);
      px(ctx, 5, 17, '#334155', 3, 3);
      px(ctx, 4, 19, '#fbbf24', 2, 2);
      break;
    }
    case 'harp': {
      // Gilded concert harp with glowing strings
      px(ctx, 4, 3, OUTLINE, 16, 18);
      // Frame
      px(ctx, 5, 4, '#b45309', 13, 3);
      px(ctx, 6, 4, '#fbbf24', 11, 2);
      px(ctx, 7, 5, '#fef08a', 6, 1);
      px(ctx, 5, 6, '#d97706', 3, 13);
      px(ctx, 6, 7, '#fbbf24', 1, 11);
      px(ctx, 16, 6, dark, 3, 12);
      px(ctx, 16, 7, base, 2, 10);
      px(ctx, 5, 17, '#b45309', 13, 3);
      px(ctx, 6, 18, '#fbbf24', 11, 1);
      // Interior dark backing + 4 strings
      px(ctx, 8, 7, '#0f172a', 8, 10);
      px(ctx, 9, 7, '#e0f2fe', 1, 10);
      px(ctx, 11, 7, '#bae6fd', 1, 10);
      px(ctx, 13, 7, '#e0f2fe', 1, 10);
      px(ctx, 15, 7, '#fef08a', 1, 10);
      break;
    }
    case 'orb': {
      // Levitating astral orb in gilded filigree cradle
      px(ctx, 5, 3, OUTLINE, 14, 14);
      px(ctx, 6, 4, dark, 12, 12);
      px(ctx, 7, 5, base, 10, 10);
      px(ctx, 8, 6, light, 6, 6);
      px(ctx, 9, 7, '#ffffff', 3, 3);
      // Inner arcane ring
      px(ctx, 12, 11, gleam, 3, 2);
      // Gold stand
      px(ctx, 4, 16, OUTLINE, 16, 5);
      px(ctx, 6, 17, '#b45309', 12, 3);
      px(ctx, 7, 17, '#fbbf24', 10, 2);
      px(ctx, 10, 18, '#fef08a', 4, 1);
      break;
    }
  }

  const url = canvas.toDataURL();
  iconCache.set(key, url);
  return url;
}

export function getArmorIconUrl(armorId: string): string {
  const key = `arm24|${armorId}`;
  const cached = iconCache.get(key);
  if (cached) return cached;

  const { canvas, ctx } = makeCanvas(24, 24);

  // Helper to draw a standard cuirass silhouette with custom colors
  const drawCuirass = (main: string, shade: string, hi: string, trim: string) => {
    px(ctx, 5, 3, OUTLINE, 14, 18);
    px(ctx, 3, 5, OUTLINE, 18, 7);
    // Neck cutout
    px(ctx, 9, 3, '#0b1120', 6, 3);
    // Shoulders
    px(ctx, 4, 6, shade, 16, 5);
    px(ctx, 4, 6, hi, 4, 3);
    px(ctx, 16, 6, hi, 4, 3);
    // Torso
    px(ctx, 6, 6, shade, 12, 14);
    px(ctx, 7, 6, main, 10, 12);
    px(ctx, 8, 7, hi, 3, 6);
    // Belt / Trim
    px(ctx, 6, 15, trim, 12, 2);
    px(ctx, 10, 14, '#fef08a', 4, 3);
  };

  switch (armorId) {
    case 'arm_leather': {
      drawCuirass('#b45309', '#78350f', '#d97706', '#451a03');
      // Crossed leather straps & brass buckle
      px(ctx, 9, 7, '#d97706', 2, 8);
      px(ctx, 13, 7, '#d97706', 2, 8);
      px(ctx, 10, 15, '#fbbf24', 4, 2);
      break;
    }
    case 'arm_iron_plate': {
      drawCuirass('#94a3b8', '#475569', '#e2e8f0', '#fbbf24');
      // Center ridge & rivets
      px(ctx, 11, 7, '#f8fafc', 2, 8);
      px(ctx, 7, 8, '#cbd5e1', 1, 1);
      px(ctx, 16, 8, '#cbd5e1', 1, 1);
      break;
    }
    case 'arm_leather_vest': {
      drawCuirass('#16a34a', '#14532d', '#4ade80', '#78350f');
      // Wind-crest gold clasp
      px(ctx, 10, 8, '#fde047', 4, 4);
      px(ctx, 11, 9, '#fef9c3', 2, 2);
      break;
    }
    case 'arm_mage_robe': {
      // Arcane robe with flared sleeves & star-rune stole
      px(ctx, 6, 3, OUTLINE, 12, 19);
      px(ctx, 3, 6, OUTLINE, 18, 8);
      px(ctx, 4, 7, '#5b21b6', 16, 6);
      px(ctx, 7, 4, '#6d28d9', 10, 17);
      px(ctx, 8, 5, '#7c3aed', 8, 15);
      // Gold collar & vertical rune sash
      px(ctx, 9, 4, '#fbbf24', 6, 3);
      px(ctx, 11, 7, '#fde047', 2, 13);
      px(ctx, 10, 10, '#38bdf8', 4, 2);
      break;
    }
    case 'arm_wing_boots': {
      // Enchanted winged greaves/boots
      px(ctx, 4, 5, OUTLINE, 11, 15);
      px(ctx, 9, 13, OUTLINE, 8, 7);
      // Boot body
      px(ctx, 5, 6, '#0284c7', 7, 12);
      px(ctx, 6, 6, '#38bdf8', 4, 10);
      px(ctx, 5, 16, '#0369a1', 11, 3);
      px(ctx, 6, 17, '#7dd3fc', 8, 1);
      // Feathered wing on side
      px(ctx, 12, 4, OUTLINE, 9, 9);
      px(ctx, 13, 5, '#e0f2fe', 7, 3);
      px(ctx, 12, 8, '#bae6fd', 6, 2);
      px(ctx, 12, 10, '#ffffff', 4, 2);
      break;
    }
    case 'arm_mithril_mail': {
      drawCuirass('#bae6fd', '#0284c7', '#f0f9ff', '#38bdf8');
      // Chainmail diamond pattern
      for (let y = 7; y <= 13; y += 2) {
        for (let x = 8; x <= 15; x += 2) {
          px(ctx, x, y, '#7dd3fc', 1, 1);
        }
      }
      break;
    }
    case 'arm_shadow_cloak': {
      // Hooded assassin cloak
      px(ctx, 6, 2, OUTLINE, 12, 20);
      px(ctx, 3, 7, OUTLINE, 18, 13);
      px(ctx, 7, 3, '#1e1b4b', 10, 18);
      px(ctx, 4, 8, '#312e81', 16, 11);
      px(ctx, 8, 5, '#0f172a', 8, 5); // Hood shadow
      px(ctx, 10, 10, '#a855f7', 4, 3); // Amethyst clasp
      px(ctx, 11, 11, '#e9d5ff', 2, 1);
      break;
    }
    case 'arm_dragon_scale': {
      drawCuirass('#dc2626', '#7f1d1d', '#f87171', '#fbbf24');
      // Horned pauldrons & scale ribs
      px(ctx, 3, 3, '#fef08a', 2, 4);
      px(ctx, 19, 3, '#fef08a', 2, 4);
      px(ctx, 9, 8, '#f59e0b', 6, 2);
      px(ctx, 9, 11, '#fbbf24', 6, 2);
      break;
    }
    case 'arm_astral_mantle': {
      // Cosmic mantle with starfield & cyan gem
      px(ctx, 5, 2, OUTLINE, 14, 20);
      px(ctx, 3, 6, OUTLINE, 18, 12);
      px(ctx, 6, 3, '#1e1b4b', 12, 18);
      px(ctx, 4, 7, '#312e81', 16, 10);
      px(ctx, 7, 5, '#4338ca', 10, 12);
      // Gold constellation & cyan gem
      px(ctx, 10, 7, '#38bdf8', 4, 4);
      px(ctx, 11, 8, '#e0f2fe', 2, 2);
      px(ctx, 7, 13, '#fde047', 2, 2);
      px(ctx, 15, 11, '#fde047', 2, 2);
      px(ctx, 11, 15, '#fbbf24', 2, 4);
      break;
    }
    default: {
      // arm_aether_plate: dark gunmetal automaton armor with glowing cyan core
      drawCuirass('#475569', '#1e293b', '#94a3b8', '#38bdf8');
      px(ctx, 10, 8, OUTLINE, 4, 5);
      px(ctx, 10, 9, '#06b6d4', 4, 3);
      px(ctx, 11, 9, '#e0f2fe', 2, 2);
      break;
    }
  }

  const url = canvas.toDataURL();
  iconCache.set(key, url);
  return url;
}

export function getItemIconUrl(itemId: string): string {
  const key = `itm24|${itemId}`;
  const cached = iconCache.get(key);
  if (cached) return cached;

  const { canvas, ctx } = makeCanvas(24, 24);

  if (itemId.includes('repair')) {
    // Magitek repair core: octagonal bronze/steel gear with glowing cyan crystal
    px(ctx, 6, 3, OUTLINE, 12, 18);
    px(ctx, 3, 6, OUTLINE, 18, 12);
    px(ctx, 7, 4, '#64748b', 10, 16);
    px(ctx, 4, 7, '#475569', 16, 10);
    px(ctx, 6, 6, '#94a3b8', 12, 12);
    // Gold gear teeth accents
    px(ctx, 10, 4, '#fbbf24', 4, 2);
    px(ctx, 10, 18, '#fbbf24', 4, 2);
    px(ctx, 4, 10, '#fbbf24', 2, 4);
    px(ctx, 18, 10, '#fbbf24', 2, 4);
    // Glowing cyan star-core
    px(ctx, 8, 8, OUTLINE, 8, 8);
    px(ctx, 9, 9, '#0284c7', 6, 6);
    px(ctx, 10, 10, '#38bdf8', 4, 4);
    px(ctx, 11, 10, '#e0f2fe', 2, 2);
  } else if (itemId.includes('mp') || itemId.includes('ether')) {
    // Faceted sapphire ether crystal
    px(ctx, 9, 2, OUTLINE, 6, 4);
    px(ctx, 7, 5, OUTLINE, 10, 12);
    px(ctx, 9, 16, OUTLINE, 6, 5);
    px(ctx, 10, 3, '#60a5fa', 4, 3);
    px(ctx, 8, 6, '#2563eb', 8, 10);
    px(ctx, 9, 7, '#3b82f6', 5, 8);
    px(ctx, 9, 7, '#93c5fd', 2, 6);
    px(ctx, 10, 17, '#1d4ed8', 4, 3);
    px(ctx, 10, 6, '#ffffff', 1, 2);
    // Sparkles
    px(ctx, 4, 7, '#bae6fd', 2, 2);
    px(ctx, 18, 13, '#bae6fd', 2, 2);
  } else if (itemId.includes('panacea')) {
    // Ornate golden elixir vial
    px(ctx, 9, 2, OUTLINE, 6, 4);
    px(ctx, 5, 7, OUTLINE, 14, 14);
    // Cork & neck
    px(ctx, 10, 3, '#fde047', 4, 3);
    px(ctx, 9, 6, '#b45309', 6, 2);
    // Golden flask
    px(ctx, 6, 8, '#d97706', 12, 12);
    px(ctx, 7, 9, '#eab308', 10, 10);
    px(ctx, 8, 10, '#fef08a', 4, 6);
    // Emerald cross emblem
    px(ctx, 11, 11, '#22c55e', 2, 6);
    px(ctx, 9, 13, '#22c55e', 6, 2);
    px(ctx, 11, 13, '#bbf7d0', 2, 2);
  } else {
    // HP Potion: crimson glass flask with cork & highlight
    px(ctx, 9, 2, OUTLINE, 6, 4);
    px(ctx, 5, 7, OUTLINE, 14, 14);
    px(ctx, 10, 3, '#b45309', 4, 2); // Cork
    px(ctx, 9, 5, '#cbd5e1', 6, 3); // Glass rim
    px(ctx, 6, 8, '#991b1b', 12, 12);
    px(ctx, 7, 10, '#dc2626', 10, 9);
    px(ctx, 8, 11, '#ef4444', 6, 6);
    px(ctx, 8, 11, '#fca5a5', 2, 4);
    px(ctx, 8, 9, '#ffffff', 2, 1); // Glass glint
  }

  const url = canvas.toDataURL();
  iconCache.set(key, url);
  return url;
}

export function getStoneFloorPatternUrl(): string {
  if (stoneFloorCache) return stoneFloorCache;
  const { canvas, ctx } = makeCanvas(64, 32);
  px(ctx, 0, 0, '#090f1d', 64, 32);

  const drawDiamond = (cx: number, cy: number, fill: string, edgeLight: string, edgeDark: string) => {
    for (let dy = -7; dy <= 7; dy++) {
      const halfW = 14 - Math.abs(dy) * 2;
      if (halfW > 0) {
        px(ctx, cx - halfW, cy + dy, fill, halfW * 2, 1);
        const edge = dy < 0 ? edgeLight : edgeDark;
        px(ctx, cx - halfW, cy + dy, edge, 1, 1);
        px(ctx, cx + halfW - 1, cy + dy, edge, 1, 1);
      }
    }
    // Subtle stone speckles
    px(ctx, cx - 3, cy - 1, edgeLight, 2, 1);
    px(ctx, cx + 2, cy + 2, edgeDark, 2, 1);
  };

  drawDiamond(32, 16, '#1e293b', '#334155', '#0f172a');
  drawDiamond(0, 0, '#172033', '#2d3b52', '#0f172a');
  drawDiamond(64, 0, '#172033', '#2d3b52', '#0f172a');
  drawDiamond(0, 32, '#172033', '#2d3b52', '#0f172a');
  drawDiamond(64, 32, '#172033', '#2d3b52', '#0f172a');

  stoneFloorCache = canvas.toDataURL();
  return stoneFloorCache;
}

export function getStatusIconUrl(status: StatusEffect): string {
  const key = `sts24|${status}`;
  const cached = iconCache.get(key);
  if (cached) return cached;

  const { canvas, ctx } = makeCanvas(24, 24);

  switch (status) {
    case 'poison': {
      // Venomous skull + drip
      px(ctx, 6, 3, OUTLINE, 12, 13);
      px(ctx, 5, 5, OUTLINE, 14, 8);
      px(ctx, 7, 4, '#a855f7', 10, 9);
      px(ctx, 6, 6, '#c084fc', 12, 5);
      px(ctx, 8, 13, '#9333ea', 8, 3);
      // Hollow eyes & nose
      px(ctx, 8, 8, OUTLINE, 3, 3);
      px(ctx, 13, 8, OUTLINE, 3, 3);
      px(ctx, 11, 11, OUTLINE, 2, 2);
      // Toxic droplets
      px(ctx, 7, 17, '#a855f7', 3, 4);
      px(ctx, 14, 18, '#c084fc', 2, 3);
      break;
    }
    case 'bleed': {
      // Crimson blood drops
      px(ctx, 10, 3, OUTLINE, 4, 4);
      px(ctx, 8, 7, OUTLINE, 8, 12);
      px(ctx, 11, 4, '#ef4444', 2, 3);
      px(ctx, 9, 8, '#dc2626', 6, 10);
      px(ctx, 10, 10, '#ef4444', 4, 6);
      px(ctx, 10, 9, '#fca5a5', 2, 3);
      px(ctx, 5, 13, '#b91c1c', 3, 5);
      px(ctx, 16, 14, '#ef4444', 3, 4);
      break;
    }
    case 'sleep': {
      // Staggered Zzz
      // Large Z
      px(ctx, 11, 3, OUTLINE, 9, 7);
      px(ctx, 12, 4, '#bfdbfe', 7, 1);
      px(ctx, 16, 5, '#93c5fd', 2, 1);
      px(ctx, 14, 6, '#93c5fd', 2, 1);
      px(ctx, 12, 7, '#60a5fa', 2, 1);
      px(ctx, 12, 8, '#60a5fa', 7, 1);
      // Medium Z
      px(ctx, 5, 9, OUTLINE, 7, 6);
      px(ctx, 6, 10, '#93c5fd', 5, 1);
      px(ctx, 8, 11, '#60a5fa', 2, 1);
      px(ctx, 7, 12, '#60a5fa', 2, 1);
      px(ctx, 6, 13, '#3b82f6', 5, 1);
      // Small Z
      px(ctx, 12, 15, OUTLINE, 6, 6);
      px(ctx, 13, 16, '#60a5fa', 4, 1);
      px(ctx, 14, 17, '#3b82f6', 2, 1);
      px(ctx, 13, 19, '#3b82f6', 4, 1);
      break;
    }
    case 'silence': {
      // Speech bubble crossed out
      px(ctx, 3, 4, OUTLINE, 18, 12);
      px(ctx, 6, 16, OUTLINE, 5, 4);
      px(ctx, 4, 5, '#e2e8f0', 16, 10);
      px(ctx, 7, 15, '#cbd5e1', 3, 3);
      // Red X
      for (let i = 0; i < 8; i++) {
        px(ctx, 8 + i, 6 + i, '#ef4444', 2, 2);
        px(ctx, 15 - i, 6 + i, '#ef4444', 2, 2);
      }
      break;
    }
    case 'blind': {
      // Eye with red slash
      px(ctx, 3, 8, OUTLINE, 18, 8);
      px(ctx, 6, 6, OUTLINE, 12, 12);
      px(ctx, 4, 9, '#cbd5e1', 16, 6);
      px(ctx, 7, 7, '#f8fafc', 10, 10);
      px(ctx, 10, 10, '#334155', 4, 4);
      px(ctx, 11, 11, '#0f172a', 2, 2);
      for (let i = 0; i < 14; i++) {
        px(ctx, 4 + i, 18 - i, OUTLINE, 3, 2);
        px(ctx, 5 + i, 18 - i, '#ef4444', 2, 2);
      }
      break;
    }
    case 'slow': {
      // Icy blue hourglass
      px(ctx, 5, 3, OUTLINE, 14, 18);
      px(ctx, 6, 4, '#94a3b8', 12, 2);
      px(ctx, 6, 18, '#94a3b8', 12, 2);
      px(ctx, 7, 6, '#38bdf8', 10, 4);
      px(ctx, 9, 10, '#0284c7', 6, 4);
      px(ctx, 7, 14, '#38bdf8', 10, 4);
      px(ctx, 9, 15, '#bae6fd', 6, 2);
      break;
    }
    case 'immobilize': {
      // Heavy iron shackles
      px(ctx, 3, 7, OUTLINE, 7, 10);
      px(ctx, 14, 7, OUTLINE, 7, 10);
      px(ctx, 4, 8, '#94a3b8', 5, 8);
      px(ctx, 15, 8, '#94a3b8', 5, 8);
      px(ctx, 5, 10, '#0f172a', 3, 4);
      px(ctx, 16, 10, '#0f172a', 3, 4);
      // Amber chain & lock
      px(ctx, 9, 10, OUTLINE, 6, 4);
      px(ctx, 10, 11, '#f59e0b', 4, 2);
      break;
    }
    case 'disable': {
      // Sword crossed out by red bar
      for (let i = 0; i < 10; i++) {
        px(ctx, 16 - i, 4 + i, '#cbd5e1', 2, 2);
      }
      px(ctx, 5, 13, '#78350f', 4, 4);
      px(ctx, 7, 12, '#fbbf24', 3, 3);
      for (let i = 0; i < 14; i++) {
        px(ctx, 4 + i, 4 + i, OUTLINE, 3, 2);
        px(ctx, 5 + i, 4 + i, '#ef4444', 2, 2);
      }
      break;
    }
    case 'petrify': {
      // Cracked granite stone block
      px(ctx, 4, 4, OUTLINE, 16, 16);
      px(ctx, 5, 5, '#64748b', 14, 14);
      px(ctx, 6, 6, '#94a3b8', 11, 11);
      px(ctx, 6, 6, '#cbd5e1', 5, 3);
      // Jagged crack
      px(ctx, 11, 5, '#1e293b', 2, 4);
      px(ctx, 12, 9, '#1e293b', 2, 3);
      px(ctx, 10, 12, '#1e293b', 2, 4);
      px(ctx, 11, 16, '#1e293b', 2, 3);
      break;
    }
    case 'charm': {
      // Radiant pink heart
      px(ctx, 4, 5, OUTLINE, 7, 7);
      px(ctx, 13, 5, OUTLINE, 7, 7);
      px(ctx, 5, 8, OUTLINE, 14, 8);
      px(ctx, 8, 15, OUTLINE, 8, 5);
      px(ctx, 5, 6, '#f472b6', 5, 5);
      px(ctx, 14, 6, '#f472b6', 5, 5);
      px(ctx, 6, 9, '#ec4899', 12, 6);
      px(ctx, 9, 15, '#db2777', 6, 3);
      px(ctx, 11, 18, '#be185d', 2, 2);
      px(ctx, 6, 7, '#fbcfe8', 2, 2);
      break;
    }
    case 'haste': {
      // Golden speed chevrons / wing
      px(ctx, 3, 12, OUTLINE, 14, 5);
      px(ctx, 6, 8, OUTLINE, 13, 5);
      px(ctx, 10, 4, OUTLINE, 10, 5);
      px(ctx, 4, 13, '#f59e0b', 12, 3);
      px(ctx, 7, 9, '#fbbf24', 11, 3);
      px(ctx, 11, 5, '#fde047', 8, 3);
      px(ctx, 13, 6, '#fef9c3', 4, 1);
      break;
    }
    case 'regen': {
      // Emerald leaf + golden healing sparkles
      px(ctx, 6, 5, OUTLINE, 12, 12);
      px(ctx, 5, 13, OUTLINE, 5, 6);
      px(ctx, 7, 6, '#16a34a', 10, 10);
      px(ctx, 9, 7, '#22c55e', 7, 7);
      px(ctx, 11, 8, '#4ade80', 4, 4);
      px(ctx, 6, 15, '#15803d', 3, 3);
      // Golden plus sparkles
      px(ctx, 16, 4, '#fde047', 4, 2);
      px(ctx, 17, 3, '#fde047', 2, 4);
      px(ctx, 4, 6, '#fef08a', 2, 2);
      break;
    }
    case 'shield': {
      // Cyan/steel kite shield
      px(ctx, 4, 3, OUTLINE, 16, 12);
      px(ctx, 6, 14, OUTLINE, 12, 5);
      px(ctx, 9, 18, OUTLINE, 6, 3);
      px(ctx, 5, 4, '#0891b2', 14, 10);
      px(ctx, 7, 14, '#0e7490', 10, 4);
      px(ctx, 10, 18, '#155e75', 4, 2);
      // Specular & rim
      px(ctx, 6, 5, '#06b6d4', 12, 8);
      px(ctx, 7, 6, '#67e8f9', 4, 6);
      px(ctx, 8, 7, '#cffafe', 2, 3);
      break;
    }
    case 'performing': {
      // Golden twin musical notes
      px(ctx, 7, 4, OUTLINE, 11, 15);
      px(ctx, 4, 13, OUTLINE, 7, 6);
      px(ctx, 12, 11, OUTLINE, 7, 6);
      // Beam & stems
      px(ctx, 8, 5, '#fbbf24', 9, 3);
      px(ctx, 9, 5, '#fef08a', 7, 1);
      px(ctx, 8, 7, '#f59e0b', 2, 9);
      px(ctx, 15, 7, '#f59e0b', 2, 7);
      // Note heads
      px(ctx, 5, 14, '#fde047', 5, 4);
      px(ctx, 13, 12, '#fde047', 5, 4);
      px(ctx, 6, 15, '#ffffff', 2, 1);
      px(ctx, 14, 13, '#ffffff', 2, 1);
      break;
    }
  }

  const url = canvas.toDataURL();
  iconCache.set(key, url);
  return url;
}
