import * as THREE from 'three';
import {
  BeastSubRace,
  EnemyVisualKind,
  JobId,
  RaceId,
  WeaponType,
} from '../types/game';

export type SpritePose =
  | 'idle0'
  | 'idle1'
  | 'idle2'
  | 'idle3'
  | 'walk0'
  | 'walk1'
  | 'walk2'
  | 'walk3'
  | 'attack0'
  | 'attack1'
  | 'attack2'
  | 'attack3'
  | 'cast0'
  | 'cast1'
  | 'cast2'
  | 'cast3'
  | 'hurt'
  | 'idle'
  | 'walk1_old'
  | 'attack'
  | 'cast';

type CanonicalPose =
  | 'idle0'
  | 'idle1'
  | 'idle2'
  | 'idle3'
  | 'walk0'
  | 'walk1'
  | 'walk2'
  | 'walk3'
  | 'attack0'
  | 'attack1'
  | 'attack2'
  | 'attack3'
  | 'cast0'
  | 'cast1'
  | 'cast2'
  | 'cast3'
  | 'hurt';

const spriteTextureCache = new Map<string, THREE.CanvasTexture>();
const spriteDataUrlCache = new Map<string, string>();

const W = 32;
const H = 40;
const OUTLINE = '#16121e';

interface Tone3 {
  hi: string;
  base: string;
  dark: string;
  deep?: string;
}

function normalizePose(pose: SpritePose): CanonicalPose {
  switch (pose) {
    case 'idle':
      return 'idle0';
    case 'walk1_old':
      return 'walk1';
    case 'attack':
      return 'attack1';
    case 'cast':
      return 'cast1';
    default:
      return pose;
  }
}

function makeCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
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

function px(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, w = 1, h = 1): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/** Draws an outlined rectangle with 3-tone warm shading (top-left highlight, base, bottom-right shadow). */
function box3(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  tone: Tone3,
  outline = OUTLINE
): void {
  px(ctx, x, y, outline, w, h);
  if (w > 2 && h > 2) {
    px(ctx, x + 1, y + 1, tone.base, w - 2, h - 2);
    px(ctx, x + 1, y + 1, tone.hi, w - 2, 1);
    px(ctx, x + 1, y + 1, tone.hi, 1, Math.max(1, h - 3));
    px(ctx, x + 1, y + h - 2, tone.dark, w - 2, 1);
    px(ctx, x + w - 2, y + 2, tone.dark, 1, Math.max(1, h - 3));
  }
}

const JOB_PALETTE: Record<JobId, Tone3 & { trimHi: string; trim: string; trimDark: string; cape?: string }> = {
  swordsman:      { hi: '#60a5fa', base: '#2563eb', dark: '#1e3a8a', trimHi: '#fde68a', trim: '#f59e0b', trimDark: '#b45309', cape: '#991b1b' },
  mage:           { hi: '#a78bfa', base: '#6d28d9', dark: '#3b0764', trimHi: '#fef08a', trim: '#eab308', trimDark: '#a16207', cape: '#4c1d95' },
  monk:           { hi: '#fb923c', base: '#d97706', dark: '#78350f', trimHi: '#fef9c3', trim: '#fde047', trimDark: '#ca8a04' },
  hunter:         { hi: '#4ade80', base: '#15803d', dark: '#14532d', trimHi: '#fde68a', trim: '#d97706', trimDark: '#78350f', cape: '#166534' },
  thief:          { hi: '#64748b', base: '#334155', dark: '#0f172a', trimHi: '#cbd5e1', trim: '#94a3b8', trimDark: '#475569', cape: '#1e293b' },
  bard:           { hi: '#f472b6', base: '#db2777', dark: '#831843', trimHi: '#fef08a', trim: '#fbbf24', trimDark: '#b45309', cape: '#9d174d' },
  illusionist:    { hi: '#67e8f9', base: '#0891b2', dark: '#164e63', trimHi: '#f0f9ff', trim: '#bae6fd', trimDark: '#0284c7', cape: '#155e75' },
  summoner:       { hi: '#fde047', base: '#ca8a04', dark: '#713f12', trimHi: '#86efac', trim: '#22c55e', trimDark: '#15803d', cape: '#854d0e' },
  knight:         { hi: '#cbd5e1', base: '#64748b', dark: '#334155', trimHi: '#f8fafc', trim: '#94a3b8', trimDark: '#1e293b', cape: '#1e3a8a' },
  alchemist:      { hi: '#2dd4bf', base: '#0f766e', dark: '#134e4a', trimHi: '#fde68a', trim: '#f59e0b', trimDark: '#92400e', cape: '#115e59' },
  paladin:        { hi: '#ffffff', base: '#e2e8f0', dark: '#94a3b8', trimHi: '#fef08a', trim: '#eab308', trimDark: '#a16207', cape: '#1d4ed8' },
  spellblade:     { hi: '#818cf8', base: '#4338ca', dark: '#1e1b4b', trimHi: '#7dd3fc', trim: '#0ea5e9', trimDark: '#0369a1', cape: '#312e81' },
  tactician:      { hi: '#60a5fa', base: '#1e40af', dark: '#172554', trimHi: '#fde68a', trim: '#d97706', trimDark: '#78350f', cape: '#1e293b' },
  wind_dancer:    { hi: '#6ee7b7', base: '#10b981', dark: '#065f46', trimHi: '#fef9c3', trim: '#fde047', trimDark: '#ca8a04' },
  druid:          { hi: '#4ade80', base: '#166534', dark: '#052e16', trimHi: '#bef264', trim: '#84cc16', trimDark: '#3f6212', cape: '#3f2818' },
  astral_sage:    { hi: '#818cf8', base: '#3730a3', dark: '#1e1b4b', trimHi: '#fef08a', trim: '#facc15', trimDark: '#a16207', cape: '#312e81' },
  berserker:      { hi: '#ef4444', base: '#991b1b', dark: '#450a0a', trimHi: '#fed7aa', trim: '#c2410c', trimDark: '#7c2d12' },
  dragon_lancer:  { hi: '#f87171', base: '#b91c1c', dark: '#450a0a', trimHi: '#fef08a', trim: '#eab308', trimDark: '#854d0e', cape: '#7f1d1d' },
  sky_raider:     { hi: '#38bdf8', base: '#0369a1', dark: '#0c4a6e', trimHi: '#f8fafc', trim: '#cbd5e1', trimDark: '#64748b', cape: '#075985' },
  aether_gunner:  { hi: '#22d3ee', base: '#0e7490', dark: '#164e63', trimHi: '#fde68a', trim: '#d97706', trimDark: '#78350f', cape: '#155e75' },
  runic_sentinel: { hi: '#94a3b8', base: '#475569', dark: '#1e293b', trimHi: '#7dd3fc', trim: '#38bdf8', trimDark: '#0284c7', cape: '#0f172a' },
  chrono_core:    { hi: '#fbbf24', base: '#b45309', dark: '#451a03', trimHi: '#fef9c3', trim: '#fde047', trimDark: '#713f12', cape: '#78350f' },
};

