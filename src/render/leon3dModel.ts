import * as THREE from 'three';
import { WeaponType } from '../types/game';
import { SpritePose } from './pixelArt';

export interface Leon3DRig {
  group: THREE.Group;
  head: THREE.Group;
  torso: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  cape: THREE.Mesh;
  weaponAnchor: THREE.Group;
  flashMaterials: THREE.MeshStandardMaterial[];
  baseColors: number[];
  currentWeaponType: WeaponType;
}

function makeMat(
  color: number,
  roughness = 0.65,
  metalness = 0.12,
  flashMaterials?: THREE.MeshStandardMaterial[],
  baseColors?: number[]
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ color, roughness, metalness });
  if (flashMaterials && baseColors) {
    flashMaterials.push(mat);
    baseColors.push(color);
  }
  return mat;
}

function createFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  // Warm fair skin
  ctx.fillStyle = '#f2c8a2';
  ctx.fillRect(0, 0, 64, 64);

  // Subtle cheek/chin shading (Akihiko Yoshida muted warmth)
  ctx.fillStyle = '#dfa980';
  ctx.fillRect(0, 48, 64, 16);
  ctx.fillRect(8, 36, 10, 6);
  ctx.fillRect(46, 36, 10, 6);

  // Expressive tactical RPG eyes
  ctx.fillStyle = '#241a14';
  ctx.fillRect(15, 24, 10, 12);
  ctx.fillRect(39, 24, 10, 12);
  ctx.fillStyle = '#3b82f6';
  ctx.fillRect(17, 27, 6, 8);
  ctx.fillRect(41, 27, 6, 8);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(17, 26, 3, 3);
  ctx.fillRect(41, 26, 3, 3);

  // Determined brows
  ctx.fillStyle = '#8b5e34';
  ctx.fillRect(13, 19, 13, 3);
  ctx.fillRect(38, 19, 13, 3);

  // Subtle nose & mouth
  ctx.fillStyle = '#c48b66';
  ctx.fillRect(30, 36, 4, 4);
  ctx.fillStyle = '#a4644e';
  ctx.fillRect(26, 46, 12, 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function enableShadows(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

function buildWeapon3DMesh(
  weaponType: WeaponType,
  flashMaterials: THREE.MeshStandardMaterial[],
  baseColors: number[]
): THREE.Group {
  const g = new THREE.Group();
  const steelMat = makeMat(0xcbd5e1, 0.35, 0.78, flashMaterials, baseColors);
  const goldMat = makeMat(0xd4a438, 0.38, 0.72, flashMaterials, baseColors);
  const woodMat = makeMat(0x6b4423, 0.78, 0.05, flashMaterials, baseColors);
  const gemMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.7,
    roughness: 0.25,
  });

  if (weaponType === 'staff' || weaponType === 'orb') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.95, 8), woodMat);
    shaft.position.y = 0.38;
    const head = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), gemMat);
    head.position.y = 0.9;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 6, 14), goldMat);
    ring.position.y = 0.9;
    g.add(shaft, head, ring);
  } else if (weaponType === 'bow') {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.028, 6, 14, Math.PI * 1.15), woodMat);
    arc.rotation.z = -Math.PI * 0.57;
    arc.position.set(0, 0.25, 0.06);
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.62, 4), steelMat);
    str.position.set(0, 0.25, -0.05);
    g.add(arc, str);
  } else if (weaponType === 'dagger') {
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.14, 6), woodMat);
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.34, 4), steelMat);
    blade.position.y = 0.24;
    g.add(hilt, blade);
  } else if (weaponType === 'harp') {
    const frame = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 6, 12, Math.PI * 1.4), goldMat);
    frame.position.y = 0.22;
    g.add(frame);
  } else if (weaponType === 'fist') {
    const knuckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.14), goldMat);
    knuckle.position.y = 0.02;
    g.add(knuckle);
  } else {
    // Classic noble longsword / rapier
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.18, 8), woodMat);
    grip.position.y = 0.02;
    const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), goldMat);
    pommel.position.y = -0.08;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.06), goldMat);
    guard.position.y = 0.12;
    const bladeW = weaponType === 'rapier' ? 0.036 : 0.072;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(bladeW, 0.62, 0.022), steelMat);
    blade.position.y = 0.45;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(bladeW * 0.55, 0.12, 4), steelMat);
    tip.rotation.y = Math.PI * 0.25;
    tip.position.y = 0.82;
    g.add(grip, pommel, guard, blade, tip);
  }

  enableShadows(g);
  return g;
}

