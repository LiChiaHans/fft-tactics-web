import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { Facing, MapData, MapObjectState, TileData, UnitState } from '../types/game';
import {
  applyUnitStatusTint,
  buildUnitMesh,
  setUnitAnimPose,
  setUnitFlipX,
  setUnitViewSide,
  setUnitSpritePose,
  triggerUnitHitFlash,
  UnitVisualRig,
  updateUnit3DAnim,
  updateUnitHpBar,
  updateUnitWeaponMesh,
} from './models';
import { getTerrainTileTextures } from './pixelArt';
import { getStage0PaintedTileTextures } from './mapTextures';
import { Hd2dPostFx } from './hd2dPost';
import {
  getSoftGlowParticleTexture,
  getWildlifeTextures,
  StageTheme,
} from './environmentArt';

export type VfxKind =
  | 'slash'
  | 'heavy_slash'
  | 'arrow'
  | 'fire'
  | 'magic'
  | 'heal'
  | 'buff'
  | 'summon';

export type WeatherKind = 'sunny_breeze' | 'rain_storm' | 'snowfall' | 'thunderstorm';

export type HighlightKind = 'move' | 'attack' | 'skill' | 'ally' | 'deploy' | 'selected' | 'danger';

export interface TileHighlight {
  x: number;
  z: number;
  kind: HighlightKind;
}

interface FloatingTextItem {
  sprite: THREE.Sprite;
  gx: number;
  gz: number;
  startY: number;
  age: number;
  duration: number;
}

interface ParticleBurstItem {
  points: THREE.Points;
  velocities: Float32Array;
  age: number;
  duration: number;
}

interface LungeAnim {
  unitId: string;
  dx: number;
  dz: number;
  age: number;
  duration: number;
}

interface VfxAnim {
  obj: THREE.Object3D;
  age: number;
  duration: number;
  onUpdate: (p: number, dt: number) => void;
}

interface SwayPropItem {
  sprite: THREE.Sprite;
  baseX: number;
  phase: number;
}

interface BirdItem {
  sprite: THREE.Sprite;
  textures: [THREE.CanvasTexture, THREE.CanvasTexture];
  centerX: number;
  centerZ: number;
  radius: number;
  speed: number;
  angle: number;
  baseY: number;
  phase: number;
}

interface ButterflyItem {
  sprite: THREE.Sprite;
  textures: [THREE.CanvasTexture, THREE.CanvasTexture];
  baseX: number;
  baseY: number;
  baseZ: number;
  phase: number;
}

interface CritterItem {
  sprite: THREE.Sprite;
  textures: [THREE.CanvasTexture, THREE.CanvasTexture];
  baseX: number;
  baseY: number;
  baseZ: number;
  phase: number;
}

const TILE_SIZE = 1.6;
const HEIGHT_STEP = 0.55;
const CAMERA_PITCH_DEG = 38;
const YAW_ANGLES_RAD = [
  Math.PI * 0.25, // 45 deg
  Math.PI * 0.75, // 135 deg
  Math.PI * 1.25, // 225 deg
  Math.PI * 1.75, // 315 deg
];

const HIGHLIGHT_COLORS: Record<HighlightKind, number> = {
  move: 0x3b82f6,
  attack: 0xef4444,
  skill: 0xa855f7,
  ally: 0x10b981,
  deploy: 0x06b6d4,
  selected: 0xfbbf24,
  danger: 0xdc2626,
};

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function facingToYaw(facing: Facing): number {
  switch (facing) {
    case 0:
      return Math.PI; // -Z (North)
    case 1:
      return Math.PI * 0.5; // +X (East)
    case 2:
      return 0; // +Z (South)
    case 3:
      return -Math.PI * 0.5; // -X (West)
  }
}

export class TacticalScene {
  private container: HTMLElement;
  private backdropEl: HTMLDivElement;
  private scene: THREE.Scene;
  private camera: THREE.OrthographicCamera;
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer;
  private bloomPass: UnrealBloomPass;
  private hd2dPost: Hd2dPostFx;
  private bgTexture: THREE.Texture | null = null;
  private chasmMistTex: THREE.CanvasTexture | null = null;
  private sceneSpriteAmbient = 0xdce8fa;

  private mapGroup = new THREE.Group();
  private decorGroup = new THREE.Group();
  private wildlifeGroup = new THREE.Group();
  private weatherGroup = new THREE.Group();
  private highlightGroup = new THREE.Group();
  private pathPreviewGroup = new THREE.Group();
  private mapObjectGroup = new THREE.Group();
  private unitGroup = new THREE.Group();
  private facingArrowGroup = new THREE.Group();
  private fxGroup = new THREE.Group();

  private hemiLight!: THREE.HemisphereLight;
  private dirLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;
  private baseDirIntensity = 1.85;
  private currentStageTheme: StageTheme = 'rainy_bridge';
  private currentWeather: WeatherKind = 'sunny_breeze';
  private sunbeams: Array<{ mesh: THREE.Mesh; baseOpacity: number; phase: number }> = [];
  private windRibbons: Array<{ mesh: THREE.Mesh; speed: number; baseZ: number; baseY: number; phase: number }> = [];
  private snowPoints: THREE.Points | null = null;
  private leafPoints: THREE.Points | null = null;
  private lightningBolt: THREE.Line | null = null;
  private lightningTimer = 3.2;
  private lightningFlash = 0;
  public onThunderFlash?: () => void;

  private swayProps: SwayPropItem[] = [];
  private birds: BirdItem[] = [];
  private butterflies: ButterflyItem[] = [];
  private critters: CritterItem[] = [];
  private fireflyPoints: THREE.Points | null = null;
  private fireflyBaseY: Float32Array | null = null;
  private rainPoints: THREE.Points | null = null;

  private currentMap: MapData | null = null;
  private tileTopY = new Map<string, number>();
  private tileMeshes: THREE.Object3D[] = [];
  private unitRigs = new Map<string, UnitVisualRig>();
  private unitCoords = new Map<string, { x: number; z: number }>();
  private unitStates = new Map<string, UnitState>();

  private hoverOutline: THREE.Mesh;
  private hoveredTile: { x: number; z: number } | null = null;

  private angleIndex = 0;
  private currentYaw = YAW_ANGLES_RAD[0];
  private animStartYaw = YAW_ANGLES_RAD[0];
  private animTargetYaw = YAW_ANGLES_RAD[0];
  private yawAnimProgress = 1;
  private zoomFactor = 1;

  private floatingTexts: FloatingTextItem[] = [];
  private bursts: ParticleBurstItem[] = [];
  private lunges: LungeAnim[] = [];
  private vfxList: VfxAnim[] = [];
  private shakeTimer = 0;
  private shakeIntensity = 0;
  private hitStopTimer = 0;
  private magicCircleTex: THREE.CanvasTexture | null = null;

  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private lastTime = performance.now();
  private rafId = 0;

  public onTileClick?: (x: number, z: number) => void;
  public onTileHover?: (x: number | null, z: number | null) => void;
  public onCameraAngleChange?: (angleIndex: number) => void;
  public onFacingArrowClick?: (facing: Facing) => void;
  public onPrepUnitDrop?: (fromX: number, fromZ: number, toX: number, toZ: number) => void;
  private facingArrowUnitId: string | null = null;
  private hoveredFacingArrow: Facing | null = null;
  private prepDragEnabled = false;
  private draggingUnit: { unitId: string; fromX: number; fromZ: number } | null = null;
  private suppressNextClick = false;

  private panX = 0;
  private panZ = 0;
  private pinchStartDist = 0;
  private pinchStartZoom = 1;
  private touchPanLast: { x: number; y: number } | null = null;
  private touchPanDist = 0;

  constructor(container: HTMLElement) {
    this.container = container;
    this.backdropEl = document.createElement('div');
    this.backdropEl.className = 'stage-backdrop';
    container.appendChild(this.backdropEl);

    this.scene = new THREE.Scene();
    this.scene.background = null;
    this.scene.fog = new THREE.FogExp2(0x0b1120, 0.012);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    const aspect = w / Math.max(1, h);
    const frustum = 11.5;

    this.camera = new THREE.OrthographicCamera(
      -frustum * aspect,
      frustum * aspect,
      frustum,
      -frustum,
      0.1,
      120
    );

    this.renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.34, 0.30, 0.80);
    this.composer.addPass(this.bloomPass);
    this.hd2dPost = new Hd2dPostFx();
    this.hd2dPost.setSize(w, h, this.renderer.getPixelRatio());
    this.hd2dPost.setProfile('rainy_bridge');
    this.composer.addPass(this.hd2dPost.tiltH);
    this.composer.addPass(this.hd2dPost.tiltV);
    this.composer.addPass(this.hd2dPost.grade);
    this.composer.addPass(new OutputPass());

