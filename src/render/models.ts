import * as THREE from 'three';
import { JobId, UnitState } from '../types/game';
import { WEAPONS } from '../data/gameData';
import { getUnitSpriteTexture, SpritePose } from './pixelArt';
import {
  animateLeon3DRig,
  buildLeon3DRig,
  Leon3DRig,
  updateLeon3DWeapon,
} from './leon3dModel';

export interface UnitVisualRig {
  unitId: string;
  root: THREE.Group;
  bodyGroup: THREE.Group;
  facingGroup: THREE.Group;
  sprite: THREE.Sprite;
  spriteMaterial: THREE.SpriteMaterial;
  leon3d?: Leon3DRig;
  baseRing: THREE.Mesh;
  activeRing: THREE.Mesh;
  shadowDisc: THREE.Mesh;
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

  const wpnType = (unit.weaponId ? WEAPONS[unit.weaponId]?.weaponType : undefined) ?? 'fist';
  const tex = getUnitSpriteTexture(
    unit.race,
    unit.subRace,
    unit.job,
    wpnType,
    unit.team,
    'idle1',
    unit.enemyVisual
  );

  const spriteMaterial = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.5,
    color: 0xffffff,
  });

  const sprite = new THREE.Sprite(spriteMaterial);
  // 32x40 aspect = 4:5 -> scale 1.24 x 1.55 for crisp HD-2D presence
  sprite.scale.set(1.24, 1.55, 1);
  sprite.position.set(0, 0.8, 0);
  bodyGroup.add(sprite);

  let leon3d: Leon3DRig | undefined;
  if (unit.name.includes('雷歐') || unit.id === 'p_leon') {
    leon3d = buildLeon3DRig(wpnType);
    facingGroup.add(leon3d.group);
    sprite.visible = false;
  }

  // Team Base Ring + Facing Arrow (world-space)
  const ringColor = unit.team === 'player' ? 0x38bdf8 : 0xf87171;
  const baseRing = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.52, 24),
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
  hpSprite.scale.set(1.05, 0.26, 1);
  hpSprite.position.set(0, 1.65, 0);
  bodyGroup.add(hpSprite);

  const rig: UnitVisualRig = {
    unitId: unit.id,
    root,
    bodyGroup,
    facingGroup,
    sprite,
    spriteMaterial,
    leon3d,
    baseRing,
    activeRing,
    shadowDisc,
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

export function setUnitFlipX(rig: UnitVisualRig, flipX: boolean): void {
  const baseW = Math.abs(rig.sprite.scale.x);
  rig.sprite.scale.x = flipX ? -baseW : baseW;
}

export function getStatusTint(unit: UnitState): { color: number; opacity: number } {
  const has = (id: string) => unit.statuses.some((s) => s.id === id);
  if (has('petrify')) return { color: 0x9ca3af, opacity: 1 };
  if (has('sleep')) return { color: 0x818cf8, opacity: 0.78 };
  if (has('charm')) return { color: 0xf9a8d4, opacity: 1 };
  if (has('performing')) return { color: 0xfef08a, opacity: 1 };
  if (has('poison')) return { color: 0xd8b4fe, opacity: 1 };
  return { color: 0xffffff, opacity: 1 };
}

export function applyUnitStatusTint(rig: UnitVisualRig, unit: UnitState): void {
  if (rig.flashTimer > 0) return;
  const tint = getStatusTint(unit);
  rig.spriteMaterial.color.setHex(tint.color);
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
  if (rig.leon3d) {
    const wpnType = (unit.weaponId ? WEAPONS[unit.weaponId]?.weaponType : undefined) ?? 'fist';
    updateLeon3DWeapon(rig.leon3d, wpnType);
  }
  setUnitSpritePose(rig, unit, rig.pose, rig.poseTimer);
}

export function updateUnit3DAnim(rig: UnitVisualRig, unit: UnitState, time: number): void {
  if (!rig.leon3d) return;
  const flashAmount = Math.min(1, Math.max(0, rig.flashTimer / 0.22));
  const tint = getStatusTint(unit);
  animateLeon3DRig(rig.leon3d, rig.pose, time, flashAmount, tint.color);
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