export function buildLeon3DRig(weaponType: WeaponType): Leon3DRig {
  const group = new THREE.Group();
  const flashMaterials: THREE.MeshStandardMaterial[] = [];
  const baseColors: number[] = [];

  const blueTunicMat = makeMat(0x254b8c, 0.72, 0.08, flashMaterials, baseColors);
  const creamMat = makeMat(0xe8dcc4, 0.78, 0.05, flashMaterials, baseColors);
  const steelMat = makeMat(0x94a3b8, 0.35, 0.72, flashMaterials, baseColors);
  const darkSteelMat = makeMat(0x475569, 0.42, 0.65, flashMaterials, baseColors);
  const goldMat = makeMat(0xd4a438, 0.38, 0.75, flashMaterials, baseColors);
  const leatherMat = makeMat(0x5c3a21, 0.75, 0.08, flashMaterials, baseColors);
  const hairMat = makeMat(0xb88642, 0.72, 0.05, flashMaterials, baseColors);
  const hairHiMat = makeMat(0xd6a656, 0.68, 0.05, flashMaterials, baseColors);
  const skinMat = makeMat(0xf2c8a2, 0.75, 0.02, flashMaterials, baseColors);
  const capeMat = makeMat(0x1e3a6d, 0.82, 0.04, flashMaterials, baseColors);
  capeMat.side = THREE.DoubleSide;

  const faceTex = createFaceTexture();
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.7, metalness: 0.02 });
  flashMaterials.push(faceMat);
  baseColors.push(0xffffff);

  // Torso (royal blue & cream medieval tabard + breastplate + belt)
  const torso = new THREE.Group();
  torso.position.y = 0.56;
  group.add(torso);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.42, 0.24), blueTunicMat);
  chest.position.y = 0.14;
  const creamPanel = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.38, 0.255), creamMat);
  creamPanel.position.y = 0.13;
  const breastplate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.27), steelMat);
  breastplate.position.y = 0.24;
  const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.04, 0.28), goldMat);
  goldTrim.position.y = 0.14;
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.07, 0.265), leatherMat);
  belt.position.y = -0.02;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.28), goldMat);
  buckle.position.y = -0.02;
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.27, 0.18, 8), blueTunicMat);
  skirt.position.y = -0.11;
  torso.add(chest, creamPanel, breastplate, goldTrim, belt, buckle, skirt);

  // Cape on back
  const cape = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.48, 0.04), capeMat);
  cape.position.set(0, 0.08, -0.15);
  cape.rotation.x = 0.14;
  torso.add(cape);

  // Head (2.5-head tactical RPG proportions)
  const head = new THREE.Group();
  head.position.set(0, 0.42, 0);
  torso.add(head);

  const headCube = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.34), [
    skinMat,
    skinMat,
    hairMat,
    skinMat,
    faceMat, // +Z front
    hairMat, // -Z back
  ]);
  headCube.position.y = 0.16;
  head.add(headCube);

  // Windswept chestnut-blonde hair tufts
  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 0.38), hairMat);
  hairTop.position.set(0, 0.32, -0.01);
  const bangL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.09), hairHiMat);
  bangL.position.set(-0.1, 0.26, 0.16);
  bangL.rotation.z = 0.22;
  const bangR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.09), hairHiMat);
  bangR.position.set(0.09, 0.27, 0.16);
  bangR.rotation.z = -0.26;
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.12), hairMat);
  hairBack.position.set(0, 0.14, -0.16);
  head.add(hairTop, bangL, bangR, hairBack);

  // Left & Right Arms with weathered steel pauldrons
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.27, 0.3, 0);
  torso.add(leftArm);
  const pauldronL = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), steelMat);
  pauldronL.scale.set(1.1, 0.85, 1.0);
  const sleeveL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.12), creamMat);
  sleeveL.position.y = -0.14;
  const gauntletL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.14, 0.13), darkSteelMat);
  gauntletL.position.y = -0.28;
  leftArm.add(pauldronL, sleeveL, gauntletL);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.27, 0.3, 0);
  torso.add(rightArm);
  const pauldronR = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), steelMat);
  pauldronR.scale.set(1.1, 0.85, 1.0);
  const sleeveR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.12), creamMat);
  sleeveR.position.y = -0.14;
  const gauntletR = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.14, 0.13), darkSteelMat);
  gauntletR.position.y = -0.28;
  rightArm.add(pauldronR, sleeveR, gauntletR);

  const weaponAnchor = new THREE.Group();
  weaponAnchor.position.set(0, -0.34, 0.06);
  weaponAnchor.rotation.x = Math.PI * 0.32;
  rightArm.add(weaponAnchor);
  weaponAnchor.add(buildWeapon3DMesh(weaponType, flashMaterials, baseColors));

  // Legs + medieval leather boots
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.11, 0.42, 0);
  group.add(leftLeg);
  const thighL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.14), darkSteelMat);
  thighL.position.y = -0.11;
  const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.2), leatherMat);
  bootL.position.set(0, -0.31, 0.03);
  leftLeg.add(thighL, bootL);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.11, 0.42, 0);
  group.add(rightLeg);
  const thighR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.14), darkSteelMat);
  thighR.position.y = -0.11;
  const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.2), leatherMat);
  bootR.position.set(0, -0.31, 0.03);
  rightLeg.add(thighR, bootR);

  enableShadows(group);

  return {
    group,
    head,
    torso,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    cape,
    weaponAnchor,
    flashMaterials,
    baseColors,
    currentWeaponType: weaponType,
  };
}

