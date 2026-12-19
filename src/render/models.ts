import * as THREE from 'three';
import { JobId, UnitState } from '../types/game';
import { WEAPONS } from '../data/gameData';
import { getUnitSpriteTexture, SpritePose } from './pixelArt';

const hd2dTextureCache = new Map<string, THREE.Texture>();
const textureLoader = new THREE.TextureLoader();

function getHd2dSpriteTexture(path: string): THREE.Texture {
  let tex = hd2dTextureCache.get(path);
  if (!tex) {
    tex = textureLoader.load(path);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    hd2dTextureCache.set(path, tex);
  }
  return tex;
}

export interface UnitVisualRig {
  unitId: string;
  root: THREE.Group;
  bodyGroup: THREE.Group;
  facingGroup: THREE.Group;
  sprite: THREE.Sprite;
  spriteMaterial: THREE.SpriteMaterial;
  hd2dTexturePath?: string;
  hd2dBackTexturePath?: string;
  showingBack: boolean;
  baseScaleW: number;
  baseScaleH: number;
  baseY: number;
  baseTint: number;
  baseRing: THREE.Mesh;
  activeRing: THREE.Mesh;
  shadowDisc: THREE.Mesh;
  flyAura?: THREE.Mesh;
  hpSprite: THREE.Sprite;
  hpCanvas: HTMLCanvasElement;
  hpCtx: CanvasRenderingContext2D;
  currentWeaponId: string;
  currentJobId: JobId;
  isFlying: boolean;
  pose: SpritePose;
  poseTimer: number;
  flashTimer: number;
  idlePhase: number;
}

/** Front sprite -> dedicated three-quarter back-view sprite (FFT-style facing readability). */
const HD2D_BACK_SPRITES: Record<string, string> = {
  './assets/sprites/leon_hd2d.png': './assets/sprites/leon_hd2d_back.png',
  './assets/sprites/sylvia_hd2d.png': './assets/sprites/sylvia_hd2d_back.png',
  './assets/sprites/balk_hd2d.png': './assets/sprites/balk_hd2d_back.png',
  './assets/sprites/echo07_hd2d.png': './assets/sprites/echo07_hd2d_back.png',
  './assets/sprites/enemy_imperial_knight_hd2d.png': './assets/sprites/enemy_imperial_knight_hd2d_back.png',
  './assets/sprites/enemy_imperial_archer_hd2d.png': './assets/sprites/enemy_imperial_archer_hd2d_back.png',
  './assets/sprites/enemy_cult_mage_hd2d.png': './assets/sprites/enemy_cult_mage_hd2d_back.png',
  './assets/sprites/enemy_shadow_rogue_hd2d.png': './assets/sprites/enemy_shadow_rogue_hd2d_back.png',
  './assets/sprites/enemy_crystal_golem_hd2d.png': './assets/sprites/enemy_crystal_golem_hd2d_back.png',
};

/** Back sprites that actually exist on disk (filled as assets are produced). */
const AVAILABLE_BACK_SPRITES = new Set<string>([
  './assets/sprites/leon_hd2d_back.png',
  './assets/sprites/sylvia_hd2d_back.png',
  './assets/sprites/balk_hd2d_back.png',
  './assets/sprites/echo07_hd2d_back.png',
  './assets/sprites/enemy_imperial_knight_hd2d_back.png',
  './assets/sprites/enemy_imperial_archer_hd2d_back.png',
  './assets/sprites/enemy_cult_mage_hd2d_back.png',
]);

export function getHeroHd2dSpriteUrl(unit: UnitState): string {
  return resolveHd2dSpriteSpec(unit).path;
}

