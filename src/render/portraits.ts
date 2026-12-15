import { JobId, RaceId } from '../types/game';

const portraitCache = new Map<string, string>();
const SIZE = 64;
const OUTLINE = '#16121e';

interface Tone3 {
  hi: string;
  base: string;
  dark: string;
}

function makeCanvas(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, w = 1, h = 1): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function box3(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  tone: Tone3
): void {
  px(ctx, x, y, OUTLINE, w, h);
  if (w > 2 && h > 2) {
    px(ctx, x + 1, y + 1, tone.base, w - 2, h - 2);
    px(ctx, x + 1, y + 1, tone.hi, w - 2, 1);
    px(ctx, x + 1, y + 1, tone.hi, 1, Math.max(1, h - 3));
    px(ctx, x + 1, y + h - 2, tone.dark, w - 2, 1);
    px(ctx, x + w - 2, y + 2, tone.dark, 1, Math.max(1, h - 3));
  }
}

function drawBackdrop(ctx: CanvasRenderingContext2D, top: string, mid: string, accent: string): void {
  px(ctx, 0, 0, top, SIZE, SIZE);
  px(ctx, 0, 22, mid, SIZE, 42);
  // Subtle diagonal light rays
  px(ctx, 6, 4, accent, 10, 1);
  px(ctx, 8, 6, accent, 14, 1);
  px(ctx, 44, 8, accent, 12, 1);
  // Subtle vignette border
  px(ctx, 0, 0, 'rgba(10,8,16,0.35)', SIZE, 2);
  px(ctx, 0, SIZE - 2, 'rgba(10,8,16,0.45)', SIZE, 2);
  px(ctx, 0, 0, 'rgba(10,8,16,0.35)', 2, SIZE);
  px(ctx, SIZE - 2, 0, 'rgba(10,8,16,0.35)', 2, SIZE);
}

interface PortraitSpec {
  bgTop: string;
  bgMid: string;
  bgAccent: string;
  skin: Tone3;
  hair: Tone3;
  outfit: Tone3;
  trim: Tone3;
  cape?: string;
  eyeColor: string;
  elfEars?: boolean;
  horns?: boolean;
  avian?: boolean;
  automaton?: boolean;
  halo?: boolean;
  circlet?: boolean;
  wizardHat?: boolean;
  helm?: boolean;
  headband?: boolean;
  crown?: boolean;
  beard?: boolean;
  monocle?: boolean;
  scar?: boolean;
}