function getRaceSkin(race: RaceId, subRace?: BeastSubRace): Tone3 {
  if (race === 'elf') {
    return { hi: '#fff4eb', base: '#f7d8c4', dark: '#cfa082' };
  }
  if (race === 'beastfolk' && subRace === 'dragonkin') {
    return { hi: '#f87171', base: '#dc2626', dark: '#881337' };
  }
  if (race === 'beastfolk' && subRace === 'avian') {
    return { hi: '#ffffff', base: '#e2e8f0', dark: '#94a3b8' };
  }
  if (race === 'automaton') {
    return { hi: '#cbd5e1', base: '#94a3b8', dark: '#475569' };
  }
  return { hi: '#fde6c8', base: '#f2c28e', dark: '#c68652' };
}

interface PoseOffsets {
  dx: number;
  dy: number;
  legLX: number;
  legLY: number;
  legRX: number;
  legRY: number;
  armLX: number;
  armLY: number;
  armRX: number;
  armRY: number;
  wingShift: number;
  capeSwing: number;
}

function getPoseOffsets(pose: CanonicalPose): PoseOffsets {
  switch (pose) {
    case 'idle0':
      return { dx: 0, dy: 0, legLX: 0, legLY: 0, legRX: 0, legRY: 0, armLX: 0, armLY: 0, armRX: 0, armRY: 0, wingShift: 0, capeSwing: 0 };
    case 'idle1':
      return { dx: 0, dy: 0, legLX: 0, legLY: 0, legRX: 0, legRY: 0, armLX: 0, armLY: 0, armRX: 0, armRY: -1, wingShift: -1, capeSwing: 1 };
    case 'idle2':
      return { dx: 0, dy: -1, legLX: 0, legLY: 1, legRX: 0, legRY: 1, armLX: 0, armLY: 1, armRX: 0, armRY: 0, wingShift: -2, capeSwing: 1 };
    case 'idle3':
      return { dx: 0, dy: 0, legLX: 0, legLY: 0, legRX: 0, legRY: 0, armLX: 0, armLY: 0, armRX: 0, armRY: 0, wingShift: -1, capeSwing: 0 };
    case 'walk0':
      return { dx: 0, dy: 0, legLX: -2, legLY: -2, legRX: 2, legRY: 0, armLX: 1, armLY: 0, armRX: -1, armRY: -1, wingShift: -1, capeSwing: -1 };
    case 'walk1':
      return { dx: 0, dy: -1, legLX: 0, legLY: -1, legRX: 0, legRY: 0, armLX: 0, armLY: 0, armRX: 0, armRY: 0, wingShift: 0, capeSwing: 0 };
    case 'walk2':
      return { dx: 0, dy: 0, legLX: 2, legLY: 0, legRX: -2, legRY: -2, armLX: -1, armLY: -1, armRX: 1, armRY: 0, wingShift: 1, capeSwing: 1 };
    case 'walk3':
      return { dx: 0, dy: -1, legLX: 0, legLY: 0, legRX: 0, legRY: -1, armLX: 0, armLY: 0, armRX: 0, armRY: 0, wingShift: 0, capeSwing: 0 };
    case 'attack0':
      return { dx: -1, dy: 0, legLX: -1, legLY: 0, legRX: 1, legRY: 0, armLX: 0, armLY: -1, armRX: -2, armRY: -3, wingShift: 0, capeSwing: 1 };
    case 'attack1':
      return { dx: 2, dy: 0, legLX: -2, legLY: 0, legRX: 2, legRY: 0, armLX: -1, armLY: -1, armRX: 2, armRY: -2, wingShift: -1, capeSwing: -2 };
    case 'attack2':
      return { dx: 3, dy: 1, legLX: -2, legLY: 0, legRX: 2, legRY: 0, armLX: -1, armLY: 0, armRX: 3, armRY: 0, wingShift: -1, capeSwing: -2 };
    case 'attack3':
      return { dx: 1, dy: 0, legLX: -1, legLY: 0, legRX: 1, legRY: 0, armLX: 0, armLY: 0, armRX: 1, armRY: 1, wingShift: 0, capeSwing: -1 };
    case 'cast0':
      return { dx: 0, dy: 0, legLX: 0, legLY: 0, legRX: 0, legRY: 0, armLX: -1, armLY: -2, armRX: 1, armRY: -2, wingShift: -1, capeSwing: 0 };
    case 'cast1':
      return { dx: 0, dy: -1, legLX: 0, legLY: 0, legRX: 0, legRY: 0, armLX: -1, armLY: -4, armRX: 1, armRY: -4, wingShift: -2, capeSwing: 1 };
    case 'cast2':
      return { dx: 0, dy: -2, legLX: 0, legLY: 1, legRX: 0, legRY: 1, armLX: -1, armLY: -6, armRX: 1, armRY: -6, wingShift: -2, capeSwing: 2 };
    case 'cast3':
      return { dx: 1, dy: -1, legLX: 0, legLY: 0, legRX: 0, legRY: 0, armLX: 0, armLY: -3, armRX: 2, armRY: -4, wingShift: -1, capeSwing: 1 };
    case 'hurt':
      return { dx: -2, dy: 1, legLX: -1, legLY: 0, legRX: 1, legRY: 0, armLX: -2, armLY: -2, armRX: 2, armRY: -2, wingShift: 1, capeSwing: 2 };
  }
}