function resolveHd2dSpriteSpec(unit: UnitState): { path: string; tint: number; isBoss: boolean } {
  const isBoss =
    unit.team === 'enemy' &&
    (unit.id.includes('boss') ||
      unit.id.includes('commander') ||
      unit.id.includes('archbishop') ||
      unit.id.includes('god_idol'));

  if (unit.team === 'enemy') {
    const en = unit.name;
    if (unit.id.includes('god_idol') || en.includes('神偶') || en.includes('機神')) {
      return { path: './assets/sprites/boss_astral_colossus_hd2d.png', tint: 0xffffff, isBoss: true };
    }
    if (unit.id.includes('archbishop') || en.includes('大主教') || en.includes('沃爾德') || en.includes('塞勒斯')) {
      return { path: './assets/sprites/boss_wald_hd2d.png', tint: 0xffffff, isBoss: true };
    }
    switch (unit.enemyVisual) {
      case 'imperial_knight':
        return { path: './assets/sprites/enemy_imperial_knight_hd2d.png', tint: 0xffffff, isBoss };
      case 'imperial_archer':
        return { path: './assets/sprites/enemy_imperial_archer_hd2d.png', tint: 0xffffff, isBoss };
      case 'cult_mage':
        return { path: './assets/sprites/enemy_cult_mage_hd2d.png', tint: 0xffffff, isBoss };
      case 'shadow_rogue':
        return { path: './assets/sprites/enemy_shadow_rogue_hd2d.png', tint: 0xffffff, isBoss };
      case 'crystal_golem':
        return { path: './assets/sprites/enemy_crystal_golem_hd2d.png', tint: 0xffffff, isBoss };
      case 'void_illusionist':
        return { path: './assets/sprites/enemy_void_illusionist_hd2d.png', tint: 0xffffff, isBoss };
    }
    if (unit.job === 'thief' || unit.job === 'sky_raider') {
      return { path: './assets/sprites/enemy_shadow_rogue_hd2d.png', tint: 0xffffff, isBoss };
    }
    if (unit.job === 'hunter') {
      return { path: './assets/sprites/enemy_imperial_archer_hd2d.png', tint: 0xffffff, isBoss };
    }
    if (unit.job === 'illusionist') {
      return { path: './assets/sprites/enemy_void_illusionist_hd2d.png', tint: 0xffffff, isBoss };
    }
    if (unit.job === 'mage' || unit.job === 'summoner') {
      return { path: './assets/sprites/enemy_cult_mage_hd2d.png', tint: 0xffffff, isBoss };
    }
    if (unit.race === 'automaton') {
      return { path: './assets/sprites/enemy_crystal_golem_hd2d.png', tint: 0xffffff, isBoss };
    }
    return { path: './assets/sprites/enemy_imperial_knight_hd2d.png', tint: 0xffffff, isBoss };
  }

  // Player heroes & Tavern recruits (dedicated v2.7 HD-2D sprites)
  const n = unit.name;
  if (unit.id === 'hero_leo' || n.includes('雷歐') || n.includes('雷恩')) {
    return { path: './assets/sprites/leon_hd2d.png', tint: 0xffffff, isBoss: false };
  }
  if (unit.id === 'hero_lilith' || n.includes('莉莉絲') || n.includes('希爾薇亞')) {
    return { path: './assets/sprites/sylvia_hd2d.png', tint: 0xffffff, isBoss: false };
  }
  if (unit.id === 'hero_karl' || n.includes('卡爾') || n.includes('巴爾克')) {
    return { path: './assets/sprites/balk_hd2d.png', tint: 0xffffff, isBoss: false };
  }
  if (unit.id === 'hero_zero' || n.includes('零式') || n.includes('艾可')) {
    return { path: './assets/sprites/echo07_hd2d.png', tint: 0xffffff, isBoss: false };
  }
  if (unit.id.includes('aria') || n.includes('艾莉亞')) {
    return { path: './assets/sprites/aria_hd2d.png', tint: 0xffffff, isBoss: false };
  }
  if (unit.id.includes('lyra') || n.includes('萊拉')) {
    return { path: './assets/sprites/lyra_hd2d.png', tint: 0xffffff, isBoss: false };
  }
  if (unit.id.includes('garok') || n.includes('加洛克')) {
    return { path: './assets/sprites/garok_hd2d.png', tint: 0xffffff, isBoss: false };
  }
  if (unit.id.includes('unit9') || n.includes('九號機')) {
    return { path: './assets/sprites/unit9_hd2d.png', tint: 0xffffff, isBoss: false };
  }
  // Fallback by race
  if (unit.race === 'elf') {
    return { path: './assets/sprites/lyra_hd2d.png', tint: 0xffffff, isBoss: false };
  }
  if (unit.race === 'beastfolk') {
    return { path: './assets/sprites/garok_hd2d.png', tint: 0xffffff, isBoss: false };
  }
  if (unit.race === 'automaton') {
    return { path: './assets/sprites/unit9_hd2d.png', tint: 0xffffff, isBoss: false };
  }
  return { path: './assets/sprites/aria_hd2d.png', tint: 0xffffff, isBoss: false };
}