function getSpecForSpeaker(speaker: string, race?: RaceId, job?: JobId): PortraitSpec {
  const s = speaker.trim();

  if (s.includes('雷恩')) {
    return {
      bgTop: '#1e293b',
      bgMid: '#334155',
      bgAccent: 'rgba(96,165,250,0.22)',
      skin: { hi: '#fde6c8', base: '#f2c28e', dark: '#c68652' },
      hair: { hi: '#b45309', base: '#78350f', dark: '#451a03' },
      outfit: { hi: '#60a5fa', base: '#2563eb', dark: '#1e3a8a' },
      trim: { hi: '#fef08a', base: '#f59e0b', dark: '#b45309' },
      cape: '#991b1b',
      eyeColor: '#1d4ed8',
      circlet: true,
    };
  }
  if (s.includes('希爾薇亞')) {
    return {
      bgTop: '#134e4a',
      bgMid: '#1e1b4b',
      bgAccent: 'rgba(110,231,183,0.24)',
      skin: { hi: '#fff4eb', base: '#f7d8c4', dark: '#cfa082' },
      hair: { hi: '#ecfdf5', base: '#a7f3d0', dark: '#34d399' },
      outfit: { hi: '#a78bfa', base: '#6d28d9', dark: '#3b0764' },
      trim: { hi: '#fef08a', base: '#eab308', dark: '#a16207' },
      cape: '#065f46',
      eyeColor: '#059669',
      elfEars: true,
      circlet: true,
    };
  }
  if (s.includes('巴爾克')) {
    return {
      bgTop: '#450a0a',
      bgMid: '#292524',
      bgAccent: 'rgba(251,146,60,0.24)',
      skin: { hi: '#f87171', base: '#dc2626', dark: '#881337' },
      hair: { hi: '#451a03', base: '#1c1917', dark: '#0c0a09' },
      outfit: { hi: '#fb923c', base: '#d97706', dark: '#78350f' },
      trim: { hi: '#fef9c3', base: '#fde047', dark: '#ca8a04' },
      eyeColor: '#facc15',
      horns: true,
      headband: true,
    };
  }
  if (s.includes('艾可')) {
    return {
      bgTop: '#0f172a',
      bgMid: '#1e293b',
      bgAccent: 'rgba(56,189,248,0.28)',
      skin: { hi: '#e2e8f0', base: '#94a3b8', dark: '#475569' },
      hair: { hi: '#f8fafc', base: '#cbd5e1', dark: '#64748b' },
      outfit: { hi: '#fbbf24', base: '#b45309', dark: '#451a03' },
      trim: { hi: '#7dd3fc', base: '#38bdf8', dark: '#0284c7' },
      eyeColor: '#38bdf8',
      automaton: true,
      halo: true,
    };
  }
  if (s.includes('凱因')) {
    return {
      bgTop: '#1e1b4b',
      bgMid: '#312e81',
      bgAccent: 'rgba(248,113,113,0.22)',
      skin: { hi: '#f1f5f9', base: '#e2c9b0', dark: '#b59276' },
      hair: { hi: '#ffffff', base: '#cbd5e1', dark: '#64748b' },
      outfit: { hi: '#475569', base: '#1e293b', dark: '#0f172a' },
      trim: { hi: '#fca5a5', base: '#dc2626', dark: '#7f1d1d' },
      cape: '#7f1d1d',
      eyeColor: '#ef4444',
      scar: true,
    };
  }
  if (s.includes('星骸') || s.includes('神偶')) {
    return {
      bgTop: '#09090b',
      bgMid: '#1e1b4b',
      bgAccent: 'rgba(192,132,252,0.28)',
      skin: { hi: '#e0e7ff', base: '#a5b4fc', dark: '#4338ca' },
      hair: { hi: '#fef08a', base: '#eab308', dark: '#854d0e' },
      outfit: { hi: '#4f46e5', base: '#312e81', dark: '#1e1b4b' },
      trim: { hi: '#fef08a', base: '#facc15', dark: '#a16207' },
      eyeColor: '#38bdf8',
      crown: true,
      halo: true,
    };
  }
  if (s.includes('酒館') || s.includes('老闆')) {
    return {
      bgTop: '#451a03',
      bgMid: '#292524',
      bgAccent: 'rgba(251,191,36,0.22)',
      skin: { hi: '#fde6c8', base: '#eab885', dark: '#b87d4b' },
      hair: { hi: '#e7e5e4', base: '#a8a29e', dark: '#57534e' },
      outfit: { hi: '#a16207', base: '#78350f', dark: '#451a03' },
      trim: { hi: '#fef08a', base: '#f59e0b', dark: '#92400e' },
      eyeColor: '#292524',
      beard: true,
      monocle: true,
    };
  }
  if (s.includes('教國') || s.includes('指揮官') || s.includes('魔導') || s.includes('敵')) {
    return {
      bgTop: '#2a0a12',
      bgMid: '#18181b',
      bgAccent: 'rgba(239,68,68,0.24)',
      skin: { hi: '#94a3b8', base: '#475569', dark: '#1e293b' },
      hair: { hi: '#334155', base: '#1e293b', dark: '#0f172a' },
      outfit: { hi: '#64748b', base: '#334155', dark: '#1e293b' },
      trim: { hi: '#f87171', base: '#991b1b', dark: '#450a0a' },
      cape: '#7f1d1d',
      eyeColor: '#ef4444',
      helm: true,
      horns: true,
    };
  }

  // Fallback by race & job
  const isElf = race === 'elf';
  const isDragon = race === 'beastfolk';
  const isAuto = race === 'automaton';
  const isMageJob = job === 'mage' || job === 'astral_sage' || job === 'summoner';
  const isKnightJob = job === 'knight' || job === 'paladin' || job === 'runic_sentinel';

  return {
    bgTop: '#1e293b',
    bgMid: '#292524',
    bgAccent: 'rgba(251,191,36,0.18)',
    skin: isAuto
      ? { hi: '#cbd5e1', base: '#94a3b8', dark: '#475569' }
      : isElf
        ? { hi: '#fff4eb', base: '#f7d8c4', dark: '#cfa082' }
        : isDragon
          ? { hi: '#f87171', base: '#dc2626', dark: '#881337' }
          : { hi: '#fde6c8', base: '#f2c28e', dark: '#c68652' },
    hair: isElf
      ? { hi: '#ecfdf5', base: '#a7f3d0', dark: '#34d399' }
      : { hi: '#b45309', base: '#78350f', dark: '#451a03' },
    outfit: isMageJob
      ? { hi: '#a78bfa', base: '#6d28d9', dark: '#3b0764' }
      : isKnightJob
        ? { hi: '#cbd5e1', base: '#64748b', dark: '#334155' }
        : { hi: '#60a5fa', base: '#2563eb', dark: '#1e3a8a' },
    trim: { hi: '#fef08a', base: '#f59e0b', dark: '#b45309' },
    eyeColor: isAuto ? '#38bdf8' : '#1e1b4b',
    elfEars: isElf,
    horns: isDragon,
    automaton: isAuto,
    halo: isAuto,
    wizardHat: isMageJob,
    helm: isKnightJob,
  };
}