function drawWeapon32(
  ctx: CanvasRenderingContext2D,
  weaponType: WeaponType,
  x: number,
  y: number,
  pose: CanonicalPose
): void {
  const isWindup = pose === 'attack0';
  const isSlash = pose === 'attack1' || pose === 'attack2';
  const isFollow = pose === 'attack3';
  const isCast = pose.startsWith('cast');
  const wx = isSlash ? x + 2 : isWindup ? x - 2 : isCast ? x + 1 : x;
  const wy = isCast ? y - 3 : isWindup ? y - 3 : isSlash ? y - 1 : isFollow ? y + 1 : y;

  switch (weaponType) {
    case 'sword':
    case 'rapier': {
      const bladeHi = weaponType === 'rapier' ? '#e0f2fe' : '#f8fafc';
      const bladeBase = weaponType === 'rapier' ? '#67e8f9' : '#cbd5e1';
      const bladeDark = weaponType === 'rapier' ? '#0284c7' : '#64748b';
      px(ctx, wx, wy + 2, OUTLINE, 3, 4);
      px(ctx, wx + 1, wy + 3, '#92400e', 1, 2);
      px(ctx, wx - 1, wy + 1, OUTLINE, 5, 2);
      px(ctx, wx - 1, wy + 1, '#fbbf24', 5, 1);
      if (isSlash) {
        for (let i = 0; i < 8; i++) {
          const bx = wx + 1 + Math.floor(i * 0.75);
          const by = wy - i + (pose === 'attack2' ? 3 : 0);
          px(ctx, bx - 1, by - 1, OUTLINE, 4, 2);
          px(ctx, bx, by, bladeBase, 2, 1);
          px(ctx, bx, by, bladeHi, 1, 1);
        }
      } else if (isFollow) {
        px(ctx, wx + 1, wy + 1, OUTLINE, 8, 3);
        px(ctx, wx + 2, wy + 2, bladeBase, 6, 1);
      } else {
        const bw = weaponType === 'rapier' ? 1 : 2;
        px(ctx, wx, wy - 9, OUTLINE, bw + 2, 10);
        px(ctx, wx + 1, wy - 8, bladeBase, bw, 9);
        px(ctx, wx + 1, wy - 8, bladeHi, 1, 8);
        if (bw > 1) px(ctx, wx + 2, wy - 7, bladeDark, 1, 8);
      }
      break;
    }
    case 'staff': {
      px(ctx, wx, wy - 10, OUTLINE, 3, 18);
      px(ctx, wx + 1, wy - 9, '#92400e', 1, 16);
      px(ctx, wx + 1, wy - 9, '#b45309', 1, 8);
      px(ctx, wx - 1, wy - 13, OUTLINE, 5, 5);
      px(ctx, wx, wy - 12, '#0284c7', 3, 3);
      px(ctx, wx, wy - 12, '#38bdf8', 2, 2);
      px(ctx, wx, wy - 12, '#f0f9ff', 1, 1);
      break;
    }
    case 'bow': {
      px(ctx, wx, wy - 8, OUTLINE, 3, 16);
      px(ctx, wx + 1, wy - 7, '#78350f', 1, 14);
      px(ctx, wx + 2, wy - 5, '#b45309', 1, 10);
      px(ctx, wx - 1, wy - 6, '#e2e8f0', 1, 12);
      if (isWindup || isSlash) {
        px(ctx, wx - 2, wy - 1, '#fef08a', 6, 1);
        px(ctx, wx + 4, wy - 2, '#f8fafc', 2, 3);
      }
      break;
    }
    case 'dagger': {
      px(ctx, wx, wy, OUTLINE, 3, 4);
      px(ctx, wx + 1, wy + 1, '#475569', 1, 2);
      if (isSlash) {
        px(ctx, wx + 1, wy - 4, OUTLINE, 5, 4);
        px(ctx, wx + 2, wy - 3, '#e2e8f0', 3, 2);
        px(ctx, wx + 4, wy - 3, '#ffffff', 1, 1);
      } else {
        px(ctx, wx, wy - 5, OUTLINE, 3, 6);
        px(ctx, wx + 1, wy - 4, '#cbd5e1', 1, 4);
        px(ctx, wx + 1, wy - 4, '#ffffff', 1, 2);
      }
      break;
    }
    case 'fist': {
      px(ctx, wx - 1, wy - 1, OUTLINE, 5, 5);
      px(ctx, wx, wy, '#ea580c', 3, 3);
      px(ctx, wx, wy, '#fb923c', 2, 2);
      px(ctx, wx, wy, '#fde047', 1, 1);
      break;
    }
    case 'harp': {
      px(ctx, wx - 1, wy - 7, OUTLINE, 6, 10);
      px(ctx, wx, wy - 6, '#fbbf24', 4, 1);
      px(ctx, wx, wy - 5, '#d97706', 1, 7);
      px(ctx, wx + 3, wy - 5, '#f59e0b', 1, 6);
      px(ctx, wx + 1, wy - 5, '#e0f2fe', 1, 6);
      px(ctx, wx + 2, wy - 5, '#bae6fd', 1, 6);
      break;
    }
    case 'orb': {
      px(ctx, wx - 1, wy - 4, OUTLINE, 5, 5);
      px(ctx, wx, wy - 3, '#0284c7', 3, 3);
      px(ctx, wx, wy - 3, '#38bdf8', 2, 2);
      px(ctx, wx, wy - 3, '#f0f9ff', 1, 1);
      break;
    }
  }
}