export function updateLeon3DWeapon(rig: Leon3DRig, weaponType: WeaponType): void {
  if (rig.currentWeaponType === weaponType) return;
  rig.currentWeaponType = weaponType;
  while (rig.weaponAnchor.children.length > 0) {
    rig.weaponAnchor.remove(rig.weaponAnchor.children[0]);
  }
  rig.weaponAnchor.add(buildWeapon3DMesh(weaponType, rig.flashMaterials, rig.baseColors));
}

export function animateLeon3DRig(
  rig: Leon3DRig,
  pose: SpritePose,
  time: number,
  flashAmount: number,
  statusTintHex: number
): void {
  // Reset defaults
  rig.torso.position.y = 0.56;
  rig.torso.rotation.set(0, 0, 0);
  rig.head.rotation.set(0, 0, 0);
  rig.leftArm.rotation.set(0, 0, 0.1);
  rig.rightArm.rotation.set(-0.2, 0, -0.1);
  rig.leftLeg.rotation.set(0, 0, 0);
  rig.rightLeg.rotation.set(0, 0, 0);
  rig.cape.rotation.x = 0.14;

  if (pose.startsWith('walk')) {
    const stride = Math.sin(time * 12);
    rig.leftLeg.rotation.x = stride * 0.65;
    rig.rightLeg.rotation.x = -stride * 0.65;
    rig.leftArm.rotation.x = -stride * 0.45;
    rig.rightArm.rotation.x = stride * 0.45 - 0.15;
    rig.torso.position.y = 0.56 + Math.abs(Math.cos(time * 12)) * 0.045;
    rig.cape.rotation.x = 0.35 + Math.sin(time * 12) * 0.12;
  } else if (pose.startsWith('attack')) {
    const swing = Math.sin(time * 16);
    rig.torso.rotation.y = -0.35 + swing * 0.45;
    rig.torso.rotation.x = 0.18;
    rig.rightArm.rotation.x = -1.6 + swing * 1.1;
    rig.leftArm.rotation.x = 0.35;
    rig.cape.rotation.x = 0.42;
  } else if (pose.startsWith('cast')) {
    const lift = Math.sin(time * 10) * 0.15;
    rig.torso.position.y = 0.58 + lift * 0.15;
    rig.leftArm.rotation.x = -2.2 + lift;
    rig.leftArm.rotation.z = 0.35;
    rig.rightArm.rotation.x = -2.2 - lift;
    rig.rightArm.rotation.z = -0.35;
    rig.head.rotation.x = -0.18;
    rig.cape.rotation.x = 0.38;
  } else if (pose === 'hurt') {
    rig.torso.rotation.x = -0.28;
    rig.head.rotation.x = -0.22;
    rig.leftArm.rotation.z = 0.45;
    rig.rightArm.rotation.z = -0.45;
  } else {
    // Gentle heroic idle breathing
    const breath = Math.sin(time * 2.8);
    rig.torso.position.y = 0.56 + breath * 0.018;
    rig.rightArm.rotation.x = -0.25 + breath * 0.05;
    rig.leftArm.rotation.x = 0.08 - breath * 0.04;
    rig.cape.rotation.x = 0.14 + breath * 0.04;
  }

  // Apply hit white-flash & status tint
  const tintColor = new THREE.Color(statusTintHex);
  for (let i = 0; i < rig.flashMaterials.length; i++) {
    const mat = rig.flashMaterials[i];
    const base = new THREE.Color(rig.baseColors[i]).multiply(tintColor);
    mat.color.copy(base);
    if (flashAmount > 0.01) {
      mat.emissive.setHex(0xffffff);
      mat.emissiveIntensity = flashAmount * 0.9;
    } else {
      mat.emissive.setHex(0x000000);
      mat.emissiveIntensity = 0;
    }
  }
}