function drawPortraitCanvas(spec: PortraitSpec): HTMLCanvasElement {
  const { canvas, ctx } = makeCanvas();
  drawBackdrop(ctx, spec.bgTop, spec.bgMid, spec.bgAccent);

  // Halo behind head
  if (spec.halo) {
    px(ctx, 16, 10, OUTLINE, 32, 6);
    px(ctx, 17, 11, '#fbbf24', 30, 4);
    px(ctx, 19, 12, spec.bgTop, 26, 4);
  }

  // Cape behind shoulders
  if (spec.cape) {
    px(ctx, 8, 40, OUTLINE, 48, 24);
    px(ctx, 10, 42, spec.cape, 44, 22);
  }

  // Shoulders & Torso (Half-body)
  box3(ctx, 12, 42, 40, 22, spec.outfit);
  // Pauldrons
  box3(ctx, 8, 40, 14, 14, spec.trim);
  box3(ctx, 42, 40, 14, 14, spec.trim);
  // Collar / Chest trim
  px(ctx, 24, 44, spec.trim.base, 16, 4);
  px(ctx, 26, 45, spec.trim.hi, 12, 2);

  if (spec.automaton) {
    // Glowing chest core
    px(ctx, 27, 50, OUTLINE, 10, 10);
    px(ctx, 28, 51, '#0284c7', 8, 8);
    px(ctx, 30, 53, '#38bdf8', 4, 4);
    px(ctx, 31, 54, '#f0f9ff', 2, 2);
  }

  // Neck
  box3(ctx, 26, 36, 12, 9, spec.skin);

  // Back hair
  if (!spec.automaton && !spec.helm) {
    box3(ctx, 16, 14, 32, 26, spec.hair);
  }

  // Elf ears
  if (spec.elfEars) {
    px(ctx, 11, 24, OUTLINE, 8, 6);
    px(ctx, 12, 25, spec.skin.base, 6, 4);
    px(ctx, 45, 24, OUTLINE, 8, 6);
    px(ctx, 46, 25, spec.skin.base, 6, 4);
  }

  // Head
  box3(ctx, 19, 14, 26, 24, spec.skin);
  // Chin shadow
  px(ctx, 21, 34, spec.skin.dark, 22, 3);

  // Face details
  if (spec.automaton) {
    px(ctx, 22, 22, '#0f172a', 20, 8);
    px(ctx, 24, 24, '#38bdf8', 16, 4);
    px(ctx, 26, 25, '#e0f2fe', 8, 2);
  } else if (spec.helm) {
    box3(ctx, 18, 11, 28, 17, spec.outfit);
    px(ctx, 22, 23, '#0f172a', 20, 5);
    px(ctx, 25, 25, spec.eyeColor, 4, 2);
    px(ctx, 35, 25, spec.eyeColor, 4, 2);
  } else {
    // Eyes
    px(ctx, 24, 24, '#ffffff', 5, 4);
    px(ctx, 26, 24, spec.eyeColor, 3, 4);
    px(ctx, 26, 25, '#0f172a', 2, 2);
    px(ctx, 26, 24, '#ffffff', 1, 1);

    px(ctx, 35, 24, '#ffffff', 5, 4);
    px(ctx, 35, 24, spec.eyeColor, 3, 4);
    px(ctx, 36, 25, '#0f172a', 2, 2);
    px(ctx, 36, 24, '#ffffff', 1, 1);

    // Brows
    px(ctx, 23, 22, spec.hair.dark, 6, 2);
    px(ctx, 35, 22, spec.hair.dark, 6, 2);

    // Nose & mouth
    px(ctx, 31, 28, spec.skin.dark, 2, 3);
    px(ctx, 29, 33, spec.skin.dark, 6, 1);

    if (spec.scar) {
      px(ctx, 38, 21, '#b91c1c', 2, 7);
    }
    if (spec.monocle) {
      px(ctx, 34, 23, '#fbbf24', 7, 6);
      px(ctx, 35, 24, 'rgba(186,230,253,0.45)', 5, 4);
    }
    if (spec.beard) {
      box3(ctx, 21, 31, 22, 10, spec.hair);
    }

    // Front hair bangs
    box3(ctx, 18, 11, 28, 10, spec.hair);
    px(ctx, 21, 19, spec.hair.base, 6, 4);
    px(ctx, 37, 19, spec.hair.base, 6, 4);
  }

  // Headgear / Horns / Crown
  if (spec.horns) {
    px(ctx, 13, 5, OUTLINE, 7, 11);
    px(ctx, 14, 6, '#fef3c7', 5, 9);
    px(ctx, 44, 5, OUTLINE, 7, 11);
    px(ctx, 45, 6, '#fef3c7', 5, 9);
  }
  if (spec.headband) {
    px(ctx, 18, 16, OUTLINE, 28, 5);
    px(ctx, 19, 17, '#ef4444', 26, 3);
    px(ctx, 21, 17, '#fca5a5', 10, 1);
  }
  if (spec.circlet) {
    px(ctx, 18, 15, OUTLINE, 28, 4);
    px(ctx, 19, 16, spec.trim.base, 26, 2);
    px(ctx, 30, 15, '#38bdf8', 4, 4);
  }
  if (spec.crown) {
    box3(ctx, 19, 6, 26, 8, spec.trim);
    px(ctx, 30, 4, '#38bdf8', 4, 4);
  }
  if (spec.wizardHat) {
    box3(ctx, 12, 12, 40, 6, spec.outfit);
    box3(ctx, 20, 4, 24, 9, spec.outfit);
    px(ctx, 22, 11, spec.trim.base, 20, 2);
  }

  return canvas;
}