    // Bright sunlit FFTA-inspired lighting (dynamically adjusted per weather)
    this.hemiLight = new THREE.HemisphereLight(0xbbe6ff, 0x6b9458, 1.35);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xfff9e2, 1.85);
    this.dirLight.position.set(14, 24, 12);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(1024, 1024);
    this.dirLight.shadow.bias = -0.001;
    this.dirLight.shadow.camera.near = 1;
    this.dirLight.shadow.camera.far = 60;
    const d = 14;
    this.dirLight.shadow.camera.left = -d;
    this.dirLight.shadow.camera.right = d;
    this.dirLight.shadow.camera.top = d;
    this.dirLight.shadow.camera.bottom = -d;
    this.scene.add(this.dirLight);

    this.rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.55);
    this.rimLight.position.set(-14, 10, -14);
    this.scene.add(this.rimLight);

    // Hover outline tile
    this.hoverOutline = new THREE.Mesh(
      new THREE.RingGeometry(TILE_SIZE * 0.36, TILE_SIZE * 0.46, 4),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    this.hoverOutline.rotation.x = -Math.PI / 2;
    this.hoverOutline.rotation.z = Math.PI / 4;
    this.hoverOutline.visible = false;

    this.scene.add(
      this.mapGroup,
      this.decorGroup,
      this.wildlifeGroup,
      this.weatherGroup,
      this.highlightGroup,
      this.pathPreviewGroup,
      this.mapObjectGroup,
      this.unitGroup,
      this.facingArrowGroup,
      this.fxGroup,
      this.hoverOutline
    );

    this.updateCameraTransform();
    this.bindEvents();
    this.animate();
  }

  private bindEvents(): void {
    const dom = this.renderer.domElement;
    dom.style.touchAction = 'none';

    dom.addEventListener('pointerdown', this.handlePointerDown);
    dom.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    dom.addEventListener('click', this.handleClick);
    dom.addEventListener('wheel', this.handleWheel, { passive: true });
    dom.addEventListener('touchstart', this.handleTouchStart, { passive: false });
    dom.addEventListener('touchmove', this.handleTouchMove, { passive: false });
    dom.addEventListener('touchend', this.handleTouchEnd);
    dom.addEventListener('touchcancel', this.handleTouchEnd);
    window.addEventListener('resize', this.handleResize);
  }

  public zoomIn(): void {
    this.zoomFactor = Math.min(2.2, this.zoomFactor + 0.18);
    this.handleResize();
  }

  public zoomOut(): void {
    this.zoomFactor = Math.max(0.55, this.zoomFactor - 0.18);
    this.handleResize();
  }

  public resetCameraView(): void {
    this.zoomFactor = 1;
    this.panX = 0;
    this.panZ = 0;
    this.handleResize();
    this.updateCameraTransform();
  }

  private getTouchDistance(t1: Touch, t2: Touch): number {
    return Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
  }

  private handleTouchStart = (e: TouchEvent): void => {
    if (e.touches.length === 2) {
      e.preventDefault();
      this.pinchStartDist = this.getTouchDistance(e.touches[0], e.touches[1]);
      this.pinchStartZoom = this.zoomFactor;
      this.touchPanLast = null;
    } else if (e.touches.length === 1) {
      this.touchPanLast = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      this.touchPanDist = 0;
    }
  };

  private handleTouchMove = (e: TouchEvent): void => {
    if (e.touches.length === 2 && this.pinchStartDist > 0) {
      e.preventDefault();
      const dist = this.getTouchDistance(e.touches[0], e.touches[1]);
      const ratio = dist / this.pinchStartDist;
      this.zoomFactor = Math.max(0.55, Math.min(2.2, this.pinchStartZoom * ratio));
      this.handleResize();
      return;
    }

    if (e.touches.length === 1 && this.touchPanLast && !this.draggingUnit) {
      const dx = e.touches[0].clientX - this.touchPanLast.x;
      const dy = e.touches[0].clientY - this.touchPanLast.y;
      this.touchPanDist += Math.hypot(dx, dy);
      this.touchPanLast = { x: e.touches[0].clientX, y: e.touches[0].clientY };

      if (this.touchPanDist > 8) {
        e.preventDefault();
        const panSpeed = 0.025 / this.zoomFactor;
        const cosY = Math.cos(this.currentYaw);
        const sinY = Math.sin(this.currentYaw);
        const worldDx = (-dx * cosY - dy * sinY) * panSpeed;
        const worldDz = (dx * sinY - dy * cosY) * panSpeed;
        this.panX = Math.max(-10, Math.min(10, this.panX + worldDx));
        this.panZ = Math.max(-10, Math.min(10, this.panZ + worldDz));
        this.updateCameraTransform();
      }
    }
  };

  private handleTouchEnd = (): void => {
    if (this.touchPanDist > 8) {
      this.suppressNextClick = true;
    }
    this.pinchStartDist = 0;
    this.touchPanLast = null;
    this.touchPanDist = 0;
  };

  public setPrepDragEnabled(enabled: boolean): void {
    this.prepDragEnabled = enabled;
    if (!enabled && this.draggingUnit) {
      this.draggingUnit = null;
      this.renderer.domElement.style.cursor = 'default';
    }
  }

  private handleResize = (): void => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const aspect = w / Math.max(1, h);
    const frustum = 11.5 / this.zoomFactor;
    this.camera.left = -frustum * aspect;
    this.camera.right = frustum * aspect;
    this.camera.top = frustum;
    this.camera.bottom = -frustum;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(w, h);
    this.hd2dPost.setSize(w, h, this.renderer.getPixelRatio());
    this.hd2dPost.setZoom(this.zoomFactor);
  };

  private handleWheel = (e: WheelEvent): void => {
    const delta = e.deltaY > 0 ? -0.08 : 0.08;
    this.zoomFactor = Math.max(0.55, Math.min(2.2, this.zoomFactor + delta));
    this.handleResize();
  };

  private updatePointer(e: PointerEvent | MouseEvent): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private pickTileAtPointer(): { x: number; z: number } | null {
    this.raycaster.setFromCamera(this.pointer, this.camera);

    // Check units first (makes clicking flying units accurate)
    const unitHits = this.raycaster.intersectObjects(this.unitGroup.children, true);
    for (const hit of unitHits) {
      const uid = hit.object.userData.unitId as string | undefined;
      if (uid && this.unitCoords.has(uid)) {
        return this.unitCoords.get(uid)!;
      }
    }

    // Fallback to terrain tiles
    const tileHits = this.raycaster.intersectObjects(this.tileMeshes, false);
    if (tileHits.length > 0) {
      const { tileX, tileZ } = tileHits[0].object.userData as { tileX?: number; tileZ?: number };
      if (typeof tileX === 'number' && typeof tileZ === 'number') {
        return { x: tileX, z: tileZ };
      }
    }
    return null;
  }

  private pickFacingArrowAtPointer(): Facing | null {
    if (this.facingArrowGroup.children.length === 0) return null;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.facingArrowGroup.children, true);
    for (const hit of hits) {
      const f = hit.object.userData.facingArrow as Facing | undefined;
      if (f !== undefined) return f;
    }
    return null;
  }

  private pickGroundTileOnly(): { x: number; z: number } | null {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const tileHits = this.raycaster.intersectObjects(this.tileMeshes, false);
    if (tileHits.length > 0) {
      const { tileX, tileZ } = tileHits[0].object.userData as { tileX?: number; tileZ?: number };
      if (typeof tileX === 'number' && typeof tileZ === 'number') {
        return { x: tileX, z: tileZ };
      }
    }
    return null;
  }

  private handlePointerDown = (e: PointerEvent): void => {
    if (!this.prepDragEnabled || e.button !== 0) return;
    this.updatePointer(e);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const unitHits = this.raycaster.intersectObjects(this.unitGroup.children, true);
    for (const hit of unitHits) {
      const uid = hit.object.userData.unitId as string | undefined;
      if (!uid) continue;
      const unit = this.unitStates.get(uid);
      const coord = this.unitCoords.get(uid);
      if (unit && unit.team === 'player' && coord) {
        this.draggingUnit = { unitId: uid, fromX: coord.x, fromZ: coord.z };
        this.renderer.domElement.style.cursor = 'grabbing';
        return;
      }
    }
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (!this.draggingUnit) return;
    const drag = this.draggingUnit;
    this.draggingUnit = null;
    this.renderer.domElement.style.cursor = 'default';

    this.updatePointer(e);
    const target = this.pickGroundTileOnly();
    if (target && (target.x !== drag.fromX || target.z !== drag.fromZ)) {
      this.suppressNextClick = true;
      this.onPrepUnitDrop?.(drag.fromX, drag.fromZ, target.x, target.z);
    }
  };

  private handlePointerMove = (e: PointerEvent): void => {
    this.updatePointer(e);

    if (this.draggingUnit) {
      const ground = this.pickGroundTileOnly();
      if (ground) {
        const wp = this.gridToWorld(ground.x, ground.z);
        const topY = this.tileTopY.get(`${ground.x},${ground.z}`) ?? 0.5;
        this.hoverOutline.position.set(wp.x, topY + 0.045, wp.z);
        this.hoverOutline.visible = true;
        const rig = this.unitRigs.get(this.draggingUnit.unitId);
        if (rig) {
          rig.root.position.set(wp.x, topY + 0.45, wp.z);
        }
      }
      return;
    }

    const arrowHit = this.pickFacingArrowAtPointer();
    if (arrowHit !== null) {
      this.hoveredFacingArrow = arrowHit;
      this.updateFacingArrowHighlights();
      if (this.facingArrowUnitId) {
        const rig = this.unitRigs.get(this.facingArrowUnitId);
        if (rig) rig.facingGroup.rotation.y = facingToYaw(arrowHit);
      }
      this.hoverOutline.visible = false;
      this.renderer.domElement.style.cursor = 'pointer';
      return;
    } else if (this.hoveredFacingArrow !== null) {
      this.hoveredFacingArrow = null;
      this.updateFacingArrowHighlights();
      this.renderer.domElement.style.cursor = 'default';
    }

    const hit = this.pickTileAtPointer();
    if (!hit) {
      if (this.hoveredTile) {
        this.hoveredTile = null;
        this.hoverOutline.visible = false;
        this.onTileHover?.(null, null);
      }
      return;
    }
    if (!this.hoveredTile || this.hoveredTile.x !== hit.x || this.hoveredTile.z !== hit.z) {
      this.hoveredTile = hit;
      const wp = this.gridToWorld(hit.x, hit.z);
      const topY = this.tileTopY.get(`${hit.x},${hit.z}`) ?? 0;
      this.hoverOutline.position.set(wp.x, topY + 0.045, wp.z);
      this.hoverOutline.visible = true;
      this.onTileHover?.(hit.x, hit.z);
    }
  };

  private handleClick = (e: MouseEvent): void => {
    if (this.suppressNextClick) {
      this.suppressNextClick = false;
      return;
    }
    this.updatePointer(e);
    const arrowHit = this.pickFacingArrowAtPointer();
    if (arrowHit !== null) {
      this.onFacingArrowClick?.(arrowHit);
      return;
    }
    const hit = this.pickTileAtPointer();
    if (hit) {
      this.onTileClick?.(hit.x, hit.z);
    }
  };

  private updateFacingArrowHighlights(): void {
    for (const child of this.facingArrowGroup.children) {
      const f = child.userData.facingArrow as Facing | undefined;
      const mesh = child as THREE.Mesh;
      const mat = mesh.material as THREE.MeshBasicMaterial;
      if (f === this.hoveredFacingArrow) {
        mat.color.setHex(0xffffff);
        mesh.scale.setScalar(1.3);
      } else {
        mat.color.setHex(0xfacc15);
        mesh.scale.setScalar(1.0);
      }
    }
  }

  public showFacingArrows(unitId: string | null): void {
    if (this.facingArrowUnitId === unitId) return;
    this.facingArrowUnitId = unitId;
    this.hoveredFacingArrow = null;
    this.clearAndDisposeGroup(this.facingArrowGroup);
    if (!unitId) return;

    const coord = this.unitCoords.get(unitId);
    if (!coord) return;
    const wp = this.gridToWorld(coord.x, coord.z);
    const topY = this.tileTopY.get(`${coord.x},${coord.z}`) ?? 0.5;

    const dirs: Array<{ facing: Facing; dx: number; dz: number; rotY: number }> = [
      { facing: 0, dx: 0, dz: -0.95, rotY: Math.PI },
      { facing: 1, dx: 0.95, dz: 0, rotY: Math.PI * 0.5 },
      { facing: 2, dx: 0, dz: 0.95, rotY: 0 },
      { facing: 3, dx: -0.95, dz: 0, rotY: -Math.PI * 0.5 },
    ];

    for (const d of dirs) {
      const geo = new THREE.ConeGeometry(0.24, 0.44, 4);
      geo.rotateX(Math.PI / 2);
      const mat = new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0.92,
      });
      const cone = new THREE.Mesh(geo, mat);
      cone.position.set(wp.x + d.dx, topY + 0.18, wp.z + d.dz);
      cone.rotation.y = d.rotY;
      cone.userData.facingArrow = d.facing;
      this.facingArrowGroup.add(cone);
    }
  }

  public rotateLeft(): void {
    this.setCameraAngle((this.angleIndex + 3) % 4);
  }

  public rotateRight(): void {
    this.setCameraAngle((this.angleIndex + 1) % 4);
  }

  public setCameraAngle(index: number): void {
    const next = ((index % 4) + 4) % 4;
    if (next === this.angleIndex && this.yawAnimProgress >= 1) return;

    this.angleIndex = next;
    this.animStartYaw = this.currentYaw;
    let target = YAW_ANGLES_RAD[next];
    // Shortest angular path
    let diff = target - this.animStartYaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.animTargetYaw = this.animStartYaw + diff;
    this.yawAnimProgress = 0;
    this.backdropEl.style.backgroundPosition = `${20 + this.angleIndex * 20}% 50%`;
    this.onCameraAngleChange?.(this.angleIndex);
  }

  public getCameraAngle(): number {
    return this.angleIndex;
  }

  private updateCameraTransform(): void {
    const dist = 28;
    const pitch = THREE.MathUtils.degToRad(CAMERA_PITCH_DEG);
    const horiz = Math.cos(pitch) * dist;
    const y = Math.sin(pitch) * dist + 1.5;
    const x = this.panX + Math.sin(this.currentYaw) * horiz;
    const z = this.panZ + Math.cos(this.currentYaw) * horiz;
    this.camera.position.set(x, y, z);
    this.camera.lookAt(this.panX, 1.0, this.panZ);
  }

  private gridToWorld(gx: number, gz: number): { x: number; z: number } {
    const w = this.currentMap?.width ?? 10;
    const d = this.currentMap?.depth ?? 10;
    return {
      x: (gx - (w - 1) / 2) * TILE_SIZE,
      z: (gz - (d - 1) / 2) * TILE_SIZE,
    };
  }

  private clearAndDisposeGroup(group: THREE.Group): void {
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      child.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) {
          mat.forEach((m) => m.dispose());
        } else if (mat) {
          mat.dispose();
        }
      });
    }
  }

  public loadMap(map: MapData): void {
    this.currentMap = map;
    this.tileTopY.clear();
    this.tileMeshes = [];

    this.clearAndDisposeGroup(this.mapGroup);
    this.clearAndDisposeGroup(this.decorGroup);
    this.clearAndDisposeGroup(this.wildlifeGroup);
    this.swayProps = [];
    this.birds = [];
    this.butterflies = [];
    this.critters = [];
    this.fireflyPoints = null;
    this.fireflyBaseY = null;
    this.rainPoints = null;
    this.setHighlights([]);

    const theme: StageTheme =
      map.name.includes('大聖堂') || map.name.includes('聖城') || map.id.includes('cathedral')
        ? 'cathedral'
        : map.name.includes('星骸') || map.name.includes('神偶') || map.id.includes('astral')
        ? 'astral_citadel'
        : map.id.includes('crystal') || map.name.includes('峽谷') || map.name.includes('機晶')
        ? 'crystal_canyon'
        : 'rainy_bridge';
    this.currentStageTheme = theme;
    const defaultWeather: WeatherKind =
      theme === 'crystal_canyon'
        ? 'snowfall'
        : theme === 'astral_citadel'
        ? 'thunderstorm'
        : 'sunny_breeze';

    for (const tile of map.tiles) {
      const wp = this.gridToWorld(tile.x, tile.z);
      const topY = this.buildTileMesh(tile, wp.x, wp.z);
      this.tileTopY.set(`${tile.x},${tile.z}`, topY);
    }

    this.buildChasmMist(map, theme);
    this.populateScenery(map, theme);
    this.populateWildlifeAndWeather(map, theme);
    this.setWeather(defaultWeather);
  }

  public getWeather(): WeatherKind {
    return this.currentWeather;
  }

  private createBrightSkyBackdrop(weather: WeatherKind): string {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 288;
    const ctx = c.getContext('2d')!;
    const sky = ctx.createLinearGradient(0, 0, 0, 288);
    if (weather === 'snowfall') {
      sky.addColorStop(0, '#4c8fd6');
      sky.addColorStop(0.48, '#93c8f4');
      sky.addColorStop(0.82, '#dceeff');
      sky.addColorStop(1, '#c4dcf2');
    } else {
      // Iconic FFTA radiant cerulean sky fading to warm golden-cream sunlit horizon
      sky.addColorStop(0, '#1d86e8');
      sky.addColorStop(0.42, '#5ec2ff');
      sky.addColorStop(0.76, '#bde8ff');
      sky.addColorStop(1, '#fff3cf');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 288);

    // Subtle golden sun atmospheric glow in upper-left (no chunky oval blobs)
    const sunGrad = ctx.createRadialGradient(96, 46, 8, 96, 46, 175);
    sunGrad.addColorStop(0, 'rgba(255, 252, 224, 0.72)');
    sunGrad.addColorStop(0.35, 'rgba(255, 244, 194, 0.28)');
    sunGrad.addColorStop(1, 'rgba(255, 240, 178, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, 512, 288);

    // Soft distant horizon mist band (clean FFTA sky readability)
    const horizonMist = ctx.createLinearGradient(0, 150, 0, 288);
    horizonMist.addColorStop(0, 'rgba(255, 255, 255, 0)');
    horizonMist.addColorStop(0.65, weather === 'snowfall' ? 'rgba(235, 246, 255, 0.36)' : 'rgba(255, 248, 222, 0.32)');
    horizonMist.addColorStop(1, weather === 'snowfall' ? 'rgba(205, 226, 244, 0.55)' : 'rgba(182, 224, 198, 0.38)');
    ctx.fillStyle = horizonMist;
    ctx.fillRect(0, 150, 512, 138);

    // Distant sunlit mountain silhouettes
    ctx.fillStyle = weather === 'snowfall' ? 'rgba(136, 175, 214, 0.65)' : 'rgba(92, 160, 188, 0.52)';
    ctx.beginPath();
    ctx.moveTo(0, 226);
    ctx.lineTo(74, 152);
    ctx.lineTo(148, 194);
    ctx.lineTo(246, 142);
    ctx.lineTo(342, 190);
    ctx.lineTo(432, 148);
    ctx.lineTo(512, 198);
    ctx.lineTo(512, 288);
    ctx.lineTo(0, 288);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = weather === 'snowfall' ? 'rgba(176, 206, 232, 0.72)' : 'rgba(104, 172, 128, 0.45)';
    ctx.beginPath();
    ctx.moveTo(0, 248);
    ctx.lineTo(118, 202);
    ctx.lineTo(222, 232);
    ctx.lineTo(356, 198);
    ctx.lineTo(476, 226);
    ctx.lineTo(512, 214);
    ctx.lineTo(512, 288);
    ctx.lineTo(0, 288);
    ctx.closePath();
    ctx.fill();

    return c.toDataURL('image/png');
  }

  private buildSunbeamTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, 'rgba(255, 248, 200, 0.0)');
    g.addColorStop(0.18, 'rgba(255, 246, 192, 0.48)');
    g.addColorStop(0.65, 'rgba(255, 236, 165, 0.24)');
    g.addColorStop(1, 'rgba(255, 236, 165, 0.0)');
    ctx.fillStyle = g;
    // Soft horizontal bell fade so beam edges are silky
    const hg = ctx.createLinearGradient(0, 0, 128, 0);
    hg.addColorStop(0, 'rgba(255,255,255,0)');
    hg.addColorStop(0.35, 'rgba(255,255,255,1)');
    hg.addColorStop(0.65, 'rgba(255,255,255,1)');
    hg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillRect(0, 0, 128, 256);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, 128, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private buildWindRibbonTexture(): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, 256, 64);
    const g = ctx.createLinearGradient(0, 32, 256, 32);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.28, 'rgba(235, 250, 255, 0.78)');
    g.addColorStop(0.7, 'rgba(255, 255, 255, 0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(8, 38);
    ctx.bezierCurveTo(74, 14, 152, 50, 246, 22);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(28, 46);
    ctx.bezierCurveTo(96, 24, 168, 54, 232, 34);
    ctx.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  public setWeather(weather: WeatherKind): void {
    this.currentWeather = weather;
    this.clearAndDisposeGroup(this.weatherGroup);
    this.sunbeams = [];
    this.windRibbons = [];
    this.snowPoints = null;
    this.leafPoints = null;
    this.rainPoints = null;
    this.lightningBolt = null;
    this.lightningFlash = 0;

    const theme = this.currentStageTheme;
    const glowTex = getSoftGlowParticleTexture();

    // 1. Lighting, fog, sprite ambient & backdrop per weather
    let backdropUrl =
      theme === 'crystal_canyon'
        ? './assets/maps/stage_crystal_canyon_backdrop.jpg'
        : theme === 'cathedral'
        ? './assets/maps/stage_cathedral_backdrop.jpg'
        : theme === 'astral_citadel'
        ? './assets/maps/stage_astral_citadel_backdrop.jpg'
        : './assets/maps/stage0_backdrop.jpg';

    if (weather === 'sunny_breeze') {
      this.hemiLight.color.setHex(0xbbe6ff);
      this.hemiLight.groundColor.setHex(0x6e9856);
      this.hemiLight.intensity = 1.42;
      this.dirLight.color.setHex(0xfff9de);
      this.baseDirIntensity = 1.92;
      this.dirLight.intensity = this.baseDirIntensity;
      this.rimLight.color.setHex(0x88d8ff);
      this.rimLight.intensity = 0.6;
      this.sceneSpriteAmbient = 0xffffff;
      this.scene.fog = new THREE.FogExp2(0xc4e8ff, 0.0055);
      this.hd2dPost.setProfile(theme);
      if (theme === 'rainy_bridge') {
        backdropUrl = this.createBrightSkyBackdrop('sunny_breeze');
      }
    } else if (weather === 'snowfall') {
      this.hemiLight.color.setHex(0xd6eeff);
      this.hemiLight.groundColor.setHex(0x7c9cb8);
      this.hemiLight.intensity = 1.38;
      this.dirLight.color.setHex(0xf2f9ff);
      this.baseDirIntensity = 1.65;
      this.dirLight.intensity = this.baseDirIntensity;
      this.rimLight.color.setHex(0xbae6fd);
      this.rimLight.intensity = 0.65;
      this.sceneSpriteAmbient = 0xf4f9ff;
      this.scene.fog = new THREE.FogExp2(0xd6ecff, 0.0085);
      this.hd2dPost.setProfile('snowfall');
      if (theme === 'rainy_bridge') {
        backdropUrl = this.createBrightSkyBackdrop('snowfall');
      }
    } else if (weather === 'thunderstorm') {
      this.hemiLight.color.setHex(0x8fa8d4);
      this.hemiLight.groundColor.setHex(0x283548);
      this.hemiLight.intensity = 1.05;
      this.dirLight.color.setHex(0xd8e8ff);
      this.baseDirIntensity = 1.28;
      this.dirLight.intensity = this.baseDirIntensity;
      this.rimLight.color.setHex(0x60a5fa);
      this.rimLight.intensity = 0.72;
      this.sceneSpriteAmbient = 0xdce8fa;
      this.scene.fog = new THREE.FogExp2(0x162238, 0.011);
      this.hd2dPost.setProfile('thunderstorm');
    } else {
      // rain_storm
      this.hemiLight.color.setHex(0xa8c6e8);
      this.hemiLight.groundColor.setHex(0x3a4e5c);
      this.hemiLight.intensity = 1.18;
      this.dirLight.color.setHex(0xe8f2ff);
      this.baseDirIntensity = 1.48;
      this.dirLight.intensity = this.baseDirIntensity;
      this.rimLight.color.setHex(0x7dd3fc);
      this.rimLight.intensity = 0.62;
      this.sceneSpriteAmbient = 0xeaf2ff;
      this.scene.fog = new THREE.FogExp2(0x1d2d44, 0.009);
      this.hd2dPost.setProfile(theme);
    }

    this.backdropEl.style.backgroundImage = `url("${backdropUrl}")`;
    this.backdropEl.style.backgroundPosition = `${20 + this.angleIndex * 20}% 50%`;
    const img = new Image();
    img.onload = () => {
      if (this.bgTexture) this.bgTexture.dispose();
      const tex = new THREE.Texture(img);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      this.bgTexture = tex;
      this.scene.background = tex;
    };
    img.src = backdropUrl;

    // Update all unit sprite ambient tints immediately
    for (const [id, rig] of this.unitRigs.entries()) {
      const u = this.unitStates.get(id);
      if (u) applyUnitStatusTint(rig, u, this.sceneSpriteAmbient);
    }

    // 2. Volumetric Sunbeams (God Rays) + Wind Gust Ribbons + Floating Leaves (sunny_breeze)
    if (weather === 'sunny_breeze') {
      const beamTex = this.buildSunbeamTexture();
      const beamSpecs: Array<[number, number, number, number]> = [
        [-4.5, 5.2, -3.0, 0.24],
        [-0.8, 5.8, -0.5, 0.28],
        [3.2, 5.4, 2.2, 0.22],
        [6.0, 5.0, -2.5, 0.19],
      ];
      beamSpecs.forEach(([bx, by, bz, op], idx) => {
        const mat = new THREE.MeshBasicMaterial({
          map: beamTex,
          color: 0xfff5c2,
          transparent: true,
          opacity: op,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
        });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 16.5), mat);
        mesh.position.set(bx, by, bz);
        mesh.rotation.z = -0.44;
        mesh.rotation.y = Math.PI * 0.25;
        this.weatherGroup.add(mesh);
        this.sunbeams.push({ mesh, baseOpacity: op, phase: idx * 1.4 });
      });

      // Curved sweeping wind-gust ribbons
      const windTex = this.buildWindRibbonTexture();
      for (let i = 0; i < 4; i++) {
        const mat = new THREE.MeshBasicMaterial({
          map: windTex,
          color: 0xffffff,
          transparent: true,
          opacity: 0.48,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
        });
        const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.0), mat);
        const baseY = 1.6 + i * 0.95;
        const baseZ = -5.5 + i * 3.8;
        ribbon.position.set(-14 + i * 7, baseY, baseZ);
        ribbon.rotation.x = -0.35;
        this.weatherGroup.add(ribbon);
        this.windRibbons.push({ mesh: ribbon, speed: 5.2 + i * 0.85, baseZ, baseY, phase: i * 1.7 });
      }

      // Sunlit drifting emerald-gold leaves / petals
      const leafCount = 26;
      const lPos = new Float32Array(leafCount * 3);
      for (let i = 0; i < leafCount; i++) {
        lPos[i * 3] = (Math.random() - 0.5) * 20;
        lPos[i * 3 + 1] = 1.0 + Math.random() * 6.5;
        lPos[i * 3 + 2] = (Math.random() - 0.5) * 20;
      }
      const lGeo = new THREE.BufferGeometry();
      lGeo.setAttribute('position', new THREE.BufferAttribute(lPos, 3));
      const lMat = new THREE.PointsMaterial({
        map: glowTex,
        color: 0xd9f99d,
        size: 0.28,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      });
      this.leafPoints = new THREE.Points(lGeo, lMat);
      this.weatherGroup.add(this.leafPoints);
    }

    // 3. Rain / Thunderstorm + Forked Sky Lightning Bolt
    if (weather === 'rain_storm' || weather === 'thunderstorm') {
      const rainCount = weather === 'thunderstorm' ? 180 : 115;
      const rPos = new Float32Array(rainCount * 3);
      for (let i = 0; i < rainCount; i++) {
        rPos[i * 3] = (Math.random() - 0.5) * 24;
        rPos[i * 3 + 1] = Math.random() * 14;
        rPos[i * 3 + 2] = (Math.random() - 0.5) * 24;
      }
      const rGeo = new THREE.BufferGeometry();
      rGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3));
      const rMat = new THREE.PointsMaterial({
        map: glowTex,
        color: 0xdbeafe,
        size: weather === 'thunderstorm' ? 0.22 : 0.18,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      });
      this.rainPoints = new THREE.Points(rGeo, rMat);
      this.weatherGroup.add(this.rainPoints);

      if (weather === 'thunderstorm') {
        // Wind-gust ribbons for storm intensity
        const windTex = this.buildWindRibbonTexture();
        for (let i = 0; i < 3; i++) {
          const mat = new THREE.MeshBasicMaterial({
            map: windTex,
            color: 0xbae6fd,
            transparent: true,
            opacity: 0.42,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
          });
          const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.1), mat);
          const baseY = 2.0 + i * 1.2;
          const baseZ = -4 + i * 4;
          ribbon.position.set(-14 + i * 8, baseY, baseZ);
          ribbon.rotation.x = -0.35;
          this.weatherGroup.add(ribbon);
          this.windRibbons.push({ mesh: ribbon, speed: 8.5 + i * 1.2, baseZ, baseY, phase: i * 2.1 });
        }

        // Background jagged lightning bolt
        const boltPts = [
          new THREE.Vector3(-4, 15, -11),
          new THREE.Vector3(-3.1, 11.8, -11),
          new THREE.Vector3(-4.4, 9.2, -11),
          new THREE.Vector3(-2.6, 6.4, -11),
          new THREE.Vector3(-3.8, 3.2, -11),
          new THREE.Vector3(-2.2, 0.5, -11),
        ];
        const boltGeo = new THREE.BufferGeometry().setFromPoints(boltPts);
        const boltMat = new THREE.LineBasicMaterial({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0,
        });
        this.lightningBolt = new THREE.Line(boltGeo, boltMat);
        this.weatherGroup.add(this.lightningBolt);
        this.lightningTimer = 1.6;
      }
    }

    // 4. Swirling Snowfall
    if (weather === 'snowfall') {
      const snowCount = 190;
      const sPos = new Float32Array(snowCount * 3);
      for (let i = 0; i < snowCount; i++) {
        sPos[i * 3] = (Math.random() - 0.5) * 24;
        sPos[i * 3 + 1] = Math.random() * 14;
        sPos[i * 3 + 2] = (Math.random() - 0.5) * 24;
      }
      const sGeo = new THREE.BufferGeometry();
      sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
      const sMat = new THREE.PointsMaterial({
        map: glowTex,
        color: 0xffffff,
        size: 0.34,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
      });
      this.snowPoints = new THREE.Points(sGeo, sMat);
      this.weatherGroup.add(this.snowPoints);
    }
  }

  private getChasmMistTexture(): THREE.CanvasTexture {
    if (this.chasmMistTex) return this.chasmMistTex;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, 256, 256);
    const puffs = [
      [64, 70, 68, 0.24],
      [172, 62, 74, 0.2],
      [120, 140, 86, 0.28],
      [215, 175, 62, 0.22],
      [42, 196, 66, 0.22],
      [148, 224, 58, 0.18],
    ];
    for (const [x, y, r, a] of puffs) {
      const g = ctx.createRadialGradient(x, y, 4, x, y, r);
      g.addColorStop(0, `rgba(210, 228, 255, ${a})`);
      g.addColorStop(0.55, `rgba(164, 192, 232, ${a * 0.45})`);
      g.addColorStop(1, 'rgba(130, 160, 210, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 1.2);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.chasmMistTex = tex;
    return tex;
  }

  private buildChasmMist(map: MapData, theme: StageTheme): void {
    const chasmTiles = map.tiles.filter((t) => t.terrain === 'chasm');
    if (chasmTiles.length === 0) return;

    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const t of chasmTiles) {
      const wp = this.gridToWorld(t.x, t.z);
      if (wp.x < minX) minX = wp.x;
      if (wp.x > maxX) maxX = wp.x;
      if (wp.z < minZ) minZ = wp.z;
      if (wp.z > maxZ) maxZ = wp.z;
    }
    const spanW = maxX - minX + TILE_SIZE;
    const spanD = maxZ - minZ + TILE_SIZE;
    const cx = (minX + maxX) * 0.5;
    const cz = (minZ + maxZ) * 0.5;

    const mistColor =
      theme === 'crystal_canyon'
        ? 0x67e8f9
        : theme === 'astral_citadel'
        ? 0xd8b4fe
        : theme === 'cathedral'
        ? 0xfde68a
        : 0x94b8e8;

    const mistTex = this.getChasmMistTexture();
    const mistLayer1 = new THREE.Mesh(
      new THREE.PlaneGeometry(spanW, spanD),
      new THREE.MeshBasicMaterial({
        map: mistTex,
        color: mistColor,
        transparent: true,
        opacity: 0.46,
        depthWrite: false,
      })
    );
    mistLayer1.rotation.x = -Math.PI / 2;
    mistLayer1.position.set(cx, -0.35, cz);
    this.mapGroup.add(mistLayer1);

    const mistLayer2 = new THREE.Mesh(
      new THREE.PlaneGeometry(spanW, spanD),
      new THREE.MeshBasicMaterial({
        map: mistTex,
        color: mistColor,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      })
    );
    mistLayer2.rotation.x = -Math.PI / 2;
    mistLayer2.position.set(cx, -0.95, cz);
    this.mapGroup.add(mistLayer2);
  }

  private add3DOakTreeProp(wx: number, wy: number, wz: number, seed: number, usePainted: boolean): void {
    const g = new THREE.Group();
    g.position.set(wx, wy, wz);
    g.rotation.y = (seed % 16) * 0.4;
    const sc = 0.88 + (seed % 5) * 0.06;
    g.scale.setScalar(sc);

    const woodTex = usePainted
      ? getStage0PaintedTileTextures('bridge').top
      : getTerrainTileTextures('bridge').top;
    const leafTex = usePainted
      ? getStage0PaintedTileTextures('grass').top
      : getTerrainTileTextures('grass').top;

    const barkMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      color: 0x9c7b60,
      roughness: 0.92,
    });
    const canopyDark = new THREE.MeshStandardMaterial({
      map: leafTex,
      color: 0x7ea682,
      roughness: 0.9,
    });
    const canopyMid = new THREE.MeshStandardMaterial({
      map: leafTex,
      color: 0x9cc498,
      roughness: 0.86,
    });
    const canopyHi = new THREE.MeshStandardMaterial({
      map: leafTex,
      color: 0xbde0b2,
      roughness: 0.82,
    });

    // Flared root base + gnarled trunk + two forked limbs
    const rootBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.20, 0.24, 7), barkMat);
    rootBase.position.y = 0.12;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.72, 7), barkMat);
    trunk.position.y = 0.56;
    trunk.rotation.z = 0.05;
    const limbL = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, 0.42, 6), barkMat);
    limbL.position.set(-0.14, 0.88, 0.04);
    limbL.rotation.z = 0.58;
    const limbR = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.065, 0.38, 6), barkMat);
    limbR.position.set(0.15, 0.84, -0.05);
    limbR.rotation.z = -0.52;
    g.add(rootBase, trunk, limbL, limbR);

    // Sculpted asymmetric multi-lobed watercolor canopy
    const lobes: Array<[number, number, number, number, number, number, THREE.Material]> = [
      [0, 1.18, 0, 0.42, 0.34, 0.40, canopyDark],
      [-0.30, 1.08, 0.14, 0.30, 0.26, 0.28, canopyDark],
      [0.32, 1.06, -0.10, 0.29, 0.25, 0.29, canopyMid],
      [-0.14, 1.32, -0.16, 0.31, 0.26, 0.30, canopyMid],
      [0.18, 1.28, 0.18, 0.28, 0.24, 0.27, canopyMid],
      [-0.04, 1.48, 0.04, 0.27, 0.22, 0.26, canopyHi],
    ];
    for (const [lx, ly, lz, sx, sy, sz, mat] of lobes) {
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), mat);
      puff.scale.set(sx, sy, sz);
      puff.position.set(lx, ly, lz);
      puff.rotation.set(lx * 2, lz * 3, ly);
      g.add(puff);
    }

    g.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    this.decorGroup.add(g);
  }

  private add3DPineTreeProp(wx: number, wy: number, wz: number, seed: number, usePainted: boolean): void {
    const g = new THREE.Group();
    g.position.set(wx, wy, wz);
    g.rotation.y = (seed % 14) * 0.45;
    const sc = 0.86 + (seed % 5) * 0.07;
    g.scale.setScalar(sc);

    const woodTex = usePainted
      ? getStage0PaintedTileTextures('bridge').top
      : getTerrainTileTextures('bridge').top;
    const leafTex = usePainted
      ? getStage0PaintedTileTextures('grass').top
      : getTerrainTileTextures('grass').top;

    const barkMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      color: 0x8f6f56,
      roughness: 0.92,
    });
    const pineDark = new THREE.MeshStandardMaterial({
      map: leafTex,
      color: 0x6e9982,
      roughness: 0.9,
    });
    const pineMid = new THREE.MeshStandardMaterial({
      map: leafTex,
      color: 0x8cb89b,
      roughness: 0.86,
    });
    const pineTop = new THREE.MeshStandardMaterial({
      map: leafTex,
      color: 0xafd6b8,
      roughness: 0.82,
    });

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.12, 0.72, 7), barkMat);
    trunk.position.y = 0.36;
    g.add(trunk);

    const tiers: Array<[number, number, number, THREE.Material]> = [
      [0.64, 0.46, 0.42, pineDark],
      [0.92, 0.39, 0.38, pineDark],
      [1.18, 0.32, 0.35, pineMid],
      [1.42, 0.24, 0.32, pineMid],
      [1.64, 0.15, 0.28, pineTop],
    ];
    for (let i = 0; i < tiers.length; i++) {
      const [ty, rad, h, mat] = tiers[i];
      const cone = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 7), mat);
      cone.position.set((i % 2 === 0 ? 1 : -1) * 0.02, ty, (i % 3 === 0 ? -1 : 1) * 0.015);
      cone.rotation.y = i * 0.85;
      cone.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.03;
      g.add(cone);
    }

    g.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    this.decorGroup.add(g);
  }

  private add3DFlowerClusterProp(
    wx: number,
    wy: number,
    wz: number,
    bloomColorHex: number | null,
    seed: number,
    usePainted: boolean
  ): void {
    const g = new THREE.Group();
    g.position.set(wx, wy, wz);
    g.rotation.y = (seed % 10) * 0.62;

    const leafTex = usePainted
      ? getStage0PaintedTileTextures('grass').top
      : getTerrainTileTextures('grass').top;
    const bushMat = new THREE.MeshStandardMaterial({
      map: leafTex,
      color: 0x94ba8f,
      roughness: 0.9,
    });

    // Organic low mossy shrub mound + 2 smaller tufts
    const mound1 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 1), bushMat);
    mound1.scale.set(1.15, 0.55, 1.05);
    mound1.position.set(0, 0.07, 0);
    const mound2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 1), bushMat);
    mound2.scale.set(1.1, 0.6, 1.0);
    mound2.position.set(0.14, 0.05, 0.08);
    g.add(mound1, mound2);

    if (bloomColorHex !== null) {
      const bloomMat = new THREE.MeshStandardMaterial({
        color: bloomColorHex,
        emissive: bloomColorHex,
        emissiveIntensity: 0.25,
        roughness: 0.6,
      });
      const offsets: Array<[number, number, number]> = [
        [-0.05, 0.15, 0.02],
        [0.06, 0.14, -0.05],
        [0.14, 0.11, 0.09],
        [-0.08, 0.12, -0.06],
      ];
      for (const [bx, by, bz] of offsets) {
        const bud = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), bloomMat);
        bud.position.set(bx, by, bz);
        g.add(bud);
      }
    }

    g.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    this.decorGroup.add(g);
  }

  private add3DBarrelCrateProp(wx: number, wy: number, wz: number, seed: number, usePainted: boolean): void {
    const g = new THREE.Group();
    g.position.set(wx, wy, wz);
    g.rotation.y = (seed % 8) * 0.78;

    const woodTex = usePainted
      ? getStage0PaintedTileTextures('bridge').top
      : getTerrainTileTextures('bridge').top;
    const woodMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      color: 0xa68362,
      roughness: 0.85,
    });
    const ironMat = new THREE.MeshStandardMaterial({
      color: 0x252b34,
      roughness: 0.45,
      metalness: 0.7,
    });

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.12, 0.34, 8), woodMat);
    barrel.position.set(-0.1, 0.17, 0);
    const hoop1 = new THREE.Mesh(new THREE.CylinderGeometry(0.136, 0.136, 0.03, 8), ironMat);
    hoop1.position.set(-0.1, 0.26, 0);
    const hoop2 = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.132, 0.03, 8), ironMat);
    hoop2.position.set(-0.1, 0.09, 0);

    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), woodMat);
    crate.position.set(0.14, 0.12, 0.06);
    crate.rotation.y = 0.25;

    g.add(barrel, hoop1, hoop2, crate);
    g.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    this.decorGroup.add(g);
  }

  private add3DLanternProp(
    wx: number,
    wy: number,
    wz: number,
    facingInwardSign: number,
    usePainted = true
  ): void {
    const g = new THREE.Group();
    g.position.set(wx, wy, wz);

    const stoneTex = usePainted
      ? getStage0PaintedTileTextures('stone').top
      : getTerrainTileTextures('stone').top;
    const masonryMat = new THREE.MeshStandardMaterial({
      map: stoneTex,
      color: 0x9aa4b5,
      roughness: 0.88,
      metalness: 0.05,
    });
    const ironMat = new THREE.MeshStandardMaterial({
      color: 0x1f252e,
      roughness: 0.46,
      metalness: 0.74,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xa68342,
      roughness: 0.4,
      metalness: 0.68,
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xffe8a8,
      emissive: 0xffa726,
      emissiveIntensity: 2.0,
      roughness: 0.18,
    });

    // Medieval carved stone bridge parapet curb + square masonry bollard post
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, TILE_SIZE * 0.94), masonryMat);
    curb.position.set(0, 0.11, 0);
    const postBase = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.38, 0.26), masonryMat);
    postBase.position.set(0, 0.19, 0);
    const postCap = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.07, 0.30), masonryMat);
    postCap.position.set(0, 0.41, 0);

    // Wrought-iron streetlamp mounted atop the stone bridge post
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.1, 6), ironMat);
    base.position.y = 0.49;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.045, 0.74, 6), ironMat);
    pole.position.y = 0.88;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.038, 0.038), ironMat);
    arm.position.set(facingInwardSign * 0.11, 1.24, 0);
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.025), ironMat);
    brace.position.set(facingInwardSign * 0.07, 1.17, 0);
    brace.rotation.z = facingInwardSign * 0.65;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.11, 6), brassMat);
    cap.position.set(facingInwardSign * 0.21, 1.18, 0);
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.058, 0.19, 6), glassMat);
    lamp.position.set(facingInwardSign * 0.21, 1.05, 0);
    const bottomCap = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.06, 6), brassMat);
    bottomCap.rotation.x = Math.PI;
    bottomCap.position.set(facingInwardSign * 0.21, 0.94, 0);

    g.add(curb, postBase, postCap, base, pole, arm, brace, cap, lamp, bottomCap);
    g.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    this.decorGroup.add(g);
  }

  private add3DRuinedMerlonProp(wx: number, wy: number, wz: number, usePainted: boolean): void {
    const g = new THREE.Group();
    g.position.set(wx, wy, wz);
    const stoneTex = usePainted
      ? getStage0PaintedTileTextures('stone').top
      : getTerrainTileTextures('stone').top;
    const masonryMat = new THREE.MeshStandardMaterial({
      map: stoneTex,
      color: 0x949eae,
      roughness: 0.9,
      metalness: 0.04,
    });
    const wall = new THREE.Mesh(new THREE.BoxGeometry(TILE_SIZE * 0.88, 0.34, 0.22), masonryMat);
    wall.position.set(0, 0.17, -0.62);
    const merlonL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.24), masonryMat);
    merlonL.position.set(-0.42, 0.44, -0.62);
    const merlonR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.24), masonryMat);
    merlonR.position.set(0.42, 0.41, -0.62);
    g.add(wall, merlonL, merlonR);
    g.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    this.decorGroup.add(g);
  }

  private add3DMossyRockProp(wx: number, wy: number, wz: number, seed: number, usePainted: boolean): void {
    const g = new THREE.Group();
    g.position.set(wx, wy, wz);
    g.rotation.y = (seed % 12) * 0.52;

    const stoneTex = usePainted
      ? getStage0PaintedTileTextures('stone').top
      : getTerrainTileTextures('stone').top;
    const rockMat = new THREE.MeshStandardMaterial({
      map: stoneTex,
      color: 0x9aa3b2,
      roughness: 0.92,
      metalness: 0.04,
    });
    const mossMat = new THREE.MeshStandardMaterial({
      color: 0x38573d,
      roughness: 0.95,
    });

    const mainRock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), rockMat);
    mainRock.scale.set(1.15, 0.72, 0.95);
    mainRock.position.y = 0.13;
    const subRock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13, 0), rockMat);
    subRock.position.set(0.16, 0.08, 0.08);
    const mossPatch = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 5), mossMat);
    mossPatch.scale.set(1.3, 0.35, 1.1);
    mossPatch.position.set(-0.04, 0.24, 0.02);

    g.add(mainRock, subRock, mossPatch);
    g.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    this.decorGroup.add(g);
  }

  private add3DCrystalProp(wx: number, wy: number, wz: number, seed: number): void {
    const g = new THREE.Group();
    g.position.set(wx, wy, wz);
    g.rotation.y = (seed % 10) * 0.62;

    const crystalMat = new THREE.MeshStandardMaterial({
      color: seed % 2 === 0 ? 0x38bdf8 : 0xd946ef,
      emissive: seed % 2 === 0 ? 0x0ea5e9 : 0xa21caf,
      emissiveIntensity: 1.35,
      roughness: 0.18,
      metalness: 0.2,
      transparent: true,
      opacity: 0.9,
    });
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x242836, roughness: 0.9 });

    const base = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), baseMat);
    base.scale.set(1.2, 0.5, 1.1);
    base.position.y = 0.06;
    const spire1 = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.46, 5), crystalMat);
    spire1.position.set(0, 0.24, 0);
    spire1.rotation.z = 0.08;
    const spire2 = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.32, 5), crystalMat);
    spire2.position.set(0.1, 0.16, 0.05);
    spire2.rotation.z = -0.32;
    const spire3 = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.28, 5), crystalMat);
    spire3.position.set(-0.1, 0.14, -0.04);
    spire3.rotation.z = 0.38;

    g.add(base, spire1, spire2, spire3);
    g.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    this.decorGroup.add(g);
  }

  private populateScenery(map: MapData, theme: StageTheme): void {
    const isEdge = (x: number, z: number) =>
      x === 0 || z === 0 || x === map.width - 1 || z === map.depth - 1;
    const usePainted = theme === 'rainy_bridge';

    for (const tile of map.tiles) {
      const hash = (tile.x * 73856093) ^ (tile.z * 19349663);
      const pseudo = Math.abs(hash) % 100;
      const wp = this.gridToWorld(tile.x, tile.z);
      const topY = this.tileTopY.get(`${tile.x},${tile.z}`) ?? 0.5;

      // Edge grass -> sculpted 3D watercolor-textured trees that cast real soft shadows
      if (tile.terrain === 'grass' && isEdge(tile.x, tile.z) && pseudo < 44) {
        const cornerX = tile.x === 0 ? -0.46 : tile.x === map.width - 1 ? 0.46 : (pseudo % 2 === 0 ? -0.42 : 0.42);
        const cornerZ = tile.z === 0 ? -0.46 : tile.z === map.depth - 1 ? 0.46 : (pseudo % 3 === 0 ? -0.42 : 0.42);
        if (pseudo % 2 === 0) {
          this.add3DPineTreeProp(wp.x + cornerX, topY, wp.z + cornerZ, pseudo, usePainted);
        } else {
          this.add3DOakTreeProp(wp.x + cornerX, topY, wp.z + cornerZ, pseudo, usePainted);
        }
      } else if (tile.terrain === 'grass' && pseudo < 32) {
        // Organic 3D mossy meadow shrubs & delicate wildflowers at tile corners
        const offsetX = pseudo % 2 === 0 ? -0.48 : 0.48;
        const offsetZ = pseudo % 3 === 0 ? -0.48 : 0.48;
        const bloomHex = pseudo < 11 ? 0xf2d07b : pseudo < 22 ? 0x8ec5fc : null;
        this.add3DFlowerClusterProp(wp.x + offsetX, topY, wp.z + offsetZ, bloomHex, pseudo, usePainted);
      } else if (tile.terrain === 'stone' && tile.z === 0 && usePainted) {
        // Weathered medieval fortress battlements along the rear high ground edge
        this.add3DRuinedMerlonProp(wp.x, topY, wp.z, usePainted);
      } else if (tile.terrain === 'stone' && tile.z === 7 && (tile.x === 2 || tile.x === 7) && usePainted) {
        // Medieval wooden supply barrels & crates beside the cottage porch & stone steps
        this.add3DBarrelCrateProp(wp.x + (tile.x === 7 ? -0.42 : 0.42), topY, wp.z + 0.42, pseudo, usePainted);
      } else if (tile.terrain === 'stone' && pseudo < 24) {
        // Sculpted 3D mossy stone boulder clusters textured with painted masonry
        const offsetX = pseudo % 2 === 0 ? -0.46 : 0.46;
        const offsetZ = pseudo % 3 === 0 ? -0.46 : 0.46;
        this.add3DMossyRockProp(wp.x + offsetX, topY, wp.z + offsetZ, pseudo, usePainted);
      } else if (tile.terrain === 'bridge' && theme === 'rainy_bridge' && (tile.x === 4 || tile.x === 5)) {
        // Sculpted 3D stone bridge balustrades + wrought-iron streetlamps with warm blooming amber glass
        const isLeft = tile.x === 4;
        const sideX = isLeft ? -0.66 : 0.66;
        this.add3DLanternProp(wp.x + sideX, topY, wp.z, isLeft ? 1 : -1, usePainted);
        if (tile.z % 2 === 0) {
          const lanternLight = new THREE.PointLight(0xffb74d, 1.55, 6.2, 1.7);
          lanternLight.position.set(wp.x + sideX, topY + 1.08, wp.z);
          this.decorGroup.add(lanternLight);
        }
      } else if (tile.terrain === 'crystal' && theme === 'crystal_canyon' && pseudo < 45) {
        const offsetX = pseudo % 2 === 0 ? -0.48 : 0.48;
        const offsetZ = pseudo % 3 === 0 ? -0.48 : 0.48;
        this.add3DCrystalProp(wp.x + offsetX, topY, wp.z + offsetZ, pseudo);
        if (pseudo < 18) {
          const crystalColor = pseudo % 2 === 0 ? 0x38bdf8 : 0xe879f9;
          const crystalLight = new THREE.PointLight(crystalColor, 1.35, 5.2, 1.7);
          crystalLight.position.set(wp.x + offsetX, topY + 0.55, wp.z + offsetZ);
          this.decorGroup.add(crystalLight);
        }
      }
    }
  }

  private populateWildlifeAndWeather(map: MapData, theme: StageTheme): void {
    const glowTex = getSoftGlowParticleTexture();

    // 1. 3 graceful silhouette birds gliding high across the sky
    const birdTextures = getWildlifeTextures('bird');
    for (let i = 0; i < 3; i++) {
      const mat = new THREE.SpriteMaterial({
        map: birdTextures[0],
        transparent: true,
        opacity: 0.72,
        alphaTest: 0.1,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.scale.set(0.75, 0.75, 1);
      this.wildlifeGroup.add(sprite);
      this.birds.push({
        sprite,
        textures: birdTextures,
        centerX: (i - 1) * 1.5,
        centerZ: (i - 1) * 1.2,
        radius: 5.5 + i * 1.8,
        speed: 0.32 + i * 0.07,
        angle: i * 2.1,
        baseY: 6.4 + i * 0.7,
        phase: i * 1.3,
      });
    }

    // 2. Theme-specific atmospheric particles (soft glowing orbs & rain)
    if (theme === 'rainy_bridge') {
      const count = 14;
      const pos = new Float32Array(count * 3);
      this.fireflyBaseY = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * map.width * TILE_SIZE * 0.9;
        const by = 1.1 + Math.random() * 2.4;
        pos[i * 3 + 1] = by;
        this.fireflyBaseY[i] = by;
        pos[i * 3 + 2] = (Math.random() - 0.5) * map.depth * TILE_SIZE * 0.9;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({
        map: glowTex,
        color: 0xffe8a3,
        size: 0.36,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      this.fireflyPoints = new THREE.Points(geo, mat);
      this.wildlifeGroup.add(this.fireflyPoints);
    } else if (theme === 'cathedral') {
      const moteCount = 18;
      const pos = new Float32Array(moteCount * 3);
      this.fireflyBaseY = new Float32Array(moteCount);
      for (let i = 0; i < moteCount; i++) {
        pos[i * 3] = (Math.random() - 0.5) * map.width * TILE_SIZE * 0.85;
        const by = 1.0 + Math.random() * 3.2;
        pos[i * 3 + 1] = by;
        this.fireflyBaseY[i] = by;
        pos[i * 3 + 2] = (Math.random() - 0.5) * map.depth * TILE_SIZE * 0.85;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({
        map: glowTex,
        color: 0xfde68a,
        size: 0.34,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      this.fireflyPoints = new THREE.Points(geo, mat);
      this.wildlifeGroup.add(this.fireflyPoints);

      const amberPositions: Array<[number, number, number]> = [
        [-4.2, 2.4, -3.2],
        [4.2, 2.4, -3.2],
        [0, 2.8, 3.6],
      ];
      for (const [lx, ly, lz] of amberPositions) {
        const light = new THREE.PointLight(0xf59e0b, 1.45, 7.5, 1.6);
        light.position.set(lx, ly, lz);
        this.decorGroup.add(light);
      }
    } else if (theme === 'astral_citadel') {
      const moteCount = 22;
      const pos = new Float32Array(moteCount * 3);
      this.fireflyBaseY = new Float32Array(moteCount);
      for (let i = 0; i < moteCount; i++) {
        pos[i * 3] = (Math.random() - 0.5) * map.width * TILE_SIZE * 0.9;
        const by = 0.9 + Math.random() * 3.8;
        pos[i * 3 + 1] = by;
        this.fireflyBaseY[i] = by;
        pos[i * 3 + 2] = (Math.random() - 0.5) * map.depth * TILE_SIZE * 0.9;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({
        map: glowTex,
        color: 0xf0abfc,
        size: 0.36,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      this.fireflyPoints = new THREE.Points(geo, mat);
      this.wildlifeGroup.add(this.fireflyPoints);

      const astralLights: Array<[number, number, number, number]> = [
        [0xc084fc, -4.0, 2.6, 0],
        [0xfacc15, 0, 3.4, -3.5],
        [0xc084fc, 4.0, 2.6, 2.5],
      ];
      for (const [col, lx, ly, lz] of astralLights) {
        const light = new THREE.PointLight(col, 1.5, 8.0, 1.6);
        light.position.set(lx, ly, lz);
        this.decorGroup.add(light);
      }
    } else {
      const bTex = getWildlifeTextures('butterfly');
      for (let i = 0; i < 4; i++) {
        const mat = new THREE.SpriteMaterial({
          map: bTex[0],
          transparent: true,
          alphaTest: 0.15,
        });
        const sprite = new THREE.Sprite(mat);
        sprite.scale.set(0.42, 0.42, 1);
        const bx = (Math.random() - 0.5) * map.width * TILE_SIZE * 0.7;
        const by = 1.6 + Math.random() * 2.0;
        const bz = (Math.random() - 0.5) * map.depth * TILE_SIZE * 0.7;
        sprite.position.set(bx, by, bz);
        this.wildlifeGroup.add(sprite);
        this.butterflies.push({
          sprite,
          textures: bTex,
          baseX: bx,
          baseY: by,
          baseZ: bz,
          phase: i * 1.4,
        });
      }

      const moteCount = 14;
      const pos = new Float32Array(moteCount * 3);
      this.fireflyBaseY = new Float32Array(moteCount);
      for (let i = 0; i < moteCount; i++) {
        pos[i * 3] = (Math.random() - 0.5) * map.width * TILE_SIZE * 0.85;
        const by = 0.8 + Math.random() * 3.0;
        pos[i * 3 + 1] = by;
        this.fireflyBaseY[i] = by;
        pos[i * 3 + 2] = (Math.random() - 0.5) * map.depth * TILE_SIZE * 0.85;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({
        map: glowTex,
        color: 0x67e8f9,
        size: 0.34,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      this.fireflyPoints = new THREE.Points(geo, mat);
      this.wildlifeGroup.add(this.fireflyPoints);
    }
  }

  private buildTileMesh(tile: TileData, wx: number, wz: number): number {
    const useStage0Painted = tile.terrain !== 'crystal' && tile.terrain !== 'chasm';
    const tex = useStage0Painted
      ? getStage0PaintedTileTextures(tile.terrain)
      : getTerrainTileTextures(tile.terrain);
    const DIORAMA_BASE_Y = -1.65;
    const topY = tile.terrain === 'chasm' ? 0.05 : tile.height * HEIGHT_STEP;

    if (tile.terrain === 'chasm') {
      // Deep gorge floor recessed well below the bridge and cliffs
      const voidPlane = new THREE.Mesh(
        new THREE.BoxGeometry(TILE_SIZE * 0.98, 0.2, TILE_SIZE * 0.98),
        new THREE.MeshStandardMaterial({
          map: tex.top,
          color: 0x1b2438,
          roughness: 0.96,
        })
      );
      voidPlane.position.set(wx, DIORAMA_BASE_Y - 0.1, wz);
      voidPlane.userData = { tileX: tile.x, tileZ: tile.z };
      this.mapGroup.add(voidPlane);
      this.tileMeshes.push(voidPlane);
      return 0.05;
    }

    const wallExtra = tile.terrain === 'wall' ? 1.2 : 0;
    const blockTopY = topY + wallExtra;
    const blockHeight = Math.max(0.6, blockTopY - DIORAMA_BASE_Y);
    const isWater = tile.terrain === 'water';
    const isCrystal = tile.terrain === 'crystal';

    // Deterministic per-tile bright FFTA-inspired sunlit tonal variation
    const tileHash = Math.abs((tile.x * 73856093) ^ (tile.z * 19349663));
    const toneMul =
      tile.terrain === 'grass' || tile.terrain === 'stone' || tile.terrain === 'roof'
        ? 0.94 + ((tileHash % 14) / 100)
        : 1.0;
    const baseHex =
      tile.terrain === 'grass'
        ? 0xcff59a
        : tile.terrain === 'stone'
        ? 0xf4ebd8
        : tile.terrain === 'water'
        ? 0x7ae2ff
        : tile.terrain === 'roof'
        ? 0xf6d8ba
        : 0xffffff;
    const topTint = new THREE.Color(baseHex).multiplyScalar(toneMul);

    const sideMat = new THREE.MeshStandardMaterial({
      map: tex.side,
      color: tile.terrain === 'roof' ? 0xf2eadc : useStage0Painted ? 0xe4d9c3 : 0xffffff,
      vertexColors: true,
      roughness: 0.86,
    });
    const topMat = new THREE.MeshStandardMaterial({
      map: tex.top,
      color: topTint,
      emissive: isCrystal ? 0x0ea5e9 : 0x000000,
      emissiveIntensity: isCrystal ? 0.25 : 0,
      transparent: isWater,
      opacity: isWater ? 0.86 : 1,
      roughness: isWater ? 0.22 : 0.78,
    });

    const boxGeo = new THREE.BoxGeometry(TILE_SIZE * 0.985, blockHeight, TILE_SIZE * 0.985);
    // Vertical cliff ambient occlusion via vertex colors (bright at top, darkened toward diorama base)
    const posAttr = boxGeo.getAttribute('position') as THREE.BufferAttribute;
    const colors = new Float32Array(posAttr.count * 3);
    for (let i = 0; i < posAttr.count; i++) {
      const isTop = posAttr.getY(i) > 0;
      const shadeR = isTop ? 1.0 : 0.34;
      const shadeG = isTop ? 1.0 : 0.38;
      const shadeB = isTop ? 1.0 : 0.48;
      colors[i * 3] = shadeR;
      colors[i * 3 + 1] = shadeG;
      colors[i * 3 + 2] = shadeB;
    }
    boxGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Rotate top-face UVs in 90-deg steps on grass/stone to break tiling repetition
    if (tile.terrain === 'grass' || tile.terrain === 'stone') {
      const rotSteps = (tile.x * 7 + tile.z * 13) & 3;
      if (rotSteps > 0) {
        const uvAttr = boxGeo.getAttribute('uv') as THREE.BufferAttribute;
        // BoxGeometry face order: +x (0..3), -x (4..7), +y TOP (8..11), -y (12..15), +z (16..19), -z (20..23)
        for (let i = 8; i < 12; i++) {
          let u = uvAttr.getX(i) - 0.5;
          let v = uvAttr.getY(i) - 0.5;
          for (let r = 0; r < rotSteps; r++) {
            const nu = -v;
            const nv = u;
            u = nu;
            v = nv;
          }
          uvAttr.setXY(i, u + 0.5, v + 0.5);
        }
        uvAttr.needsUpdate = true;
      }
    }

    const box = new THREE.Mesh(boxGeo, [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]);
    const centerY = DIORAMA_BASE_Y + blockHeight / 2;
    box.position.set(wx, centerY, wz);
    box.receiveShadow = true;
    box.castShadow = true;
    box.userData = { tileX: tile.x, tileZ: tile.z };
    this.mapGroup.add(box);
    this.tileMeshes.push(box);

    // Subtle tile border frame for crisp yet painterly grid readability
    const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(TILE_SIZE * 0.985, 0.015, TILE_SIZE * 0.985));
    const line = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: 0x0b1020, transparent: true, opacity: 0.16 })
    );
    line.position.set(wx, blockTopY + 0.01, wz);
    this.mapGroup.add(line);

    if (isCrystal) {
      const shard = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.18, 0),
        new THREE.MeshStandardMaterial({
          color: 0x7dd3fc,
          emissive: 0x38bdf8,
          emissiveIntensity: 0.8,
          flatShading: true,
        })
      );
      shard.position.set(wx + 0.45, topY + 0.22, wz - 0.45);
      this.mapGroup.add(shard);
    }

    if (tile.terrain === 'roof' && this.currentMap) {
      this.add3DBuildingDetails(this.currentMap, tile, wx, topY, wz);
    }

    return topY;
  }

  private add3DBuildingDetails(
    map: MapData,
    tile: TileData,
    wx: number,
    topY: number,
    wz: number
  ): void {
    const getNeighbor = (nx: number, nz: number) =>
      nx >= 0 && nz >= 0 && nx < map.width && nz < map.depth
        ? map.tiles[nz * map.width + nx]
        : undefined;

    const timberMat = new THREE.MeshStandardMaterial({
      color: 0x3b281c,
      roughness: 0.85,
      metalness: 0.06,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x4f3626,
      roughness: 0.82,
    });
    const windowGlowMat = new THREE.MeshStandardMaterial({
      color: 0xffe6a3,
      emissive: 0xffa62b,
      emissiveIntensity: 1.55,
      roughness: 0.25,
    });
    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x676f7d,
      roughness: 0.92,
    });

    const dirs: Array<{ dx: number; dz: number; rotY: number }> = [
      { dx: 0, dz: -1, rotY: Math.PI },
      { dx: 0, dz: 1, rotY: 0 },
      { dx: -1, dz: 0, rotY: -Math.PI / 2 },
      { dx: 1, dz: 0, rotY: Math.PI / 2 },
    ];

    const half = TILE_SIZE * 0.5;
    let isNorthEdge = false;
    let isWestEdge = false;

    for (const d of dirs) {
      const nb = getNeighbor(tile.x + d.dx, tile.z + d.dz);
      const isSameRoof = nb?.terrain === 'roof' && nb.height === tile.height;
      if (isSameRoof) continue;

      if (d.dz === -1) isNorthEdge = true;
      if (d.dx === -1) isWestEdge = true;

      const sideGroup = new THREE.Group();
      sideGroup.position.set(wx + d.dx * half, topY, wz + d.dz * half);
      sideGroup.rotation.y = d.rotY;

      // 1. Overhanging dark-oak roof eaves & cornice beam
      const eave = new THREE.Mesh(new THREE.BoxGeometry(TILE_SIZE * 1.06, 0.13, 0.18), timberMat);
      eave.position.set(0, -0.04, 0.04);
      eave.castShadow = true;
      sideGroup.add(eave);

      // Corner timber corbel brackets under the eave
      for (const bx of [-0.52, 0.52]) {
        const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.22, 0.14), trimMat);
        bracket.position.set(bx, -0.18, 0.01);
        sideGroup.add(bracket);
      }

      // 2. Climbable wooden ladder if adjacent tile is walkable & 1..2 steps lower
      const heightDiff = nb && nb.walkable ? tile.height - nb.height : 99;
      if (nb && nb.walkable && heightDiff >= 1 && heightDiff <= 2) {
        const ladderH = heightDiff * HEIGHT_STEP + 0.15;
        const ladderGroup = new THREE.Group();
        ladderGroup.position.set(0, -ladderH * 0.5, 0.06);
        for (const railX of [-0.2, 0.2]) {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, ladderH, 0.06), trimMat);
          rail.position.set(railX, 0, 0);
          ladderGroup.add(rail);
        }
        const rungs = Math.max(3, Math.floor(ladderH / 0.22));
        for (let r = 0; r < rungs; r++) {
          const ry = -ladderH * 0.42 + (r / Math.max(1, rungs - 1)) * (ladderH * 0.84);
          const rung = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.045, 0.045), timberMat);
          rung.position.set(0, ry, 0.01);
          ladderGroup.add(rung);
        }
        sideGroup.add(ladderGroup);
      } else if (!nb || !nb.walkable || tile.height - nb.height >= 2) {
        // 3. Warm glowing mullioned medieval window on exposed house facade
        const winY = -0.68;
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.62, 0.08), timberMat);
        frame.position.set(0, winY, 0.01);
        const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.48), windowGlowMat);
        glass.position.set(0, winY, 0.056);
        const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.50, 0.03), timberMat);
        mullionV.position.set(0, winY, 0.055);
        const mullionH = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.045, 0.03), timberMat);
        mullionH.position.set(0, winY, 0.055);
        const sill = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.14), stoneMat);
        sill.position.set(0, winY - 0.34, 0.04);
        sideGroup.add(frame, glass, mullionV, mullionH, sill);
      }

      this.decorGroup.add(sideGroup);
    }

    // 4. Stone chimney stack on the north-west corner of each medieval building cluster
    if (isNorthEdge && isWestEdge) {
      const chimGroup = new THREE.Group();
      chimGroup.position.set(wx - 0.46, topY, wz - 0.46);
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.62, 0.32), stoneMat);
      shaft.position.y = 0.31;
      shaft.castShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.10, 0.40), timberMat);
      cap.position.y = 0.65;
      chimGroup.add(shaft, cap);
      this.decorGroup.add(chimGroup);
    }
  }

  public setHighlights(highlights: TileHighlight[]): void {
    while (this.highlightGroup.children.length > 0) {
      this.highlightGroup.remove(this.highlightGroup.children[0]);
    }
    for (const hl of highlights) {
      const wp = this.gridToWorld(hl.x, hl.z);
      const topY = this.tileTopY.get(`${hl.x},${hl.z}`) ?? 0.1;
      const isDanger = hl.kind === 'danger';
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(TILE_SIZE * (isDanger ? 0.92 : 0.86), TILE_SIZE * (isDanger ? 0.92 : 0.86)),
        new THREE.MeshBasicMaterial({
          color: HIGHLIGHT_COLORS[hl.kind],
          transparent: true,
          opacity: isDanger ? 0.24 : hl.kind === 'selected' ? 0.55 : 0.42,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      plane.rotation.x = -Math.PI / 2;
      plane.position.set(wp.x, topY + (isDanger ? 0.018 : 0.025), wp.z);
      this.highlightGroup.add(plane);
    }
  }

  public setPathPreview(path: Array<{ x: number; z: number }>): void {
    this.clearAndDisposeGroup(this.pathPreviewGroup);
    if (path.length < 2) return;

    const dotMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });

    for (let i = 1; i < path.length; i++) {
      const prev = path[i - 1];
      const curr = path[i];
      const wp1 = this.gridToWorld(prev.x, prev.z);
      const wp2 = this.gridToWorld(curr.x, curr.z);
      const y1 = (this.tileTopY.get(`${prev.x},${prev.z}`) ?? 0.5) + 0.09;
      const y2 = (this.tileTopY.get(`${curr.x},${curr.z}`) ?? 0.5) + 0.09;

      // Connecting glowing trail segment
      const dx = wp2.x - wp1.x;
      const dz = wp2.z - wp1.z;
      const len = Math.hypot(dx, dz);
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, len), dotMat);
      seg.position.set((wp1.x + wp2.x) * 0.5, Math.max(y1, y2), (wp1.z + wp2.z) * 0.5);
      seg.rotation.y = Math.atan2(dx, dz);
      this.pathPreviewGroup.add(seg);

      // Stepping marker at destination or waypoint
      const isLast = i === path.length - 1;
      const marker = new THREE.Mesh(
        new THREE.RingGeometry(isLast ? 0.24 : 0.14, isLast ? 0.38 : 0.22, isLast ? 4 : 12),
        isLast ? dotMat : ringMat
      );
      marker.rotation.x = -Math.PI / 2;
      if (isLast) marker.rotation.z = Math.PI / 4;
      marker.position.set(wp2.x, y2 + 0.02, wp2.z);
      this.pathPreviewGroup.add(marker);
    }
  }

  public syncMapObjects(objects?: MapObjectState[]): void {
    this.clearAndDisposeGroup(this.mapObjectGroup);
    if (!objects || objects.length === 0) return;

    const woodTex = getStage0PaintedTileTextures('bridge').top;
    const chestWoodMat = new THREE.MeshStandardMaterial({ map: woodTex, color: 0x9b6434, roughness: 0.72 });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xd97706,
      emissiveIntensity: 0.65,
      metalness: 0.72,
      roughness: 0.28,
    });
    const barrelMat = new THREE.MeshStandardMaterial({ map: woodTex, color: 0xb9382c, roughness: 0.78 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e242c, metalness: 0.7, roughness: 0.45 });
    const fuseGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf97316,
      emissiveIntensity: 2.0,
    });

    for (const obj of objects) {
      const wp = this.gridToWorld(obj.x, obj.z);
      const topY = this.tileTopY.get(`${obj.x},${obj.z}`) ?? 0.5;
      if (obj.kind === 'chest') {
        const g = new THREE.Group();
        g.position.set(wp.x, topY, wp.z);
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.36, 0.48), chestWoodMat);
        body.position.y = 0.18;
        const trim = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.08, 0.52), goldMat);
        trim.position.y = 0.34;
        const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.68, 8, 1, false, 0, Math.PI), chestWoodMat);
        lid.rotation.z = Math.PI / 2;
        if (obj.triggered) {
          lid.position.set(0, 0.42, -0.24);
          lid.rotation.x = -1.1;
        } else {
          lid.position.set(0, 0.36, 0);
          const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.08), goldMat);
          clasp.position.set(0, 0.32, 0.25);
          const glowRing = new THREE.Mesh(
            new THREE.RingGeometry(0.42, 0.54, 20),
            new THREE.MeshBasicMaterial({
              color: 0xfde047,
              side: THREE.DoubleSide,
              transparent: true,
              opacity: 0.55,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          );
          glowRing.rotation.x = -Math.PI / 2;
          glowRing.position.y = 0.03;
          g.add(clasp, glowRing);
        }
        g.add(body, trim, lid);
        g.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) {
            c.castShadow = true;
            c.receiveShadow = true;
          }
        });
        this.mapObjectGroup.add(g);
      } else if (obj.kind === 'barrel' && !obj.triggered) {
        const g = new THREE.Group();
        g.position.set(wp.x, topY, wp.z);
        const keg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.66, 10), barrelMat);
        keg.position.y = 0.33;
        const band1 = new THREE.Mesh(new THREE.CylinderGeometry(0.295, 0.295, 0.06, 10), ironMat);
        band1.position.y = 0.50;
        const band2 = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.285, 0.06, 10), ironMat);
        band2.position.y = 0.18;
        const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.10, 0), fuseGlowMat);
        spark.position.y = 0.74;
        g.add(keg, band1, band2, spark);
        g.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) {
            c.castShadow = true;
            c.receiveShadow = true;
          }
        });
        this.mapObjectGroup.add(g);
      }
    }
  }

  public syncUnits(units: UnitState[], activeUnitId: string | null): void {
    const aliveIds = new Set<string>();

    for (const unit of units) {
      if (!unit.alive) continue;
      aliveIds.add(unit.id);
      this.unitCoords.set(unit.id, { x: unit.x, z: unit.z });
      this.unitStates.set(unit.id, unit);

      let rig = this.unitRigs.get(unit.id);
      if (rig && (rig.currentJobId !== unit.job || rig.isFlying !== unit.canFly)) {
        this.unitGroup.remove(rig.root);
        this.unitRigs.delete(unit.id);
        rig = undefined;
      }

      if (!rig) {
        rig = buildUnitMesh(unit);
        const wp = this.gridToWorld(unit.x, unit.z);
        const topY = this.tileTopY.get(`${unit.x},${unit.z}`) ?? 0.5;
        rig.root.position.set(wp.x, topY, wp.z);
        this.unitGroup.add(rig.root);
        this.unitRigs.set(unit.id, rig);
      }

      updateUnitWeaponMesh(rig, unit);
      updateUnitHpBar(rig, unit);
      applyUnitStatusTint(rig, unit, this.sceneSpriteAmbient);

      if (!(this.hoveredFacingArrow !== null && unit.id === this.facingArrowUnitId)) {
        rig.facingGroup.rotation.y = facingToYaw(unit.facing);
      }
      rig.activeRing.visible = unit.id === activeUnitId;
      rig.shadowDisc.visible = true;
      rig.shadowDisc.scale.setScalar(unit.canFly ? 1.12 : 0.92);
      (rig.shadowDisc.material as THREE.MeshBasicMaterial).opacity = unit.canFly ? 0.36 : 0.48;
    }

    // Remove dead/absent units
    for (const [id, rig] of this.unitRigs.entries()) {
      if (!aliveIds.has(id)) {
        this.unitGroup.remove(rig.root);
        this.unitRigs.delete(id);
        this.unitCoords.delete(id);
        this.unitStates.delete(id);
      }
    }
  }

  public playAttackLunge(unitId: string, targetX: number, targetZ: number): void {
    const coord = this.unitCoords.get(unitId);
    const rig = this.unitRigs.get(unitId);
    const unit = this.unitStates.get(unitId);
    if (rig && unit) {
      setUnitSpritePose(rig, unit, 'attack', 0.28);
    }
    if (!coord) return;
    const dx = Math.sign(targetX - coord.x) * 0.45;
    const dz = Math.sign(targetZ - coord.z) * 0.45;
    this.lunges.push({ unitId, dx, dz, age: 0, duration: 0.24 });

    // v2.7: Translucent fading HD-2D attack afterimage ghost clones
    if (rig) {
      const isPlayer = unit?.team === 'player';
      const ghostTint = isPlayer ? 0x93c5fd : 0xfca5a5;
      for (let i = 1; i <= 2; i++) {
        const ghostMat = new THREE.SpriteMaterial({
          map: rig.spriteMaterial.map,
          color: ghostTint,
          transparent: true,
          opacity: i === 1 ? 0.46 : 0.26,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        const ghost = new THREE.Sprite(ghostMat);
        const worldPos = new THREE.Vector3();
        rig.sprite.getWorldPosition(worldPos);
        ghost.position.set(
          worldPos.x - dx * 0.28 * i,
          worldPos.y,
          worldPos.z - dz * 0.28 * i
        );
        ghost.scale.copy(rig.sprite.scale);
        this.fxGroup.add(ghost);
        const initOpacity = ghostMat.opacity;
        this.vfxList.push({
          obj: ghost,
          age: 0,
          duration: 0.24 + i * 0.07,
          onUpdate: (p) => {
            ghostMat.opacity = Math.max(0, initOpacity * (1 - p));
            ghost.position.y += 0.002;
          },
        });
      }
    }
  }

  /** v2.7: Golden Chain-Assist energy arc connecting an adjacent ally to the target + synced lunge. */
  public playChainAssistLink(allyId: string, targetX: number, targetZ: number): void {
    const coord = this.unitCoords.get(allyId);
    if (!coord) return;
    this.playAttackLunge(allyId, targetX, targetZ);

    const fromWp = this.gridToWorld(coord.x, coord.z);
    const fromY = (this.tileTopY.get(`${coord.x},${coord.z}`) ?? 0.5) + 0.95;
    const toWp = this.gridToWorld(targetX, targetZ);
    const toY = (this.tileTopY.get(`${targetX},${targetZ}`) ?? 0.5) + 0.95;

    const mid = new THREE.Vector3(
      (fromWp.x + toWp.x) * 0.5,
      Math.max(fromY, toY) + 0.85,
      (fromWp.z + toWp.z) * 0.5
    );
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(fromWp.x, fromY, fromWp.z),
      mid,
      new THREE.Vector3(toWp.x, toY, toWp.z)
    );
    const tubeGeo = new THREE.TubeGeometry(curve, 18, 0.065, 8, false);
    const tubeMat = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const beam = new THREE.Mesh(tubeGeo, tubeMat);
    this.fxGroup.add(beam);
    this.spawnSparkSpray(toWp.x, toY, toWp.z, 0xfde047, 18, 1.05, 0.45);

    this.vfxList.push({
      obj: beam,
      age: 0,
      duration: 0.42,
      onUpdate: (p) => {
        tubeMat.opacity = Math.max(0, 0.95 * (1 - p));
      },
    });
  }

  private getMagicCircleTexture(): THREE.CanvasTexture {
    if (this.magicCircleTex) return this.magicCircleTex;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const cx = 128;
    const cy = 128;
    ctx.clearRect(0, 0, 256, 256);

    // Soft radial aura
    const rg = ctx.createRadialGradient(cx, cy, 12, cx, cy, 122);
    rg.addColorStop(0, 'rgba(255,255,255,0.45)');
    rg.addColorStop(0.55, 'rgba(255,255,255,0.16)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(cx, cy, 122, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 114, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 98, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 52, 0, Math.PI * 2);
    ctx.stroke();

    // 6-pointed arcane star (two overlapping triangles)
    for (let t = 0; t < 2; t++) {
      ctx.beginPath();
      for (let i = 0; i <= 3; i++) {
        const a = (i * Math.PI * 2) / 3 + t * Math.PI / 3;
        const px = cx + Math.cos(a) * 96;
        const py = cy + Math.sin(a) * 96;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Runic tick marks around the perimeter
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 100, cy + Math.sin(a) * 100);
      ctx.lineTo(cx + Math.cos(a) * 112, cy + Math.sin(a) * 112);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.magicCircleTex = tex;
    return tex;
  }

  private spawnSparkSpray(
    wx: number,
    wy: number,
    wz: number,
    colorHex: number,
    count = 24,
    speedScale = 1.0,
    duration = 0.55
  ): void {
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = wx;
      positions[i * 3 + 1] = wy;
      positions[i * 3 + 2] = wz;
      const angle = Math.random() * Math.PI * 2;
      const spd = (1.6 + Math.random() * 2.8) * speedScale;
      velocities[i * 3] = Math.cos(angle) * spd;
      velocities[i * 3 + 1] = (1.4 + Math.random() * 3.0) * speedScale;
      velocities[i * 3 + 2] = Math.sin(angle) * spd;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      map: getSoftGlowParticleTexture(),
      color: colorHex,
      size: 0.34 * Math.min(1.4, speedScale),
      transparent: true,
      opacity: 1,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geo, mat);
    this.fxGroup.add(points);
    this.bursts.push({ points, velocities, age: 0, duration });
  }

  public playCastAnimation(unitId: string, colorHex: number): void {
    const rig = this.unitRigs.get(unitId);
    const unit = this.unitStates.get(unitId);
    const coord = this.unitCoords.get(unitId);
    if (rig && unit) {
      setUnitSpritePose(rig, unit, 'cast', 0.44);
    }
    if (!coord) return;

    const wp = this.gridToWorld(coord.x, coord.z);
    const topY = this.tileTopY.get(`${coord.x},${coord.z}`) ?? 0.5;

    const group = new THREE.Group();
    group.position.set(wp.x, topY + 0.06, wp.z);

    const sigil = new THREE.Mesh(
      new THREE.PlaneGeometry(2.15, 2.15),
      new THREE.MeshBasicMaterial({
        map: this.getMagicCircleTexture(),
        color: colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    sigil.rotation.x = -Math.PI / 2;

    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.78, 2.4, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    pillar.position.y = 1.2;

    const light = new THREE.PointLight(colorHex, 2.8, 7.0, 1.5);
    light.position.y = 1.1;

    group.add(sigil, pillar, light);
    this.fxGroup.add(group);
    this.spawnSparkSpray(wp.x, topY + 0.25, wp.z, colorHex, 16, 0.75, 0.48);

    this.vfxList.push({
      obj: group,
      age: 0,
      duration: 0.48,
      onUpdate: (p) => {
        sigil.rotation.z = p * Math.PI * 2.2;
        pillar.rotation.y = -p * Math.PI * 2.5;
        const s = 0.65 + Math.sin(p * Math.PI) * 0.55;
        sigil.scale.set(s, s, 1);
        pillar.scale.set(1 - p * 0.25, 0.6 + p * 0.8, 1 - p * 0.25);
        (sigil.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - p * 0.85);
        (pillar.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.42 * (1 - p));
        light.intensity = 2.8 * (1 - p);
      },
    });
  }

  public playAttackVfx(
    kind: VfxKind,
    fromX: number,
    fromZ: number,
    toX: number,
    toZ: number,
    colorHex: number,
    isUltimate = false
  ): void {
    const fromWp = this.gridToWorld(fromX, fromZ);
    const fromY = (this.tileTopY.get(`${fromX},${fromZ}`) ?? 0.5) + 0.85;
    const toWp = this.gridToWorld(toX, toZ);
    const toGroundY = this.tileTopY.get(`${toX},${toZ}`) ?? 0.5;
    const toY = toGroundY + 0.85;
    const scaleBoost = isUltimate ? 1.55 : 1.0;

    if (kind === 'arrow') {
      const group = new THREE.Group();
      const arrow = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.85, 6),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      const glowTrail = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.14, 1.35, 6),
        new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0.82,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      glowTrail.position.y = -0.75;
      group.add(arrow, glowTrail);
      group.position.set(fromWp.x, fromY, fromWp.z);
      const dir = new THREE.Vector3(toWp.x - fromWp.x, toY - fromY, toWp.z - fromWp.z);
      if (dir.lengthSq() > 0.001) {
        group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      }
      this.fxGroup.add(group);
      this.vfxList.push({
        obj: group,
        age: 0,
        duration: 0.22,
        onUpdate: (p) => {
          group.position.lerpVectors(
            new THREE.Vector3(fromWp.x, fromY, fromWp.z),
            new THREE.Vector3(toWp.x, toY, toWp.z),
            p
          );
          group.position.y += Math.sin(p * Math.PI) * 0.85;
          if (p > 0.92) {
            this.spawnSparkSpray(toWp.x, toY, toWp.z, colorHex, isUltimate ? 28 : 14, scaleBoost, 0.42);
          }
        },
      });
      return;
    }

    if (kind === 'slash' || kind === 'heavy_slash') {
      const heavy = kind === 'heavy_slash' || isUltimate;
      const group = new THREE.Group();
      group.position.set(toWp.x, toY + 0.1, toWp.z);

      const arc1 = new THREE.Mesh(
        new THREE.RingGeometry(0.45 * scaleBoost, (heavy ? 1.15 : 0.88) * scaleBoost, 22, 1, 0, Math.PI * 1.3),
        new THREE.MeshBasicMaterial({
          color: colorHex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.98,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      arc1.rotation.x = -Math.PI / 3;

      const coreArc = new THREE.Mesh(
        new THREE.RingGeometry(0.62 * scaleBoost, (heavy ? 0.92 : 0.76) * scaleBoost, 22, 1, 0, Math.PI * 1.25),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.95,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      coreArc.rotation.x = -Math.PI / 3;
      group.add(arc1, coreArc);

      let arc2: THREE.Mesh | null = null;
      if (heavy) {
        arc2 = new THREE.Mesh(
          new THREE.RingGeometry(0.55 * scaleBoost, 1.22 * scaleBoost, 22, 1, 0, Math.PI * 1.25),
          new THREE.MeshBasicMaterial({
            color: 0xfef08a,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.92,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        arc2.rotation.x = Math.PI / 3;
        arc2.rotation.y = Math.PI / 4;
        group.add(arc2);
      }

      const flashLight = new THREE.PointLight(colorHex, heavy ? 4.2 : 2.5, 8.0, 1.4);
      group.add(flashLight);

      this.fxGroup.add(group);
      this.spawnSparkSpray(toWp.x, toY, toWp.z, colorHex, heavy ? 32 : 16, heavy ? 1.35 : 0.95, 0.48);

      this.vfxList.push({
        obj: group,
        age: 0,
        duration: heavy ? 0.34 : 0.25,
        onUpdate: (p) => {
          arc1.rotation.z = -1.6 + p * 3.8;
          coreArc.rotation.z = -1.5 + p * 3.8;
          if (arc2) arc2.rotation.z = 1.6 - p * 3.6;
          const s = 0.78 + p * 0.75;
          group.scale.set(s, s, s);
          (arc1.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - p * 1.05);
          (coreArc.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - p * 1.2);
          if (arc2) (arc2.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - p);
          flashLight.intensity = (heavy ? 4.2 : 2.5) * Math.max(0, 1 - p * 1.3);
        },
      });
      return;
    }

    if (kind === 'fire') {
      const group = new THREE.Group();
      group.position.set(toWp.x, toGroundY + 0.08, toWp.z);

      const sigil = new THREE.Mesh(
        new THREE.PlaneGeometry(2.6 * scaleBoost, 2.6 * scaleBoost),
        new THREE.MeshBasicMaterial({
          map: this.getMagicCircleTexture(),
          color: 0xf97316,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      sigil.rotation.x = -Math.PI / 2;

      const coreSphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.55 * scaleBoost, 14, 10),
        new THREE.MeshBasicMaterial({
          color: 0xfef08a,
          transparent: true,
          opacity: 0.95,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      coreSphere.position.y = 0.75;

      const firePillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45 * scaleBoost, 1.15 * scaleBoost, 3.8 * scaleBoost, 16, 1, true),
        new THREE.MeshBasicMaterial({
          color: 0xf97316,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      firePillar.position.y = 1.9 * scaleBoost;

      const shockRing = new THREE.Mesh(
        new THREE.RingGeometry(0.4, 0.85, 28),
        new THREE.MeshBasicMaterial({
          color: 0xfbbf24,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.95,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      shockRing.rotation.x = -Math.PI / 2;
      shockRing.position.y = 0.14;

      const fireLight = new THREE.PointLight(0xff7a1a, 5.0 * scaleBoost, 11, 1.4);
      fireLight.position.y = 1.5;

      group.add(sigil, coreSphere, firePillar, shockRing, fireLight);
      this.fxGroup.add(group);
      this.spawnSparkSpray(toWp.x, toY, toWp.z, 0xfb923c, isUltimate ? 44 : 28, 1.35 * scaleBoost, 0.7);
      this.shakeTimer = Math.max(this.shakeTimer, isUltimate ? 0.36 : 0.22);
      this.shakeIntensity = Math.max(this.shakeIntensity, isUltimate ? 0.28 : 0.16);

      this.vfxList.push({
        obj: group,
        age: 0,
        duration: isUltimate ? 0.56 : 0.42,
        onUpdate: (p) => {
          sigil.rotation.z = p * Math.PI * 2.5;
          firePillar.rotation.y = -p * Math.PI * 4;
          const exp = 0.6 + p * 2.4;
          coreSphere.scale.setScalar(exp);
          shockRing.scale.setScalar(0.7 + p * 3.4 * scaleBoost);
          firePillar.scale.set(1 + p * 0.65, 0.5 + p * 0.95, 1 + p * 0.65);
          (sigil.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.95 * (1 - p));
          (coreSphere.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - p * 1.15);
          (firePillar.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.9 * (1 - p));
          (shockRing.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - p);
          fireLight.intensity = 5.0 * scaleBoost * Math.max(0, 1 - p);
        },
      });
      return;
    }

    if (kind === 'heal' || kind === 'buff') {
      const col = kind === 'heal' ? 0x4ade80 : 0x38bdf8;
      const group = new THREE.Group();
      group.position.set(toWp.x, toGroundY + 0.08, toWp.z);

      const sigil = new THREE.Mesh(
        new THREE.PlaneGeometry(2.1, 2.1),
        new THREE.MeshBasicMaterial({
          map: this.getMagicCircleTexture(),
          color: col,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.92,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      sigil.rotation.x = -Math.PI / 2;

      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.65, 3.0, 18, 1, true),
        new THREE.MeshBasicMaterial({
          color: col,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      pillar.position.y = 1.5;

      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.55, 0.78, 24),
        new THREE.MeshBasicMaterial({
          color: 0xfef08a,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      halo.rotation.x = -Math.PI / 2;

      const healLight = new THREE.PointLight(col, 3.0, 8, 1.5);
      healLight.position.y = 1.4;

      group.add(sigil, pillar, halo, healLight);
      this.fxGroup.add(group);
      this.spawnSparkSpray(toWp.x, toGroundY + 0.3, toWp.z, col, 22, 0.9, 0.65);

      this.vfxList.push({
        obj: group,
        age: 0,
        duration: 0.48,
        onUpdate: (p) => {
          sigil.rotation.z = p * Math.PI * 2;
          pillar.rotation.y = p * Math.PI * 2.5;
          halo.position.y = p * 2.4;
          halo.scale.setScalar(0.8 + Math.sin(p * Math.PI) * 0.5);
          pillar.scale.set(1 - p * 0.3, 0.7 + p * 0.6, 1 - p * 0.3);
          (sigil.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.95 * (1 - p));
          (pillar.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.75 * (1 - p));
          (halo.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - p);
          healLight.intensity = 3.0 * (1 - p);
        },
      });
      return;
    }

    // magic or summon (sky-beam + arcane sigil + rising shock rings + starlight burst)
    const group = new THREE.Group();
    group.position.set(toWp.x, toGroundY + 0.08, toWp.z);
    const beamRadius = (kind === 'summon' ? 1.25 : 0.72) * scaleBoost;

    const sigil = new THREE.Mesh(
      new THREE.PlaneGeometry(beamRadius * 3.6, beamRadius * 3.6),
      new THREE.MeshBasicMaterial({
        map: this.getMagicCircleTexture(),
        color: colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.96,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    sigil.rotation.x = -Math.PI / 2;

    const outerBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(beamRadius * 0.55, beamRadius * 1.15, 7.5, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    outerBeam.position.y = 3.75;

    const innerBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(beamRadius * 0.22, beamRadius * 0.45, 7.5, 14, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    innerBeam.position.y = 3.75;

    const ring1 = new THREE.Mesh(
      new THREE.RingGeometry(beamRadius * 0.85, beamRadius * 1.35, 28),
      new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    ring1.rotation.x = -Math.PI / 2;

    const magicLight = new THREE.PointLight(colorHex, 5.2 * scaleBoost, 12, 1.35);
    magicLight.position.y = 2.0;

    group.add(sigil, outerBeam, innerBeam, ring1, magicLight);
    this.fxGroup.add(group);
    this.spawnSparkSpray(toWp.x, toY, toWp.z, colorHex, isUltimate || kind === 'summon' ? 46 : 26, 1.3 * scaleBoost, 0.72);
    this.shakeTimer = Math.max(this.shakeTimer, isUltimate || kind === 'summon' ? 0.42 : 0.20);
    this.shakeIntensity = Math.max(this.shakeIntensity, isUltimate || kind === 'summon' ? 0.32 : 0.15);

    this.vfxList.push({
      obj: group,
      age: 0,
      duration: kind === 'summon' || isUltimate ? 0.62 : 0.42,
      onUpdate: (p) => {
        sigil.rotation.z = p * Math.PI * 3.2;
        outerBeam.rotation.y = -p * Math.PI * 4.0;
        ring1.position.y = p * 3.8;
        ring1.scale.setScalar(0.8 + p * 2.2);
        const s = 0.72 + p * 0.65;
        outerBeam.scale.set(s, 1, s);
        innerBeam.scale.set(Math.max(0.1, 1 - p * 0.7), 1, Math.max(0.1, 1 - p * 0.7));
        (sigil.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - p * 0.9);
        (outerBeam.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.85 * (1 - p));
        (innerBeam.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.95 * (1 - p * 1.2));
        (ring1.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - p);
        magicLight.intensity = 5.2 * scaleBoost * Math.max(0, 1 - p);
      },
    });
  }

  public playHitImpact(unitId: string, heavy = false): void {
    const rig = this.unitRigs.get(unitId);
    const unit = this.unitStates.get(unitId);
    const coord = this.unitCoords.get(unitId);
    if (rig && unit) {
      setUnitSpritePose(rig, unit, 'hurt', heavy ? 0.36 : 0.28);
      triggerUnitHitFlash(rig, heavy ? 0.30 : 0.24);
    }
    // Visceral JRPG hit-stop freeze + directional camera shake
    this.hitStopTimer = Math.max(this.hitStopTimer, heavy ? 0.085 : 0.042);
    this.shakeTimer = Math.max(this.shakeTimer, heavy ? 0.30 : 0.16);
    this.shakeIntensity = Math.max(this.shakeIntensity, heavy ? 0.28 : 0.14);

    if (coord) {
      const wp = this.gridToWorld(coord.x, coord.z);
      const groundY = this.tileTopY.get(`${coord.x},${coord.z}`) ?? 0.5;
      const topY = groundY + 0.9;

      const group = new THREE.Group();
      group.position.set(wp.x, topY, wp.z);

      // Cross-star impact flash (classic JRPG white-gold hit-spark)
      const starMat = new THREE.MeshBasicMaterial({
        color: heavy ? 0xfef08a : 0xffffff,
        transparent: true,
        opacity: 1,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
      const blade1 = new THREE.Mesh(new THREE.PlaneGeometry(heavy ? 1.85 : 1.25, heavy ? 0.26 : 0.18), starMat);
      blade1.rotation.z = Math.PI / 4;
      const blade2 = new THREE.Mesh(new THREE.PlaneGeometry(heavy ? 1.85 : 1.25, heavy ? 0.26 : 0.18), starMat);
      blade2.rotation.z = -Math.PI / 4;

      // Ground impact shockwave ring
      const shock = new THREE.Mesh(
        new THREE.RingGeometry(0.28, heavy ? 0.62 : 0.45, 24),
        new THREE.MeshBasicMaterial({
          color: heavy ? 0xf59e0b : 0xfef08a,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.92,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      shock.rotation.x = -Math.PI / 2;
      shock.position.y = groundY - topY + 0.08;

      const hitLight = new THREE.PointLight(heavy ? 0xfbbf24 : 0xffffff, heavy ? 4.5 : 2.8, 7.5, 1.5);
      group.add(blade1, blade2, shock, hitLight);
      this.fxGroup.add(group);
      this.spawnSparkSpray(wp.x, topY, wp.z, heavy ? 0xfbbf24 : 0xfffbeb, heavy ? 28 : 14, heavy ? 1.3 : 0.9, 0.44);

      this.vfxList.push({
        obj: group,
        age: 0,
        duration: heavy ? 0.28 : 0.20,
        onUpdate: (p) => {
          blade1.lookAt(this.camera.position);
          blade2.lookAt(this.camera.position);
          blade1.rotation.z += Math.PI / 4;
          blade2.rotation.z -= Math.PI / 4;
          const s = 0.7 + p * 1.45;
          blade1.scale.set(s, Math.max(0.1, 1 - p * 0.7), 1);
          blade2.scale.set(s, Math.max(0.1, 1 - p * 0.7), 1);
          shock.scale.setScalar(0.6 + p * (heavy ? 2.6 : 1.8));
          starMat.opacity = Math.max(0, 1 - p * 1.15);
          (shock.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.95 * (1 - p));
          hitLight.intensity = (heavy ? 4.5 : 2.8) * Math.max(0, 1 - p * 1.4);
        },
      });
    }
  }

  public spawnFloatingText(gx: number, gz: number, text: string, color = '#ffffff'): void {
    const isHeavyText = text.includes('背刺') || text.includes('暴擊') || text.includes('奧義') || text.includes('精通');
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 80;
    const ctx = canvas.getContext('2d')!;
    ctx.font = `900 ${isHeavyText ? 36 : 32}px "Noto Serif TC", "Georgia", "Microsoft JhengHei", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 7;
    ctx.strokeStyle = 'rgba(12, 8, 14, 0.96)';
    ctx.strokeText(text, 160, 40);
    ctx.fillStyle = color;
    ctx.fillText(text, 160, 40);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    const wp = this.gridToWorld(gx, gz);
    const topY = this.tileTopY.get(`${gx},${gz}`) ?? 0.5;
    const sameTileCount = this.floatingTexts.filter((ft) => ft.gx === gx && ft.gz === gz).length;
    const delay = sameTileCount * 0.36;
    const startY = topY + 2.05 + sameTileCount * 0.34;
    sprite.position.set(wp.x, startY, wp.z);
    sprite.scale.set(isHeavyText ? 2.75 : 2.35, isHeavyText ? 0.68 : 0.58, 1);
    sprite.visible = delay === 0;

    this.fxGroup.add(sprite);
    this.floatingTexts.push({ sprite, gx, gz, startY, age: -delay, duration: 1.2 });
  }

  public spawnMasteryBurst(gx: number, gz: number): void {
    const count = 28;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const wp = this.gridToWorld(gx, gz);
    const topY = this.tileTopY.get(`${gx},${gz}`) ?? 0.5;

    for (let i = 0; i < count; i++) {
      positions[i * 3] = wp.x;
      positions[i * 3 + 1] = topY + 0.9;
      positions[i * 3 + 2] = wp.z;

      const angle = (i / count) * Math.PI * 2;
      const speed = 1.2 + Math.random() * 1.6;
      velocities[i * 3] = Math.cos(angle) * speed;
      velocities[i * 3 + 1] = 1.8 + Math.random() * 2.0;
      velocities[i * 3 + 2] = Math.sin(angle) * speed;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xfde047,
      size: 0.22,
      transparent: true,
      opacity: 1,
      depthWrite: false,
    });
    const points = new THREE.Points(geo, mat);
    this.fxGroup.add(points);
    this.bursts.push({ points, velocities, age: 0, duration: 0.95 });
  }

  private animate = (): void => {
    this.rafId = requestAnimationFrame(this.animate);
    const now = performance.now();
    const rawDt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    const t = now * 0.001;

    // Hit-stop impact freeze: briefly slows animation dt while keeping camera shake punchy!
    let dt = rawDt;
    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - rawDt);
      dt = rawDt * 0.12;
    }

    // Camera 300ms easeOutCubic rotation + micro-shake
    if (this.yawAnimProgress < 1) {
      this.yawAnimProgress = Math.min(1, this.yawAnimProgress + rawDt / 0.3);
      const eased = easeOutCubic(this.yawAnimProgress);
      this.currentYaw = this.animStartYaw + (this.animTargetYaw - this.animStartYaw) * eased;
      this.updateCameraTransform();
    } else if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - rawDt);
      this.updateCameraTransform();
      if (this.shakeTimer > 0) {
        const decay = Math.min(1, this.shakeTimer * 4);
        this.camera.position.x += (Math.random() - 0.5) * this.shakeIntensity * (0.6 + decay * 0.6);
        this.camera.position.y += (Math.random() - 0.5) * this.shakeIntensity * (0.6 + decay * 0.6);
      }
    }

    // Smooth unit movement + flying hover + 2-frame pixel idle + hit flash
    for (const [id, rig] of this.unitRigs.entries()) {
      let isMoving = false;
      const coord = this.unitCoords.get(id);
      if (coord && this.draggingUnit?.unitId !== id) {
        const wp = this.gridToWorld(coord.x, coord.z);
        const topY = this.tileTopY.get(`${coord.x},${coord.z}`) ?? 0.5;
        const dist = Math.hypot(wp.x - rig.root.position.x, wp.z - rig.root.position.z);
        isMoving = dist > 0.08;
        rig.root.position.x = THREE.MathUtils.lerp(rig.root.position.x, wp.x, Math.min(1, dt * 12));
        rig.root.position.y = THREE.MathUtils.lerp(rig.root.position.y, topY, Math.min(1, dt * 12));
        rig.root.position.z = THREE.MathUtils.lerp(rig.root.position.z, wp.z, Math.min(1, dt * 12));
      }

      if (rig.isFlying) {
        // Graceful low levitation when idle (~0.20), soaring smoothly higher (~0.48) while gliding
        const targetHover = isMoving ? 0.48 : 0.20 + Math.sin(t * 2.6 + rig.idlePhase) * 0.055;
        rig.bodyGroup.position.y = THREE.MathUtils.lerp(
          rig.bodyGroup.position.y,
          targetHover,
          Math.min(1, dt * 8)
        );
        const liftRatio = THREE.MathUtils.clamp(rig.bodyGroup.position.y / 0.5, 0, 1);
        rig.shadowDisc.scale.setScalar(1.06 - liftRatio * 0.28);
        (rig.shadowDisc.material as THREE.MeshBasicMaterial).opacity = 0.44 - liftRatio * 0.18;
        if (rig.flyAura) {
          rig.flyAura.rotation.z = t * 1.15;
          const auraPulse = 0.94 + Math.sin(t * 3.4 + rig.idlePhase) * 0.08;
          rig.flyAura.scale.setScalar(auraPulse);
          (rig.flyAura.material as THREE.MeshBasicMaterial).opacity = isMoving ? 0.82 : 0.55;
        }
      } else {
        rig.bodyGroup.position.y = isMoving ? Math.abs(Math.sin(t * 14)) * 0.08 : 0;
      }

      if (rig.flashTimer > 0) {
        rig.flashTimer = Math.max(0, rig.flashTimer - dt);
        rig.sprite.position.x = (Math.random() - 0.5) * 0.12;
        if (rig.flashTimer <= 0) {
          const stUnit = this.unitStates.get(id);
          if (stUnit) {
            applyUnitStatusTint(rig, stUnit, this.sceneSpriteAmbient);
          } else {
            rig.spriteMaterial.color.setHex(rig.baseTint);
            rig.spriteMaterial.opacity = 1;
          }
          rig.sprite.position.x = 0;
        }
      }

      const unit = this.unitStates.get(id);
      if (unit) {
        // FFT-style camera-relative facing: all HD-2D artwork is painted facing screen-left,
        // so mirror when the unit faces screen-right; swap to back-view art when facing away.
        const fx = unit.facing === 1 ? 1 : unit.facing === 3 ? -1 : 0;
        const fz = unit.facing === 2 ? 1 : unit.facing === 0 ? -1 : 0;
        const rightDot = fx * Math.cos(this.currentYaw) - fz * Math.sin(this.currentYaw);
        const towardCamDot = fx * Math.sin(this.currentYaw) + fz * Math.cos(this.currentYaw);
        setUnitViewSide(rig, towardCamDot < 0);
        setUnitFlipX(rig, rightDot > 0);

        if (rig.poseTimer > 0) {
          rig.poseTimer = Math.max(0, rig.poseTimer - dt);
          if (rig.pose.startsWith('attack')) {
            const frame = Math.min(3, Math.floor(((0.28 - rig.poseTimer) / 0.28) * 4));
            setUnitAnimPose(rig, unit, 'attack', frame, rig.poseTimer);
          } else if (rig.pose.startsWith('cast')) {
            const frame = Math.min(3, Math.floor(((0.36 - rig.poseTimer) / 0.36) * 4));
            setUnitAnimPose(rig, unit, 'cast', frame, rig.poseTimer);
          }
        } else if (isMoving) {
          const frame = Math.floor((t + rig.idlePhase) * 9) % 4;
          setUnitAnimPose(rig, unit, 'walk', frame, 0);
        } else {
          const frame = Math.floor((t + rig.idlePhase) * 3.5) % 4;
          setUnitAnimPose(rig, unit, 'idle', frame, 0);
        }
        updateUnit3DAnim(rig, unit, t);
      }
    }

    // VFX list
    for (let i = this.vfxList.length - 1; i >= 0; i--) {
      const v = this.vfxList[i];
      v.age += dt;
      const p = Math.min(1, v.age / v.duration);
      v.onUpdate(p, dt);
      if (p >= 1) {
        this.fxGroup.remove(v.obj);
        this.vfxList.splice(i, 1);
      }
    }

    // Lunge animations
    for (let i = this.lunges.length - 1; i >= 0; i--) {
      const l = this.lunges[i];
      l.age += dt;
      const p = Math.min(1, l.age / l.duration);
      const rig = this.unitRigs.get(l.unitId);
      if (rig) {
        const offset = Math.sin(p * Math.PI);
        rig.root.position.x += l.dx * offset * 0.35;
        rig.root.position.z += l.dz * offset * 0.35;
      }
      if (p >= 1) this.lunges.splice(i, 1);
    }

    // Floating texts (staggered by negative age delay)
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.age += dt;
      if (ft.age < 0) {
        ft.sprite.visible = false;
        continue;
      }
      ft.sprite.visible = true;
      const p = ft.age / ft.duration;
      // Elastic pop-in scale punch on first 18% of lifetime
      const pop = p < 0.18 ? 0.65 + Math.sin((p / 0.18) * Math.PI * 0.75) * 0.65 : 1.0;
      const baseScaleW = ft.sprite.userData.baseW ?? (ft.sprite.userData.baseW = ft.sprite.scale.x);
      const baseScaleH = ft.sprite.userData.baseH ?? (ft.sprite.userData.baseH = ft.sprite.scale.y);
      ft.sprite.scale.set(baseScaleW * pop, baseScaleH * pop, 1);
      ft.sprite.position.y = ft.startY + easeOutCubic(p) * 0.95;
      (ft.sprite.material as THREE.SpriteMaterial).opacity = Math.max(0, 1 - Math.pow(p, 2.2));
      if (p >= 1) {
        this.fxGroup.remove(ft.sprite);
        this.floatingTexts.splice(i, 1);
      }
    }

    // Mastery particle bursts
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.age += dt;
      const p = b.age / b.duration;
      const posAttr = b.points.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let k = 0; k < arr.length / 3; k++) {
        arr[k * 3] += b.velocities[k * 3] * dt;
        arr[k * 3 + 1] += b.velocities[k * 3 + 1] * dt;
        arr[k * 3 + 2] += b.velocities[k * 3 + 2] * dt;
        b.velocities[k * 3 + 1] -= 3.5 * dt;
      }
      posAttr.needsUpdate = true;
      (b.points.material as THREE.PointsMaterial).opacity = Math.max(0, 1 - p);
      if (p >= 1) {
        this.fxGroup.remove(b.points);
        this.bursts.splice(i, 1);
      }
    }

    // Ambient scenery sway, wildlife & weather
    for (const sp of this.swayProps) {
      sp.sprite.position.x = sp.baseX + Math.sin(t * 1.8 + sp.phase) * 0.035;
    }

    for (const bird of this.birds) {
      bird.angle += bird.speed * dt;
      bird.sprite.position.set(
        bird.centerX + Math.cos(bird.angle) * bird.radius,
        bird.baseY + Math.sin(t * 2.2 + bird.phase) * 0.25,
        bird.centerZ + Math.sin(bird.angle) * bird.radius
      );
      const frame = Math.floor((t + bird.phase) * 5) % 2;
      if (bird.sprite.material.map !== bird.textures[frame]) {
        bird.sprite.material.map = bird.textures[frame];
        bird.sprite.material.needsUpdate = true;
      }
    }

    for (const bf of this.butterflies) {
      bf.sprite.position.set(
        bf.baseX + Math.sin(t * 1.4 + bf.phase) * 0.65,
        bf.baseY + Math.sin(t * 2.8 + bf.phase) * 0.35,
        bf.baseZ + Math.cos(t * 1.1 + bf.phase) * 0.65
      );
      const frame = Math.floor((t + bf.phase) * 7) % 2;
      if (bf.sprite.material.map !== bf.textures[frame]) {
        bf.sprite.material.map = bf.textures[frame];
        bf.sprite.material.needsUpdate = true;
      }
    }

    for (const cr of this.critters) {
      const cycle = (t + cr.phase) % 2.6;
      const isHopping = cycle < 0.45;
      const hopArc = isHopping ? Math.sin((cycle / 0.45) * Math.PI) * 0.38 : 0;
      cr.sprite.position.y = cr.baseY + hopArc;
      const frame = isHopping ? 1 : 0;
      if (cr.sprite.material.map !== cr.textures[frame]) {
        cr.sprite.material.map = cr.textures[frame];
        cr.sprite.material.needsUpdate = true;
      }
    }

    if (this.fireflyPoints && this.fireflyBaseY) {
      const posAttr = this.fireflyPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < this.fireflyBaseY.length; i++) {
        arr[i * 3 + 1] = this.fireflyBaseY[i] + Math.sin(t * 2.0 + i * 1.3) * 0.28;
      }
      posAttr.needsUpdate = true;
    }

    if (this.rainPoints) {
      const posAttr = this.rainPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const windX = this.currentWeather === 'thunderstorm' ? 4.8 : 2.2;
      const fallY = this.currentWeather === 'thunderstorm' ? 15.5 : 11.5;
      for (let i = 0; i < arr.length / 3; i++) {
        arr[i * 3] -= windX * dt;
        arr[i * 3 + 1] -= fallY * dt;
        if (arr[i * 3 + 1] < 0) {
          arr[i * 3] = (Math.random() - 0.5) * 24;
          arr[i * 3 + 1] = 14;
        }
      }
      posAttr.needsUpdate = true;
    }

    // Dynamic volumetric sunbeams + dappled cloud-light modulation
    if (this.sunbeams.length > 0) {
      const cloudWave = 0.92 + Math.sin(t * 0.65) * 0.12 + Math.sin(t * 1.15) * 0.05;
      this.dirLight.intensity = this.baseDirIntensity * cloudWave;
      for (const sb of this.sunbeams) {
        const pulse = 0.72 + Math.sin(t * 1.1 + sb.phase) * 0.28;
        (sb.mesh.material as THREE.MeshBasicMaterial).opacity = sb.baseOpacity * pulse;
        sb.mesh.position.x += Math.sin(t * 0.4 + sb.phase) * dt * 0.18;
      }
    }

    // Sweeping wind-gust ribbons across the battlefield
    for (const wr of this.windRibbons) {
      wr.mesh.position.x += wr.speed * dt;
      wr.mesh.position.y = wr.baseY + Math.sin(t * 2.2 + wr.phase) * 0.28;
      wr.mesh.position.z = wr.baseZ + Math.cos(t * 1.4 + wr.phase) * 0.35;
      if (wr.mesh.position.x > 14) {
        wr.mesh.position.x = -14;
      }
    }

    // Drifting sunlit leaves
    if (this.leafPoints) {
      const posAttr = this.leafPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < arr.length / 3; i++) {
        arr[i * 3] += (1.8 + (i % 3) * 0.4) * dt;
        arr[i * 3 + 1] -= (0.35 + (i % 2) * 0.2) * dt;
        arr[i * 3 + 2] += Math.sin(t * 2.0 + i) * 0.7 * dt;
        if (arr[i * 3] > 11 || arr[i * 3 + 1] < 0.2) {
          arr[i * 3] = -11;
          arr[i * 3 + 1] = 2.5 + Math.random() * 5.5;
        }
      }
      posAttr.needsUpdate = true;
    }

    // Swirling snowflakes
    if (this.snowPoints) {
      const posAttr = this.snowPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < arr.length / 3; i++) {
        arr[i * 3] += Math.sin(t * 1.4 + i * 0.7) * 0.85 * dt;
        arr[i * 3 + 1] -= (1.55 + (i % 3) * 0.35) * dt;
        arr[i * 3 + 2] += Math.cos(t * 1.1 + i * 0.5) * 0.55 * dt;
        if (arr[i * 3 + 1] < 0) {
          arr[i * 3] = (Math.random() - 0.5) * 24;
          arr[i * 3 + 1] = 14;
        }
      }
      posAttr.needsUpdate = true;
    }

    // Background thunderstorm lightning flashes + forked sky bolt
    if (this.currentWeather === 'thunderstorm') {
      this.lightningTimer -= rawDt;
      if (this.lightningTimer <= 0) {
        this.lightningFlash = 1.0;
        this.lightningTimer = 4.2 + Math.random() * 4.5;
        if (this.lightningBolt) {
          this.lightningBolt.position.x = (Math.random() - 0.5) * 10;
        }
        this.onThunderFlash?.();
      }
      if (this.lightningFlash > 0) {
        this.lightningFlash = Math.max(0, this.lightningFlash - rawDt * 3.4);
        const flicker = this.lightningFlash > 0.65 || (this.lightningFlash > 0.25 && this.lightningFlash < 0.42) ? 1 : 0.2;
        this.dirLight.intensity = this.baseDirIntensity + this.lightningFlash * flicker * 3.8;
        if (this.lightningBolt) {
          (this.lightningBolt.material as THREE.LineBasicMaterial).opacity = this.lightningFlash * flicker;
        }
      } else {
        this.dirLight.intensity = this.baseDirIntensity;
        if (this.lightningBolt) {
          (this.lightningBolt.material as THREE.LineBasicMaterial).opacity = 0;
        }
      }
    }

    if (this.chasmMistTex) {
      this.chasmMistTex.offset.x = (t * 0.028) % 1;
      this.chasmMistTex.offset.y = Math.sin(t * 0.25) * 0.04;
    }

    // v2.7: Animated flowing water shimmer
    const waterTex = getStage0PaintedTileTextures('water').top;
    waterTex.offset.x = (t * 0.055) % 1;
    waterTex.offset.y = (t * 0.025 + Math.sin(t * 0.9) * 0.015) % 1;

    this.hd2dPost.tick(t);
    this.composer.render();
  };

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    if (this.bgTexture) {
      this.bgTexture.dispose();
      this.bgTexture = null;
    }
    this.composer.dispose();
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.handlePointerDown);
    dom.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    dom.removeEventListener('click', this.handleClick);
    dom.removeEventListener('wheel', this.handleWheel);
    dom.removeEventListener('touchstart', this.handleTouchStart);
    dom.removeEventListener('touchmove', this.handleTouchMove);
    dom.removeEventListener('touchend', this.handleTouchEnd);
    dom.removeEventListener('touchcancel', this.handleTouchEnd);
    window.removeEventListener('resize', this.handleResize);
    this.renderer.dispose();
  }
}