function drawJobHeadgear32(
  ctx: CanvasRenderingContext2D,
  job: JobId,
  x: number,
  y: number
): void {
  const pal = JOB_PALETTE[job];
  switch (job) {
    case 'mage': {
      box3(ctx, x - 2, y - 1, 16, 3, pal);
      box3(ctx, x, y - 4, 12, 4, pal);
      box3(ctx, x + 2, y - 7, 8, 4, pal);
      box3(ctx, x + 5, y - 9, 4, 3, { hi: pal.trimHi, base: pal.trim, dark: pal.trimDark });
      px(ctx, x + 1, y - 1, pal.trim, 10, 1);
      break;
    }
    case 'monk': {
      px(ctx, x, y + 1, OUTLINE, 12, 3);
      px(ctx, x + 1, y + 2, '#ef4444', 10, 1);
      px(ctx, x + 2, y + 2, '#fca5a5', 4, 1);
      px(ctx, x + 12, y + 2, OUTLINE, 3, 5);
      px(ctx, x + 12, y + 3, '#dc2626', 2, 3);
      break;
    }
    case 'hunter': {
      box3(ctx, x - 1, y - 1, 14, 3, pal);
      box3(ctx, x + 1, y - 3, 10, 3, pal);
      px(ctx, x + 11, y - 5, OUTLINE, 3, 5);
      px(ctx, x + 12, y - 4, '#fde047', 1, 3);
      break;
    }
    case 'thief': {
      box3(ctx, x, y - 1, 12, 4, { hi: pal.base, base: pal.dark, dark: OUTLINE });
      px(ctx, x + 1, y + 7, '#1e293b', 10, 3);
      px(ctx, x + 2, y + 7, '#475569', 8, 1);
      break;
    }
    case 'bard': {
      box3(ctx, x - 1, y - 2, 13, 4, pal);
      px(ctx, x + 11, y - 6, OUTLINE, 3, 6);
      px(ctx, x + 12, y - 5, '#fef08a', 1, 4);
      break;
    }
    case 'illusionist': {
      px(ctx, x + 1, y + 4, '#f8fafc', 10, 3);
      px(ctx, x + 1, y + 6, '#cbd5e1', 10, 1);
      px(ctx, x + 5, y + 3, '#06b6d4', 2, 2);
      px(ctx, x + 5, y + 3, '#e0f2fe', 1, 1);
      break;
    }
    case 'summoner': {
      px(ctx, x, y, OUTLINE, 12, 3);
      px(ctx, x + 1, y + 1, pal.trim, 10, 1);
      px(ctx, x + 4, y - 5, OUTLINE, 4, 6);
      px(ctx, x + 5, y - 4, '#fbbf24', 2, 4);
      px(ctx, x + 5, y - 4, '#fef9c3', 1, 2);
      break;
    }
    case 'swordsman': {
      px(ctx, x, y, OUTLINE, 12, 3);
      px(ctx, x + 1, y + 1, '#94a3b8', 10, 1);
      px(ctx, x + 2, y + 1, '#f8fafc', 3, 1);
      break;
    }
    case 'knight':
    case 'paladin': {
      box3(ctx, x - 1, y - 2, 14, 5, { hi: pal.trimHi, base: pal.trim, dark: pal.trimDark });
      px(ctx, x + 4, y - 6, OUTLINE, 4, 4);
      px(ctx, x + 5, y - 5, job === 'paladin' ? '#fde047' : '#ef4444', 2, 3);
      break;
    }
    case 'alchemist': {
      box3(ctx, x, y - 1, 12, 3, pal);
      px(ctx, x + 2, y + 2, '#0f172a', 3, 3);
      px(ctx, x + 7, y + 2, '#0f172a', 3, 3);
      px(ctx, x + 3, y + 3, '#38bdf8', 2, 2);
      px(ctx, x + 8, y + 3, '#38bdf8', 2, 2);
      break;
    }
    case 'spellblade':
    case 'tactician': {
      box3(ctx, x - 1, y - 1, 14, 3, pal);
      box3(ctx, x + 2, y - 4, 8, 3, { hi: pal.trimHi, base: pal.trim, dark: pal.trimDark });
      break;
    }
    case 'wind_dancer':
    case 'druid': {
      px(ctx, x, y, OUTLINE, 12, 3);
      px(ctx, x + 1, y + 1, pal.trim, 10, 1);
      px(ctx, x - 2, y - 2, OUTLINE, 3, 5);
      px(ctx, x - 1, y - 1, '#4ade80', 1, 3);
      px(ctx, x + 11, y - 2, OUTLINE, 3, 5);
      px(ctx, x + 12, y - 1, '#4ade80', 1, 3);
      break;
    }
    case 'astral_sage': {
      box3(ctx, x - 1, y - 2, 14, 3, pal);
      box3(ctx, x + 2, y - 6, 8, 4, { hi: pal.trimHi, base: pal.trim, dark: pal.trimDark });
      px(ctx, x + 5, y - 5, '#38bdf8', 2, 2);
      break;
    }
    case 'berserker':
    case 'dragon_lancer': {
      box3(ctx, x, y - 1, 12, 4, pal);
      px(ctx, x - 2, y - 5, OUTLINE, 3, 5);
      px(ctx, x - 1, y - 4, '#fef3c7', 1, 3);
      px(ctx, x + 11, y - 5, OUTLINE, 3, 5);
      px(ctx, x + 12, y - 4, '#fef3c7', 1, 3);
      if (job === 'dragon_lancer') {
        px(ctx, x + 5, y - 3, '#ef4444', 2, 3);
      }
      break;
    }
    case 'sky_raider': {
      box3(ctx, x, y - 1, 12, 4, pal);
      px(ctx, x + 11, y, OUTLINE, 4, 4);
      px(ctx, x + 12, y + 1, '#f8fafc', 2, 2);
      break;
    }
    case 'aether_gunner':
    case 'runic_sentinel':
    case 'chrono_core': {
      box3(ctx, x, y - 1, 12, 3, { hi: pal.trimHi, base: pal.trim, dark: pal.trimDark });
      px(ctx, x + 4, y - 4, OUTLINE, 4, 3);
      px(ctx, x + 5, y - 3, '#38bdf8', 2, 2);
      break;
    }
  }
}