function tagUnitId(obj: THREE.Object3D, unitId: string): void {
  obj.userData.unitId = unitId;
  obj.traverse((child) => {
    child.userData.unitId = unitId;
  });
}

export function buildUnitMesh(unit: UnitState): UnitVisualRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  const facingGroup = new THREE.Group();
  root.add(facingGroup);
  root.add(bodyGroup);

  const spec = resolveHd2dSpriteSpec(unit);
  const hd2dTexturePath = spec.path;
  const baseScaleW = spec.isBoss ? 1.92 : 1.68;
  const baseScaleH = spec.isBoss ? 2.40 : 2.10;
  const baseY = spec.isBoss ? 1.18 : 1.04;
  const tex = getHd2dSpriteTexture(hd2dTexturePath);

  const spriteMaterial = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.22,
    color: spec.tint,
  });

  const sprite = new THREE.Sprite(spriteMaterial);
  sprite.scale.set(baseScaleW, baseScaleH, 1);
  sprite.position.set(0, baseY, 0);
  bodyGroup.add(sprite);

  // Team Base Ring + Facing Arrow (world-space)
  const ringColor = unit.team === 'player' ? 0x38bdf8 : spec.isBoss ? 0xf59e0b : 0xf87171;
  const baseRing = new THREE.Mesh(
    new THREE.RingGeometry(spec.isBoss ? 0.48 : 0.42, spec.isBoss ? 0.60 : 0.52, 24),
    new THREE.MeshBasicMaterial({ color: ringColor, side: THREE.DoubleSide })
  );
  baseRing.rotation.x = -Math.PI / 2;
  baseRing.position.y = 0.025;

  const arrowGeo = new THREE.ConeGeometry(0.12, 0.24, 3);
  arrowGeo.rotateX(Math.PI / 2);
  const facingArrow = new THREE.Mesh(
    arrowGeo,
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  facingArrow.position.set(0, 0.05, 0.54);

  const activeRing = new THREE.Mesh(
    new THREE.RingGeometry(0.54, 0.64, 24),
    new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    })
  );
  activeRing.rotation.x = -Math.PI / 2;
  activeRing.position.y = 0.035;
  activeRing.visible = false;

  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.36, 16),
    new THREE.MeshBasicMaterial({
      color: 0x020617,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.02;

  facingGroup.add(baseRing, facingArrow, activeRing, shadowDisc);

  // Delicate magical updraft wind ring under flying units so levitation feels grounded & purposeful
  let flyAura: THREE.Mesh | undefined;
  if (unit.canFly) {
    const auraCanvas = document.createElement('canvas');
    auraCanvas.width = 128;
    auraCanvas.height = 128;
    const actx = auraCanvas.getContext('2d')!;
    const cx = 64;
    const cy = 64;
    const g = actx.createRadialGradient(cx, cy, 18, cx, cy, 58);
    g.addColorStop(0, 'rgba(165, 243, 252, 0)');
    g.addColorStop(0.55, 'rgba(125, 211, 252, 0.22)');
    g.addColorStop(0.75, 'rgba(186, 230, 253, 0.52)');
    g.addColorStop(0.92, 'rgba(224, 242, 254, 0.12)');
    g.addColorStop(1, 'rgba(165, 243, 252, 0)');
    actx.fillStyle = g;
    actx.beginPath();
    actx.arc(cx, cy, 58, 0, Math.PI * 2);
    actx.fill();
    // Subtle swirling wind arcs
    actx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
    actx.lineWidth = 2.5;
    actx.beginPath();
    actx.arc(cx, cy, 42, 0.2, 1.8);
    actx.stroke();
    actx.beginPath();
    actx.arc(cx, cy, 42, Math.PI + 0.2, Math.PI + 1.8);
    actx.stroke();

    const auraTex = new THREE.CanvasTexture(auraCanvas);
    auraTex.colorSpace = THREE.SRGBColorSpace;
    flyAura = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 1.18),
      new THREE.MeshBasicMaterial({
        map: auraTex,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      })
    );
    flyAura.rotation.x = -Math.PI / 2;
    flyAura.position.y = 0.08;
    facingGroup.add(flyAura);
  }

  // Overhead HP bar sprite
  const hpCanvas = document.createElement('canvas');
  hpCanvas.width = 128;
  hpCanvas.height = 32;
  const hpCtx = hpCanvas.getContext('2d')!;
  const hpTex = new THREE.CanvasTexture(hpCanvas);
  hpTex.minFilter = THREE.LinearFilter;
  const hpMat = new THREE.SpriteMaterial({
    map: hpTex,
    transparent: true,
    depthTest: false,
  });
  const hpSprite = new THREE.Sprite(hpMat);
  hpSprite.scale.set(spec.isBoss ? 1.18 : 1.05, 0.26, 1);
  hpSprite.position.set(0, spec.isBoss ? 2.42 : 2.12, 0);
  bodyGroup.add(hpSprite);

  const rig: UnitVisualRig = {
    unitId: unit.id,
    root,
    bodyGroup,
    facingGroup,
    sprite,
    spriteMaterial,
    hd2dTexturePath,
    hd2dBackTexturePath: AVAILABLE_BACK_SPRITES.has(HD2D_BACK_SPRITES[hd2dTexturePath] ?? '')
      ? HD2D_BACK_SPRITES[hd2dTexturePath]
      : undefined,
    showingBack: false,
    baseScaleW,
    baseScaleH,
    baseY,
    baseTint: spec.tint,
    baseRing,
    activeRing,
    shadowDisc,
    flyAura,
    hpSprite,
    hpCanvas,
    hpCtx,
    currentWeaponId: unit.weaponId,
    currentJobId: unit.job,
    isFlying: unit.canFly,
    pose: 'idle1',
    poseTimer: 0,
    flashTimer: 0,
    idlePhase: Math.random() * 2.0,
  };

  updateUnitHpBar(rig, unit);
  tagUnitId(root, unit.id);
  return rig;
}