function getAssetPortraitPath(speaker: string, race?: RaceId, job?: JobId): string | null {
  const s = speaker.trim();
  if (s.includes('雷歐') || s.includes('雷恩')) return './assets/portraits/leon.jpg';
  if (s.includes('莉莉絲') || s.includes('希爾薇亞')) return './assets/portraits/sylvia.jpg';
  if (s.includes('卡爾') || s.includes('巴爾克')) return './assets/portraits/balk.jpg';
  if (s.includes('零式') || s.includes('艾可')) return './assets/portraits/echo07.jpg';
  if (s.includes('艾莉亞')) return './assets/portraits/aria.jpg';
  if (s.includes('萊拉')) return './assets/portraits/lyra.jpg';
  if (s.includes('加洛克')) return './assets/portraits/garok.jpg';
  if (s.includes('九號機')) return './assets/portraits/unit9.jpg';
  if (s.includes('瓦爾德')) return './assets/portraits/boss_wald.jpg';
  if (s.includes('星骸神偶')) return './assets/portraits/boss_astral_colossus.jpg';
  if (s.includes('塞勒斯') || s.includes('大主教') || s.includes('邪教')) {
    return './assets/portraits/enemy_cult_mage.jpg';
  }
  if (s.includes('魔像')) return './assets/portraits/enemy_crystal_golem.jpg';
  if (s.includes('暗影') || s.includes('刺客') || s.includes('盜賊')) {
    return './assets/portraits/enemy_shadow_rogue.jpg';
  }
  if (s.includes('虛空') || s.includes('幻術')) {
    return './assets/portraits/enemy_void_illusionist.jpg';
  }
  if (s.includes('亞瑟') || s.includes('騎士') || s.includes('指揮官')) {
    return './assets/portraits/enemy_imperial_knight.jpg';
  }
  if (s.includes('弓手') || s.includes('獵人')) {
    return './assets/portraits/enemy_imperial_archer.jpg';
  }
  if (s.includes('法師')) return './assets/portraits/human_mage.jpg';

  if (job === 'hunter' && race === 'elf') return './assets/portraits/elf_hunter.jpg';
  if (job === 'wind_dancer') return './assets/portraits/lyra.jpg';
  if (job === 'berserker') return './assets/portraits/garok.jpg';
  if (job === 'knight' || job === 'paladin') return './assets/portraits/aria.jpg';
  if (job === 'aether_gunner') return './assets/portraits/unit9.jpg';
  if (job === 'thief' || job === 'sky_raider') return './assets/portraits/enemy_shadow_rogue.jpg';
  if (job === 'illusionist') return './assets/portraits/enemy_void_illusionist.jpg';
  if (job === 'mage' || job === 'summoner' || job === 'alchemist') {
    return './assets/portraits/human_mage.jpg';
  }
  if (race === 'elf') return './assets/portraits/sylvia.jpg';
  if (race === 'beastfolk') return './assets/portraits/balk.jpg';
  if (race === 'automaton') return './assets/portraits/echo07.jpg';
  if (race === 'human') return './assets/portraits/leon.jpg';

  return null;
}

export function getCharacterPortraitUrl(speaker: string, race?: RaceId, job?: JobId): string {
  const assetPath = getAssetPortraitPath(speaker, race, job);
  if (assetPath) return assetPath;

  const key = `${speaker}|${race ?? ''}|${job ?? ''}`;
  let url = portraitCache.get(key);
  if (!url) {
    const spec = getSpecForSpeaker(speaker, race, job);
    const canvas = drawPortraitCanvas(spec);
    url = canvas.toDataURL('image/png');
    portraitCache.set(key, url);
  }
  return url;
}