function drawPoseVfx(ctx: CanvasRenderingContext2D, cx: number, pose: CanonicalPose, isEnemy = false): void {
  if (pose === 'cast0') {
    px(ctx, cx - 10, 12, '#38bdf8', 2, 2);
    px(ctx, cx + 8, 12, '#fde047', 2, 2);
  } else if (pose === 'cast1') {
    px(ctx, cx - 12, 9, '#38bdf8', 2, 2);
    px(ctx, cx + 10, 8, '#fde047', 2, 2);
    px(ctx, cx - 10, 26, '#c084fc', 2, 2);
    px(ctx, cx + 9, 25, '#38bdf8', 2, 2);
  } else if (pose === 'cast2') {
    px(ctx, cx - 13, 6, '#e0f2fe', 3, 3);
    px(ctx, cx - 12, 7, '#38bdf8', 1, 1);
    px(ctx, cx + 10, 5, '#fef9c3', 3, 3);
    px(ctx, cx + 11, 6, '#fde047', 1, 1);
    px(ctx, cx - 8, 34, '#38bdf8', 16, 1);
  } else if (pose === 'cast3') {
    px(ctx, cx + 11, 10, '#ffffff', 3, 3);
    px(ctx, cx + 12, 13, '#38bdf8', 2, 4);
    px(ctx, cx + 13, 18, '#fde047', 2, 2);
  } else if (pose === 'attack1') {
    px(ctx, cx + 11, 11, '#ffffff', 2, 7);
    px(ctx, cx + 12, 13, isEnemy ? '#f87171' : '#fde047', 2, 6);
  } else if (pose === 'attack2') {
    px(ctx, cx + 11, 13, '#ffffff', 3, 8);
    px(ctx, cx + 13, 15, isEnemy ? '#ef4444' : '#38bdf8', 2, 6);
    px(ctx, cx + 10, 20, '#fde047', 3, 2);
  } else if (pose === 'hurt') {
    px(ctx, cx - 11, 10, '#fca5a5', 2, 2);
    px(ctx, cx + 9, 12, '#ef4444', 2, 2);
  }
}