export function setUnitSpritePose(
  rig: UnitVisualRig,
  unit: UnitState,
  pose: SpritePose,
  holdSeconds = 0
): void {
  rig.pose = pose;
  rig.poseTimer = holdSeconds;
  if (rig.hd2dTexturePath) {
    const path =
      rig.showingBack && rig.hd2dBackTexturePath ? rig.hd2dBackTexturePath : rig.hd2dTexturePath;
    const tex = getHd2dSpriteTexture(path);
    if (rig.spriteMaterial.map !== tex) {
      rig.spriteMaterial.map = tex;
      rig.spriteMaterial.needsUpdate = true;
    }
    return;
  }
  const wpnType = (unit.weaponId ? WEAPONS[unit.weaponId]?.weaponType : undefined) ?? 'fist';
  const tex = getUnitSpriteTexture(
    unit.race,
    unit.subRace,
    unit.job,
    wpnType,
    unit.team,
    pose,
    unit.enemyVisual
  );
  if (rig.spriteMaterial.map !== tex) {
    rig.spriteMaterial.map = tex;
    rig.spriteMaterial.needsUpdate = true;
  }
}

export function setUnitAnimPose(
  rig: UnitVisualRig,
  unit: UnitState,
  basePose: 'idle' | 'walk' | 'attack' | 'cast' | 'hurt',
  frameIndex = 0,
  holdSeconds = 0
): void {
  const f = ((frameIndex % 4) + 4) % 4;
  const resolved: SpritePose =
    basePose === 'hurt' ? 'hurt' : (`${basePose}${f}` as SpritePose);
  setUnitSpritePose(rig, unit, resolved, holdSeconds);
}

/** Switch between front and back HD-2D artwork; returns true if a back sprite is available. */
export function setUnitViewSide(rig: UnitVisualRig, back: boolean): boolean {
  const useBack = back && !!rig.hd2dBackTexturePath;
  if (rig.showingBack !== useBack) {
    rig.showingBack = useBack;
    const path = useBack ? rig.hd2dBackTexturePath! : rig.hd2dTexturePath;
    if (path) {
      rig.spriteMaterial.map = getHd2dSpriteTexture(path);
      rig.spriteMaterial.needsUpdate = true;
    }
  }
  return useBack;
}

export function setUnitFlipX(rig: UnitVisualRig, flipX: boolean): void {
  const baseW = Math.abs(rig.sprite.scale.x);
  rig.sprite.scale.x = flipX ? -baseW : baseW;
}

export function getStatusTint(unit: UnitState, baseTint = 0xffffff): { color: number; opacity: number } {
  const has = (id: string) => unit.statuses.some((s) => s.id === id);
  if (has('petrify')) return { color: 0x9ca3af, opacity: 1 };
  if (has('sleep')) return { color: 0x818cf8, opacity: 0.78 };
  if (has('charm')) return { color: 0xf9a8d4, opacity: 1 };
  if (has('performing')) return { color: 0xfef08a, opacity: 1 };
  if (has('poison')) return { color: 0xd8b4fe, opacity: 1 };
  return { color: baseTint, opacity: 1 };
}

const _tmpStatusCol = new THREE.Color();
const _tmpAmbientCol = new THREE.Color();

export function applyUnitStatusTint(
  rig: UnitVisualRig,
  unit: UnitState,
  sceneAmbientHex = 0xffffff
): void {
  if (rig.flashTimer > 0) return;
  const tint = getStatusTint(unit, rig.baseTint);
  _tmpStatusCol.setHex(tint.color);
  _tmpAmbientCol.setHex(sceneAmbientHex);
  rig.spriteMaterial.color.copy(_tmpStatusCol).multiply(_tmpAmbientCol);
  rig.spriteMaterial.opacity = tint.opacity;
}

export function triggerUnitHitFlash(rig: UnitVisualRig, duration = 0.22): void {
  rig.flashTimer = duration;
  rig.spriteMaterial.color.setHex(0xffaaaa);
  rig.spriteMaterial.opacity = 0.85;
}

export function updateUnitWeaponMesh(rig: UnitVisualRig, unit: UnitState): void {
  if (rig.currentWeaponId === unit.weaponId && rig.currentJobId === unit.job) return;
  rig.currentWeaponId = unit.weaponId;
  rig.currentJobId = unit.job;
  setUnitSpritePose(rig, unit, rig.pose, rig.poseTimer);
}

export function updateUnit3DAnim(rig: UnitVisualRig, _unit: UnitState, time: number): void {
  if (!rig.hd2dTexturePath) return;
  const signX = rig.sprite.scale.x < 0 ? -1 : 1;
  const baseW = rig.baseScaleW;
  const baseH = rig.baseScaleH;
  const baseY = rig.baseY;

  if (rig.pose.startsWith('walk')) {
    const hop = Math.abs(Math.sin(time * 11));
    rig.sprite.scale.set(signX * (baseW * (1 + hop * 0.05)), baseH * (1 - hop * 0.04), 1);
    rig.sprite.position.y = baseY + hop * 0.16;
    rig.spriteMaterial.rotation = Math.sin(time * 11) * 0.06;
  } else if (rig.pose.startsWith('attack')) {
    const pop = Math.sin(time * 18) * 0.09;
    rig.sprite.scale.set(signX * (baseW * (1.08 + pop)), baseH * (1.04 - pop * 0.5), 1);
    rig.sprite.position.y = baseY + 0.04;
    rig.spriteMaterial.rotation = signX * -0.14;
  } else if (rig.pose.startsWith('cast')) {
    const floatY = Math.sin(time * 8) * 0.06;
    rig.sprite.scale.set(signX * (baseW * 1.04), baseH * 1.06, 1);
    rig.sprite.position.y = baseY + 0.10 + floatY;
    rig.spriteMaterial.rotation = 0;
  } else if (rig.pose === 'hurt') {
    rig.sprite.scale.set(signX * (baseW * 0.94), baseH * 0.94, 1);
    rig.sprite.position.y = baseY - 0.02;
    rig.spriteMaterial.rotation = signX * 0.16;
  } else {
    // Gentle HD-2D breathing squash-and-stretch
    const breath = Math.sin(time * 2.8 + rig.idlePhase);
    rig.sprite.scale.set(signX * (baseW * (1 - breath * 0.018)), baseH * (1 + breath * 0.022), 1);
    rig.sprite.position.y = baseY + breath * 0.015;
    rig.spriteMaterial.rotation = 0;
  }
}

export function updateUnitHpBar(rig: UnitVisualRig, unit: UnitState): void {
  const ctx = rig.hpCtx;
  const w = rig.hpCanvas.width;
  const h = rig.hpCanvas.height;
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(10, 8, w - 20, 14);

  const ratio = Math.max(0, Math.min(1, unit.stats.hp / Math.max(1, unit.stats.maxHp)));
  ctx.fillStyle = unit.team === 'player' ? '#22c55e' : '#ef4444';
  ctx.fillRect(12, 10, Math.round((w - 24) * ratio), 10);

  ctx.strokeStyle = unit.team === 'player' ? '#93c5fd' : '#fca5a5';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 8, w - 20, 14);

  const tex = (rig.hpSprite.material as THREE.SpriteMaterial).map;
  if (tex) tex.needsUpdate = true;
}