function drawUnitSpriteCanvas(
  race: RaceId,
  subRace: BeastSubRace | undefined,
  job: JobId,
  weaponType: WeaponType,
  team: 'player' | 'enemy',
  pose: SpritePose
): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas(W, H);
  const cPose = normalizePose(pose);
  const pal = JOB_PALETTE[job];
  const skin = getRaceSkin(race, subRace);
  const off = getPoseOffsets(cPose);

  const cx = 16 + off.dx;
  const baseY = 36;
  const dy = off.dy;

  // Ground shadow
  ctx.fillStyle = 'rgba(10, 8, 18, 0.45)';
  ctx.fillRect(cx - 7, baseY, 14, 2);
  ctx.fillStyle = 'rgba(10, 8, 18, 0.25)';
  ctx.fillRect(cx - 8, baseY + 1, 16, 1);

  const teamHi = team === 'player' ? '#93c5fd' : '#fca5a5';
  const teamBase = team === 'player' ? '#3b82f6' : '#ef4444';

  // --- Back Layer: Wings / Tail / Halo / Cape ---
  if (race === 'elf') {
    const wy = 16 + dy + off.wingShift;
    px(ctx, cx - 12, wy, OUTLINE, 5, 8);
    px(ctx, cx - 11, wy + 1, '#34d399', 3, 6);
    px(ctx, cx - 10, wy + 2, '#d1fae5', 2, 4);
    px(ctx, cx + 7, wy, OUTLINE, 5, 8);
    px(ctx, cx + 8, wy + 1, '#34d399', 3, 6);
    px(ctx, cx + 8, wy + 2, '#d1fae5', 2, 4);
  } else if (race === 'beastfolk' && subRace === 'avian') {
    const wy = 16 + dy + off.wingShift;
    px(ctx, cx - 13, wy, OUTLINE, 6, 9);
    px(ctx, cx - 12, wy + 1, '#cbd5e1', 4, 7);
    px(ctx, cx - 11, wy + 2, '#ffffff', 2, 4);
    px(ctx, cx + 7, wy, OUTLINE, 6, 9);
    px(ctx, cx + 8, wy + 1, '#cbd5e1', 4, 7);
    px(ctx, cx + 9, wy + 2, '#ffffff', 2, 4);
  } else if (race === 'beastfolk' && subRace === 'dragonkin') {
    px(ctx, cx - 10, 27 + dy, OUTLINE, 6, 4);
    px(ctx, cx - 9, 28 + dy, '#991b1b', 4, 2);
    px(ctx, cx - 12, 28 + dy, OUTLINE, 3, 3);
    px(ctx, cx - 11, 29 + dy, '#dc2626', 2, 1);
  } else if (race === 'automaton') {
    const hy = 13 + dy + off.wingShift;
    px(ctx, cx - 9, hy, OUTLINE, 18, 3);
    px(ctx, cx - 8, hy + 1, '#fbbf24', 16, 1);
    px(ctx, cx - 10, hy + 2, OUTLINE, 3, 4);
    px(ctx, cx - 9, hy + 2, '#f59e0b', 1, 3);
    px(ctx, cx + 7, hy + 2, OUTLINE, 3, 4);
    px(ctx, cx + 8, hy + 2, '#f59e0b', 1, 3);
  }

  if (pal.cape) {
    const cw = 13;
    const cxCape = cx - 6 + off.capeSwing;
    px(ctx, cxCape, 19 + dy, OUTLINE, cw, 13);
    px(ctx, cxCape + 1, 20 + dy, pal.cape, cw - 2, 11);
    px(ctx, cxCape + 2, 20 + dy, pal.dark, cw - 4, 9);
  }

  // --- Legs / Thrusters ---
  if (race === 'automaton') {
    box3(ctx, cx - 5 + off.legLX, 29 + dy + off.legLY, 4, 4, { hi: '#64748b', base: '#334155', dark: '#1e293b' });
    box3(ctx, cx + 1 + off.legRX, 29 + dy + off.legRY, 4, 4, { hi: '#64748b', base: '#334155', dark: '#1e293b' });
    px(ctx, cx - 4 + off.legLX, 33 + dy + off.legLY, '#38bdf8', 2, 2);
    px(ctx, cx + 2 + off.legRX, 33 + dy + off.legRY, '#38bdf8', 2, 2);
  } else {
    box3(ctx, cx - 5 + off.legLX, 28 + dy + off.legLY, 4, 8, { hi: '#475569', base: '#1e293b', dark: '#0f172a' });
    px(ctx, cx - 4 + off.legLX, 33 + dy + off.legLY, '#78350f', 2, 2);
    box3(ctx, cx + 1 + off.legRX, 28 + dy + off.legRY, 4, 8, { hi: '#475569', base: '#1e293b', dark: '#0f172a' });
    px(ctx, cx + 2 + off.legRX, 33 + dy + off.legRY, '#78350f', 2, 2);
  }

  // --- Torso / Armor ---
  box3(ctx, cx - 6, 18 + dy, 12, 11, pal);
  px(ctx, cx - 5, 25 + dy, pal.trimDark, 10, 2);
  px(ctx, cx - 5, 25 + dy, pal.trim, 10, 1);
  px(ctx, cx - 1, 25 + dy, pal.trimHi, 2, 2);
  px(ctx, cx - 1, 20 + dy, teamBase, 2, 3);
  px(ctx, cx - 1, 20 + dy, teamHi, 1, 1);

  if (race === 'automaton') {
    px(ctx, cx - 2, 20 + dy, '#0284c7', 4, 4);
    px(ctx, cx - 1, 21 + dy, '#38bdf8', 2, 2);
    px(ctx, cx - 1, 21 + dy, '#f0f9ff', 1, 1);
    box3(ctx, cx - 9, 17 + dy, 3, 5, { hi: '#94a3b8', base: '#64748b', dark: '#334155' });
    box3(ctx, cx + 6, 17 + dy, 3, 5, { hi: '#94a3b8', base: '#64748b', dark: '#334155' });
  }

  // --- Head ---
  box3(ctx, cx - 6, 7 + dy, 12, 11, skin);
  px(ctx, cx - 5, 15 + dy, skin.dark, 10, 2);

  if (race === 'automaton') {
    px(ctx, cx - 4, 11 + dy, '#0f172a', 8, 4);
    px(ctx, cx - 3, 12 + dy, '#38bdf8', 6, 2);
    px(ctx, cx - 2, 12 + dy, '#e0f2fe', 3, 1);
  } else {
    px(ctx, cx - 4, 12 + dy, '#ffffff', 1, 2);
    px(ctx, cx - 3, 12 + dy, '#1e1b4b', 2, 2);
    px(ctx, cx + 1, 12 + dy, '#1e1b4b', 2, 2);
    px(ctx, cx + 3, 12 + dy, '#ffffff', 1, 2);

    if (race === 'elf') {
      px(ctx, cx - 9, 11 + dy, OUTLINE, 3, 3);
      px(ctx, cx - 8, 12 + dy, skin.base, 2, 1);
      px(ctx, cx + 6, 11 + dy, OUTLINE, 3, 3);
      px(ctx, cx + 6, 12 + dy, skin.base, 2, 1);
    } else if (race === 'beastfolk' && subRace === 'dragonkin') {
      px(ctx, cx - 6, 3 + dy, OUTLINE, 3, 5);
      px(ctx, cx - 5, 4 + dy, '#fef3c7', 1, 3);
      px(ctx, cx + 3, 3 + dy, OUTLINE, 3, 5);
      px(ctx, cx + 4, 4 + dy, '#fef3c7', 1, 3);
    } else if (race === 'beastfolk' && subRace === 'avian') {
      px(ctx, cx - 1, 13 + dy, '#d97706', 2, 2);
      px(ctx, cx - 1, 13 + dy, '#fbbf24', 2, 1);
      px(ctx, cx - 2, 5 + dy, '#ffffff', 4, 2);
    }
  }

  // --- Job Headgear ---
  drawJobHeadgear32(ctx, job, cx - 6, 7 + dy);

  // --- Arms & Weapon ---
  const armLBaseY = 19 + dy + off.armLY;
  const armRBaseY = 19 + dy + off.armRY;
  box3(ctx, cx - 8 + off.armLX, armLBaseY, 3, 6, skin);
  box3(ctx, cx + 5 + off.armRX, armRBaseY, 3, 6, skin);

  drawWeapon32(ctx, weaponType, cx + 7 + off.armRX, armRBaseY + 2, cPose);
  drawPoseVfx(ctx, cx, cPose, false);

  return canvas;
}

function drawVillainSpriteCanvas(
  visual: EnemyVisualKind,
  pose: SpritePose
): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas(W, H);
  const cPose = normalizePose(pose);
  const off = getPoseOffsets(cPose);
  const cx = 16 + off.dx;
  const dy = off.dy;
  const baseY = 36;

  ctx.fillStyle = 'rgba(10, 8, 18, 0.5)';
  ctx.fillRect(cx - 8, baseY, 16, 2);

  switch (visual) {
    case 'imperial_knight': {
      px(ctx, cx - 8 + off.capeSwing, 18 + dy, OUTLINE, 16, 15);
      px(ctx, cx - 7 + off.capeSwing, 19 + dy, '#7f1d1d', 14, 13);
      box3(ctx, cx - 5 + off.legLX, 28 + dy + off.legLY, 4, 8, { hi: '#475569', base: '#1e293b', dark: '#0f172a' });
      box3(ctx, cx + 1 + off.legRX, 28 + dy + off.legRY, 4, 8, { hi: '#475569', base: '#1e293b', dark: '#0f172a' });
      box3(ctx, cx - 7, 17 + dy, 14, 12, { hi: '#64748b', base: '#334155', dark: '#1e293b' });
      px(ctx, cx - 4, 19 + dy, '#991b1b', 8, 2);
      box3(ctx, cx - 6, 6 + dy, 12, 11, { hi: '#94a3b8', base: '#475569', dark: '#1e293b' });
      px(ctx, cx - 4, 11 + dy, '#0f172a', 8, 3);
      px(ctx, cx - 3, 12 + dy, '#ef4444', 6, 1);
      px(ctx, cx - 8, 3 + dy, OUTLINE, 3, 6);
      px(ctx, cx - 7, 4 + dy, '#e2e8f0', 1, 4);
      px(ctx, cx + 5, 3 + dy, OUTLINE, 3, 6);
      px(ctx, cx + 6, 4 + dy, '#e2e8f0', 1, 4);
      box3(ctx, cx - 12 + off.armLX, 17 + dy + off.armLY, 6, 13, { hi: '#475569', base: '#1e293b', dark: '#0f172a' });
      px(ctx, cx - 11 + off.armLX, 19 + dy + off.armLY, '#991b1b', 4, 9);
      const swY = (cPose === 'attack1' || cPose === 'attack2' ? 10 : cPose === 'attack0' ? 8 : 14) + dy + off.armRY;
      px(ctx, cx + 7 + off.armRX, swY, OUTLINE, 4, 11);
      px(ctx, cx + 8 + off.armRX, swY + 1, '#e2e8f0', 2, 9);
      break;
    }
    case 'imperial_archer': {
      box3(ctx, cx - 5 + off.legLX, 28 + dy + off.legLY, 4, 8, { hi: '#334155', base: '#1e293b', dark: '#0f172a' });
      box3(ctx, cx + 1 + off.legRX, 28 + dy + off.legRY, 4, 8, { hi: '#334155', base: '#1e293b', dark: '#0f172a' });
      box3(ctx, cx - 7, 17 + dy, 14, 12, { hi: '#22c55e', base: '#14532d', dark: '#052e16' });
      box3(ctx, cx - 6, 6 + dy, 12, 11, { hi: '#16a34a', base: '#166534', dark: '#052e16' });
      px(ctx, cx - 4, 10 + dy, '#0f172a', 8, 6);
      px(ctx, cx - 3, 12 + dy, '#facc15', 2, 1);
      px(ctx, cx + 1, 12 + dy, '#facc15', 2, 1);
      box3(ctx, cx - 9, 16 + dy, 5, 5, { hi: '#ffffff', base: '#e2e8f0', dark: '#94a3b8' });
      px(ctx, cx - 8, 18 + dy, '#0f172a', 1, 1);
      px(ctx, cx - 6, 18 + dy, '#0f172a', 1, 1);
      drawWeapon32(ctx, 'bow', cx + 7 + off.armRX, 20 + dy + off.armRY, cPose);
      break;
    }
    case 'shadow_rogue': {
      box3(ctx, cx - 5 + off.legLX, 28 + dy + off.legLY, 4, 8, { hi: '#334155', base: '#0f172a', dark: '#020617' });
      box3(ctx, cx + 1 + off.legRX, 28 + dy + off.legRY, 4, 8, { hi: '#334155', base: '#0f172a', dark: '#020617' });
      box3(ctx, cx - 6, 18 + dy, 12, 11, { hi: '#4338ca', base: '#1e1b4b', dark: '#0f172a' });
      box3(ctx, cx - 6, 7 + dy, 12, 11, { hi: '#4f46e5', base: '#312e81', dark: '#1e1b4b' });
      px(ctx, cx - 5, 13 + dy, '#7e22ce', 10, 4);
      px(ctx, cx - 10 + off.capeSwing, 14 + dy, '#9333ea', 4, 5);
      px(ctx, cx - 3, 11 + dy, '#ef4444', 2, 1);
      px(ctx, cx + 1, 11 + dy, '#ef4444', 2, 1);
      drawWeapon32(ctx, 'dagger', cx - 10 + off.armLX, 22 + dy + off.armLY, cPose);
      drawWeapon32(ctx, 'dagger', cx + 7 + off.armRX, 22 + dy + off.armRY, cPose);
      break;
    }
    case 'cult_mage': {
      box3(ctx, cx - 7, 17 + dy, 14, 17, { hi: '#3f3f46', base: '#18181b', dark: '#09090b' });
      px(ctx, cx - 4, 19 + dy, '#991b1b', 8, 14);
      px(ctx, cx - 3, 19 + dy, '#dc2626', 6, 2);
      box3(ctx, cx - 6, 6 + dy, 12, 11, { hi: '#3f3f46', base: '#18181b', dark: '#09090b' });
      box3(ctx, cx - 4, 9 + dy, 8, 7, { hi: '#ffffff', base: '#f5f5f4', dark: '#d6d3d1' });
      px(ctx, cx - 3, 12 + dy, '#a855f7', 2, 2);
      px(ctx, cx + 1, 12 + dy, '#a855f7', 2, 2);
      drawWeapon32(ctx, 'staff', cx + 8 + off.armRX, 21 + dy + off.armRY, cPose);
      break;
    }
    case 'crystal_golem': {
      const fy = dy - 1 + off.wingShift;
      box3(ctx, cx - 10, 14 + fy, 20, 15, { hi: '#475569', base: '#1e293b', dark: '#0f172a' });
      px(ctx, cx - 4, 18 + fy, '#db2777', 8, 7);
      px(ctx, cx - 3, 19 + fy, '#f472b6', 6, 5);
      px(ctx, cx - 1, 20 + fy, '#fbcfe8', 2, 2);
      box3(ctx, cx - 6, 6 + fy, 12, 8, { hi: '#64748b', base: '#334155', dark: '#1e293b' });
      px(ctx, cx - 4, 9 + fy, '#f472b6', 8, 2);
      box3(ctx, cx - 14 + off.armLX, 17 + fy + off.armLY, 4, 9, { hi: '#64748b', base: '#475569', dark: '#1e293b' });
      box3(ctx, cx + 10 + off.armRX, 17 + fy + off.armRY, 4, 9, { hi: '#64748b', base: '#475569', dark: '#1e293b' });
      px(ctx, cx - 7, 2 + fy, '#db2777', 3, 5);
      px(ctx, cx + 4, 2 + fy, '#db2777', 3, 5);
      break;
    }
    case 'void_illusionist': {
      const fy = dy - 1 + off.wingShift;
      box3(ctx, cx - 6, 17 + fy, 12, 16, { hi: '#4338ca', base: '#1e1b4b', dark: '#0f172a' });
      px(ctx, cx - 3, 19 + fy, '#ca8a04', 6, 12);
      px(ctx, cx - 2, 19 + fy, '#facc15', 4, 2);
      box3(ctx, cx - 5, 7 + fy, 10, 10, { hi: '#4f46e5', base: '#312e81', dark: '#1e1b4b' });
      box3(ctx, cx - 6, 5 + fy, 12, 3, { hi: '#fef08a', base: '#eab308', dark: '#854d0e' });
      px(ctx, cx - 1, 3 + fy, '#38bdf8', 2, 2);
      px(ctx, cx - 3, 11 + fy, '#fde047', 2, 1);
      px(ctx, cx + 1, 11 + fy, '#fde047', 2, 1);
      drawWeapon32(ctx, 'orb', cx + 8 + off.armRX, 21 + fy + off.armRY, cPose);
      break;
    }
  }

  drawPoseVfx(ctx, cx, cPose, true);
  return canvas;
}

export function getUnitSpriteTexture(
  race: RaceId,
  subRace: BeastSubRace | undefined,
  job: JobId,
  weaponType: WeaponType,
  team: 'player' | 'enemy',
  pose: SpritePose,
  enemyVisual?: EnemyVisualKind
): THREE.CanvasTexture {
  const cPose = normalizePose(pose);
  const evKey = team === 'enemy' && enemyVisual ? enemyVisual : '';
  const key = `${race}|${subRace ?? ''}|${job}|${weaponType}|${team}|${cPose}|${evKey}`;
  let tex = spriteTextureCache.get(key);
  if (!tex) {
    const canvas =
      team === 'enemy' && enemyVisual
        ? drawVillainSpriteCanvas(enemyVisual, cPose)
        : drawUnitSpriteCanvas(race, subRace, job, weaponType, team, cPose);
    tex = configurePixelTexture(canvas);
    spriteTextureCache.set(key, tex);
  }
  return tex;
}

export function getUnitSpriteDataUrl(
  race: RaceId,
  subRace: BeastSubRace | undefined,
  job: JobId,
  weaponType: WeaponType,
  team: 'player' | 'enemy',
  pose: SpritePose = 'idle1',
  enemyVisual?: EnemyVisualKind
): string {
  const cPose = normalizePose(pose);
  const evKey = team === 'enemy' && enemyVisual ? enemyVisual : '';
  const key = `${race}|${subRace ?? ''}|${job}|${weaponType}|${team}|${cPose}|${evKey}`;
  let url = spriteDataUrlCache.get(key);
  if (!url) {
    const canvas =
      team === 'enemy' && enemyVisual
        ? drawVillainSpriteCanvas(enemyVisual, cPose)
        : drawUnitSpriteCanvas(race, subRace, job, weaponType, team, cPose);
    url = canvas.toDataURL('image/png');
    spriteDataUrlCache.set(key, url);
  }
  return url;
}
