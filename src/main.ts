import './ui/styles.css';
import { bgm } from './audio/bgm';
import { sfx } from './audio/sfx';
import { decideAIAction } from './core/ai';
import {
  buyFromTavern,
  cancelPerforming,
  checkMapObjectOnMove,
  createInitialBattleState,
  deleteSaveSlot,
  endUnitTurn,
  equipArmor,
  equipWeapon,
  executeBasicAttack,
  executeItem,
  executeMove,
  executeSkill,
  getAvailableSkills,
  getEffectiveBowRangeBonus,
  getEffectiveMoveForUnit,
  getEnemyDangerTiles,
  getLatestSaveSlotId,
  getTurnOrderPreview,
  getWeatherTacticalInfo,
  hasStatus,
  isWorldNodeUnlocked,
  listSaveSlots,
  loadFromSlot,
  loadStageIntoState,
  loadTrialFloorIntoState,
  moveUnitInPrep,
  previewAction,
  recruitHeroFromTavern,
  saveGame,
  saveToSlot,
  setUnitPassive,
  setUnitReaction,
  setUnitSubJob,
  startBattle,
  startNewGame,
  switchUnitJob,
  toggleUnitDeployment,
  undoLastMove,
  unequipArmor,
  unequipWeapon,
} from './core/combat';
import { findPath, getReachableTiles, getTargetableTiles, getTile, getUnitAt } from './core/grid';
import { ITEMS, SKILLS, STAGES, WEAPONS, WORLD_MAP_NODES } from './data/gameData';
import { TacticalScene, VfxKind, WeatherKind } from './render/scene';
import { AvailableSkillEntry, HudMode, TacticalHud } from './ui/hud';
import { isUltimateSkill, playUltimateCutIn } from './ui/ultimateCutIn';
import type { BattleState, DialogueLine, Facing, GameEvent, JobId, ShopEntry, SkillDef, TileData, UnitState } from './types/game';

const appEl = document.getElementById('app')!;
appEl.innerHTML = `<div id="canvas-container"></div><div id="hud-root"></div>`;

const canvasContainer = document.getElementById('canvas-container')!;
const hudRoot = document.getElementById('hud-root')!;

let state: BattleState = createInitialBattleState(0);
state.phase = 'title';

let dialogueIndex = 0;
let prepSelectedUnitId: string | null =
  state.units.find((u) => u.team === 'player')?.id ?? null;
let battleMode: HudMode = 'idle';
let selectedSkillId: string | null = null;
let selectedItemId: string | null = null;
let hoveredTile: TileData | null = null;
let hoveredUnit: UnitState | null = null;
let animBusy = false;
let battleSpeed: 1 | 2 = 1;
let showDangerZone = false;
let midBattleDialogueLines: DialogueLine[] | null = null;
let midBattleDialogueIndex = 0;

const scene = new TacticalScene(canvasContainer);
scene.onThunderFlash = () => sfx.playThunder();
scene.loadMap(state.map);
scene.syncUnits(state.units, state.activeUnitId);

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, Math.round(ms / battleSpeed)));
}

function getActiveUnit(): UnitState | null {
  if (!state.activeUnitId) return null;
  return state.units.find((u) => u.id === state.activeUnitId && u.alive) ?? null;
}

function getSkillVfx(skill: SkillDef): { kind: VfxKind; color: number } {
  if (skill.id === 'skl_astral_ramuh') return { kind: 'summon', color: 0xfacc15 };
  if (skill.id === 'skl_fireball') return { kind: 'fire', color: 0xf97316 };
  if (skill.id === 'skl_star_bolt' || skill.id === 'skl_pin_shot') return { kind: 'arrow', color: 0x4ade80 };
  if (skill.damageType === 'heal' || skill.damageType === 'repair') return { kind: 'heal', color: 0x4ade80 };
  if (skill.damageType === 'buff') return { kind: 'buff', color: 0x38bdf8 };
  if (skill.damageType === 'magical' || skill.damageType === 'debuff') return { kind: 'magic', color: 0xa855f7 };
  return { kind: skill.power >= 1.5 ? 'heavy_slash' : 'slash', color: 0xfef08a };
}

function playEvents(events: GameEvent[]): void {
  for (const ev of events) {
    if (ev.x !== undefined && ev.z !== undefined) {
      scene.spawnFloatingText(ev.x, ev.z, ev.text, ev.color);
      if (ev.assistUnitId) {
        scene.playChainAssistLink(ev.assistUnitId, ev.x, ev.z);
        sfx.playMastery();
      }
      if (ev.type === 'skill_mastered') {
        scene.spawnMasteryBurst(ev.x, ev.z);
        sfx.playMastery();
      } else if (ev.type === 'damage') {
        const heavy = ev.text.includes('背刺');
        if (ev.unitId) scene.playHitImpact(ev.unitId, heavy);
        sfx.playHit(heavy);
      } else if (ev.type === 'heal') {
        sfx.playHeal();
      }
    }
    if (ev.type === 'phase_change') {
      if (ev.text === 'MID_BATTLE_DIALOGUE' && state.map.midBattleDialogue) {
        midBattleDialogueLines = state.map.midBattleDialogue.lines;
        midBattleDialogueIndex = 0;
      } else if (state.phase === 'victory') {
        sfx.playVictory();
        saveGame(state);
      } else if (state.phase === 'defeat') {
        sfx.playDefeat();
      }
    }
  }
}

async function runBasicAttackSequence(attacker: UnitState, targetX: number, targetZ: number): Promise<void> {
  const wpn = attacker.weaponId ? WEAPONS[attacker.weaponId] : undefined;
  const wpnType = wpn?.weaponType ?? 'fist';
  const vfxKind: VfxKind =
    wpnType === 'bow'
      ? 'arrow'
      : wpnType === 'staff' || wpnType === 'orb' || wpnType === 'harp'
      ? 'magic'
      : 'slash';

  scene.playAttackLunge(attacker.id, targetX, targetZ);
  sfx.playAttack(wpnType);
  scene.playAttackVfx(vfxKind, attacker.x, attacker.z, targetX, targetZ, wpn?.colorHex ?? 0xfef08a);
  await sleep(230);

  const evs = executeBasicAttack(state, attacker.id, targetX, targetZ);
  playEvents(evs);
}

async function runSkillSequence(
  caster: UnitState,
  skillId: string,
  targetX: number,
  targetZ: number
): Promise<void> {
  const skill = SKILLS[skillId];
  if (!skill) return;
  const { kind, color } = getSkillVfx(skill);
  const isUlt = isUltimateSkill(skill);

  scene.playCastAnimation(caster.id, color);
  if (isUlt) {
    sfx.playUltimateCutIn();
    await playUltimateCutIn(caster, skill, color, battleSpeed);
  } else {
    sfx.playCast();
    await sleep(260);
  }

  scene.playAttackLunge(caster.id, targetX, targetZ);
  scene.playAttackVfx(kind, caster.x, caster.z, targetX, targetZ, color, isUlt);
  if (skill.damageType === 'heal' || skill.damageType === 'repair' || skill.damageType === 'buff') {
    sfx.playHeal();
  } else if (skill.damageType === 'magical') {
    sfx.playMagic();
  } else {
    sfx.playAttack(WEAPONS[caster.weaponId]?.weaponType);
  }
  await sleep(isUlt ? 320 : 240);

  const evs = executeSkill(state, caster.id, skillId, targetX, targetZ);
  playEvents(evs);
}

function updateHighlights(): void {
  if (state.phase === 'prep') {
    const hl: Array<{
      x: number;
      z: number;
      kind: 'move' | 'attack' | 'skill' | 'ally' | 'deploy' | 'selected';
    }> = state.map.deploymentTiles.map((t) => ({
      x: t.x,
      z: t.z,
      kind: 'deploy',
    }));
    const sel = state.units.find((u) => u.id === prepSelectedUnitId);
    if (sel) hl.push({ x: sel.x, z: sel.z, kind: 'selected' });
    scene.setHighlights(hl);
    return;
  }

  if (state.phase !== 'battle' || animBusy) {
    scene.setHighlights([]);
    return;
  }

  const active = getActiveUnit();
  if (!active || active.team !== 'player' || hasStatus(active, 'charm')) {
    scene.setHighlights([]);
    return;
  }

  const highlights: Array<{
    x: number;
    z: number;
    kind: 'move' | 'attack' | 'skill' | 'ally' | 'deploy' | 'selected' | 'danger';
  }> = [{ x: active.x, z: active.z, kind: 'selected' }];

  if (showDangerZone) {
    for (const d of getEnemyDangerTiles(state)) {
      highlights.push({ x: d.x, z: d.z, kind: 'danger' });
    }
  }

  if (battleMode === 'move' && !active.hasMoved) {
    const moverProxy: UnitState = {
      ...active,
      stats: { ...active.stats, move: getEffectiveMoveForUnit(state, active) },
    };
    const reach = getReachableTiles(state.map, state.units, moverProxy);
    for (const r of reach) highlights.push({ x: r.x, z: r.z, kind: 'move' });
  } else if (battleMode === 'attack' && !active.hasActed) {
    const wpn = active.weaponId ? WEAPONS[active.weaponId] : undefined;
    const bowBonus = getEffectiveBowRangeBonus(state, active);
    const targets = getTargetableTiles(
      state.map,
      active.x,
      active.z,
      wpn?.rangeMin ?? 1,
      (wpn?.rangeMax ?? 1) + bowBonus,
      wpn?.vRange ?? 1,
      wpn?.weaponType === 'bow'
    );
    for (const t of targets) highlights.push({ x: t.x, z: t.z, kind: 'attack' });
  } else if (battleMode === 'skill' && selectedSkillId && !active.hasActed) {
    const skl = SKILLS[selectedSkillId];
    if (skl) {
      const bowBonus = skl.heightRangeBonus ? getEffectiveBowRangeBonus(state, active) : 0;
      const targets = getTargetableTiles(
        state.map,
        active.x,
        active.z,
        skl.rangeMin,
        skl.rangeMax + bowBonus,
        skl.vRange,
        skl.heightRangeBonus
      );
      const kind = skl.targetType === 'ally' ? 'ally' : 'skill';
      for (const t of targets) highlights.push({ x: t.x, z: t.z, kind });
    }
  } else if (battleMode === 'item' && selectedItemId && !active.hasActed) {
    const itm = ITEMS[selectedItemId];
    if (itm) {
      const targets = getTargetableTiles(state.map, active.x, active.z, 0, itm.range, 3, false);
      for (const t of targets) highlights.push({ x: t.x, z: t.z, kind: 'ally' });
    }
  }

  scene.setHighlights(highlights);
}

function renderAll(): void {
  const active = getActiveUnit();
  const availableSkills: AvailableSkillEntry[] =
    active && active.team === 'player'
      ? getAvailableSkills(active).map((entry) => ({
          skillId: entry.skill.id,
          source: entry.source,
          used: entry.currentCasts,
          required: entry.requiredCasts,
          mastered: entry.isMastered,
        }))
      : [];

  let targetPreview = null;
  let targetUnit: UnitState | null = null;
  if (
    state.phase === 'battle' &&
    !animBusy &&
    active &&
    active.team === 'player' &&
    hoveredUnit &&
    (battleMode === 'attack' || battleMode === 'skill')
  ) {
    if (battleMode === 'attack' && hoveredUnit.team !== active.team) {
      const wpn = active.weaponId ? WEAPONS[active.weaponId] : undefined;
      const valid = getTargetableTiles(
        state.map,
        active.x,
        active.z,
        wpn?.rangeMin ?? 1,
        wpn?.rangeMax ?? 1,
        wpn?.vRange ?? 1,
        wpn?.weaponType === 'bow'
      ).some((t) => t.x === hoveredUnit!.x && t.z === hoveredUnit!.z);
      if (valid) {
        targetUnit = hoveredUnit;
        targetPreview = previewAction(state, active, hoveredUnit);
      }
    } else if (battleMode === 'skill' && selectedSkillId) {
      const skl = SKILLS[selectedSkillId];
      if (skl) {
        const valid = getTargetableTiles(
          state.map,
          active.x,
          active.z,
          skl.rangeMin,
          skl.rangeMax,
          skl.vRange,
          skl.heightRangeBonus
        ).some((t) => t.x === hoveredUnit!.x && t.z === hoveredUnit!.z);
        const matchTeam =
          skl.targetType === 'enemy'
            ? hoveredUnit.team !== active.team
            : skl.targetType === 'ally'
            ? hoveredUnit.team === active.team
            : hoveredUnit.id === active.id;
        if (valid && matchTeam) {
          targetUnit = hoveredUnit;
          targetPreview = previewAction(state, active, hoveredUnit, selectedSkillId);
        }
      }
    }
  }

  const visibleUnits = state.units.filter((u) => u.team === 'enemy' || u.deployed !== false);
  scene.syncUnits(visibleUnits, state.activeUnitId);
  scene.setPrepDragEnabled(state.phase === 'prep');
  bgm.playForPhase(state.phase, state.stageIndex);
  scene.showFacingArrows(
    state.phase === 'battle' && !animBusy && battleMode === 'facing' && active?.team === 'player'
      ? active.id
      : null
  );
  updateHighlights();

  scene.syncMapObjects(state.mapObjects);

  hud.render({
    state,
    dialogueIndex,
    prepSelectedUnitId,
    battleMode,
    selectedSkillId,
    selectedItemId,
    hoveredUnit,
    hoveredTile,
    targetPreview,
    targetUnit,
    turnOrderPreview: getTurnOrderPreview(state, 6),
    availableSkills,
    hasNextStage: state.stageIndex + 1 < STAGES.length,
    isMuted: sfx.isMuted(),
    saveSlots: listSaveSlots(),
    latestSaveSlotId: getLatestSaveSlotId(),
    battleSpeed,
    weatherKind: state.weather ?? scene.getWeather(),
    weatherBonusText: getWeatherTacticalInfo(state.weather ?? scene.getWeather()).shortBonus,
    showDangerZone,
    midBattleDialogueLines,
    midBattleDialogueIndex,
  });
}

async function checkAndRunAITurn(): Promise<void> {
  if (state.phase !== 'battle' || animBusy || midBattleDialogueLines) return;
  const active = getActiveUnit();
  if (!active) return;

  // Auto-skip turn if unit is incapacitated by Sleep or Petrify
  if (active.hasMoved && active.hasActed) {
    animBusy = true;
    renderAll();
    await sleep(550);
    if (state.phase === 'battle') {
      const turnEvs = endUnitTurn(state, active.id, active.facing);
      playEvents(turnEvs);
    }
    battleMode = 'idle';
    animBusy = false;
    renderAll();
    void checkAndRunAITurn();
    return;
  }

  const isAiControlled = active.team === 'enemy' || hasStatus(active, 'charm');
  if (!isAiControlled) return;

  animBusy = true;
  renderAll();
  await sleep(380);

  if (state.phase !== 'battle') {
    animBusy = false;
    return;
  }

  const decision = decideAIAction(state, active);

  if (decision.moveTo) {
    executeMove(state, active.id, decision.moveTo.x, decision.moveTo.z);
    sfx.playMove();
    scene.syncUnits(state.units, state.activeUnitId);
    await sleep(340);
  }

  if (state.phase === 'battle') {
    if (decision.action.type === 'attack') {
      await runBasicAttackSequence(active, decision.action.targetX, decision.action.targetZ);
    } else if (decision.action.type === 'skill') {
      await runSkillSequence(active, decision.action.skillId, decision.action.targetX, decision.action.targetZ);
    }
  }

  if (state.phase === 'battle') {
    const turnEvs = endUnitTurn(state, active.id, decision.endFacing);
    playEvents(turnEvs);
  }

  battleMode = 'idle';
  selectedSkillId = null;
  selectedItemId = null;
  animBusy = false;
  renderAll();
  void checkAndRunAITurn();
}

function confirmWaitFacing(facing: Facing): void {
  if (animBusy) return;
  const active = getActiveUnit();
  if (!active || active.team !== 'player') return;
  sfx.playUiClick();
  const evs = endUnitTurn(state, active.id, facing);
  playEvents(evs);
  battleMode = 'idle';
  selectedSkillId = null;
  selectedItemId = null;
  renderAll();
  void checkAndRunAITurn();
}

const hud = new TacticalHud(hudRoot, {
  onRotateLeft: () => {
    sfx.playRotate();
    scene.rotateLeft();
  },
  onRotateRight: () => {
    sfx.playRotate();
    scene.rotateRight();
  },
  onToggleMute: () => {
    const nextMuted = !sfx.isMuted();
    sfx.setMuted(nextMuted);
    bgm.setMuted(nextMuted);
    renderAll();
  },
  onDialogueNext: () => {
    sfx.playUiClick();
    if (dialogueIndex + 1 < state.map.introDialogue.length) {
      dialogueIndex += 1;
    } else {
      state.phase = 'prep';
    }
    renderAll();
  },
  onDialogueSkip: () => {
    sfx.playUiClick();
    state.phase = 'prep';
    renderAll();
  },
  onPrepSelectUnit: (unitId) => {
    sfx.playUiClick();
    prepSelectedUnitId = unitId;
    renderAll();
  },
  onPrepChangeJob: (unitId, jobId) => {
    sfx.playUiClick();
    const notice = switchUnitJob(state, unitId, jobId);
    if (notice) {
      const u = state.units.find((x) => x.id === unitId);
      if (u) scene.spawnFloatingText(u.x, u.z, '已轉職', '#63b3ed');
    }
    saveGame(state);
    renderAll();
  },
  onPrepChangeWeapon: (unitId, weaponId) => {
    sfx.playUiClick();
    equipWeapon(state, unitId, weaponId);
    saveGame(state);
    renderAll();
  },
  onPrepChangeArmor: (unitId, armorId) => {
    sfx.playUiClick();
    equipArmor(state, unitId, armorId);
    saveGame(state);
    renderAll();
  },
  onStartBattle: () => {
    sfx.playUiClick();
    const evs = startBattle(state);
    playEvents(evs);
    battleMode = 'idle';
    renderAll();
    void checkAndRunAITurn();
  },
  onSelectActionMode: (mode) => {
    if (animBusy) return;
    sfx.playUiClick();
    battleMode = mode;
    if (mode !== 'skill') selectedSkillId = null;
    if (mode !== 'item') selectedItemId = null;
    renderAll();
  },
  onSelectSkill: (skillId) => {
    if (animBusy) return;
    sfx.playUiClick();
    selectedSkillId = skillId;
    battleMode = 'skill';
    renderAll();
  },
  onSelectItem: (itemId) => {
    if (animBusy) return;
    sfx.playUiClick();
    selectedItemId = itemId;
    battleMode = 'item';
    renderAll();
  },
  onConfirmWaitFacing: (facing: Facing) => {
    confirmWaitFacing(facing);
  },
  onCancelPerforming: () => {
    if (animBusy) return;
    const active = getActiveUnit();
    if (!active || active.team !== 'player') return;
    if (cancelPerforming(active)) {
      sfx.playUiClick();
      scene.spawnFloatingText(active.x, active.z, '中斷演奏', '#cbd5e1');
      renderAll();
    }
  },
  onNextStage: () => {
    sfx.playUiClick();
    state.phase = 'worldmap';
    battleMode = 'idle';
    saveGame(state);
    renderAll();
  },
  onNextTrialFloor: () => {
    sfx.playUiClick();
    state = loadTrialFloorIntoState(state, state.trialFloor ?? 1);
    dialogueIndex = 0;
    prepSelectedUnitId = state.units.find((u) => u.team === 'player' && u.deployed !== false)?.id ?? null;
    battleMode = 'idle';
    scene.loadMap(state.map);
    saveGame(state);
    renderAll();
  },
  onEnterWorldNode: (nodeId: string) => {
    if (!isWorldNodeUnlocked(state, nodeId)) return;
    const node = WORLD_MAP_NODES.find((n) => n.id === nodeId);
    if (!node) return;
    if (node.kind === 'trial') {
      sfx.playUiClick();
      state = loadTrialFloorIntoState(state, state.trialFloor ?? 1);
      dialogueIndex = 0;
      prepSelectedUnitId = state.units.find((u) => u.team === 'player' && u.deployed !== false)?.id ?? null;
      battleMode = 'idle';
      scene.loadMap(state.map);
      saveGame(state);
      renderAll();
      return;
    }
    if (node.stageIndex === undefined) return;
    sfx.playUiClick();
    state = loadStageIntoState(state, node.stageIndex);
    dialogueIndex = 0;
    prepSelectedUnitId = state.units.find((u) => u.team === 'player')?.id ?? null;
    battleMode = 'idle';
    scene.loadMap(state.map);
    saveGame(state);
    renderAll();
  },
  onOpenWorldMap: () => {
    sfx.playUiClick();
    state.phase = 'worldmap';
    battleMode = 'idle';
    renderAll();
  },
  onBuyShopItem: (entry: ShopEntry) => {
    const res = buyFromTavern(state, entry);
    if (res.ok) {
      sfx.playMastery();
      saveGame(state);
    } else {
      sfx.playUiClick();
    }
    renderAll();
  },
  onRetryStage: () => {
    sfx.playUiClick();
    if (state.isTrialMode) {
      state = loadTrialFloorIntoState(state, state.trialFloor ?? 1);
    } else {
      state = loadStageIntoState(state, state.stageIndex);
    }
    state.phase = 'prep';
    battleMode = 'idle';
    scene.loadMap(state.map);
    renderAll();
  },
  onRestartCampaign: () => {
    sfx.playUiClick();
    state = startNewGame();
    dialogueIndex = 0;
    prepSelectedUnitId = state.units.find((u) => u.team === 'player')?.id ?? null;
    battleMode = 'idle';
    scene.loadMap(state.map);
    saveGame(state);
    renderAll();
  },
  onNewGame: () => {
    sfx.playUiClick();
    state = startNewGame();
    dialogueIndex = 0;
    prepSelectedUnitId = state.units.find((u) => u.team === 'player')?.id ?? null;
    battleMode = 'idle';
    scene.loadMap(state.map);
    renderAll();
  },
  onLoadSlot: (slotId: number) => {
    const loaded = loadFromSlot(slotId);
    if (!loaded) return;
    sfx.playUiClick();
    state = loaded;
    dialogueIndex = 0;
    prepSelectedUnitId = state.units.find((u) => u.team === 'player')?.id ?? null;
    battleMode = 'idle';
    scene.loadMap(state.map);
    renderAll();
  },
  onSaveSlot: (slotId: number) => {
    sfx.playUiClick();
    saveToSlot(state, slotId);
    renderAll();
  },
  onDeleteSlot: (slotId: number) => {
    sfx.playUiClick();
    deleteSaveSlot(slotId);
    renderAll();
  },
  onReturnTitle: () => {
    sfx.playUiClick();
    state = createInitialBattleState(0);
    state.phase = 'title';
    dialogueIndex = 0;
    battleMode = 'idle';
    scene.loadMap(state.map);
    renderAll();
  },
  onPrepUnequipWeapon: (unitId: string) => {
    sfx.playUiClick();
    unequipWeapon(state, unitId);
    saveGame(state);
    renderAll();
  },
  onPrepUnequipArmor: (unitId: string) => {
    sfx.playUiClick();
    unequipArmor(state, unitId);
    saveGame(state);
    renderAll();
  },
  onZoomIn: () => {
    sfx.playUiClick();
    scene.zoomIn();
  },
  onZoomOut: () => {
    sfx.playUiClick();
    scene.zoomOut();
  },
  onToggleSpeed: () => {
    sfx.playUiClick();
    battleSpeed = battleSpeed === 1 ? 2 : 1;
    renderAll();
  },
  onCycleWeather: () => {
    sfx.playUiClick();
    const order: WeatherKind[] = ['sunny_breeze', 'rain_storm', 'snowfall', 'thunderstorm'];
    const idx = order.indexOf(state.weather ?? scene.getWeather());
    const next = order[(idx + 1) % order.length];
    state.weather = next;
    scene.setWeather(next);
    renderAll();
  },
  onToggleDangerZone: () => {
    sfx.playUiClick();
    showDangerZone = !showDangerZone;
    renderAll();
  },
  onUndoMove: () => {
    if (animBusy) return;
    const active = getActiveUnit();
    if (!active || active.team !== 'player') return;
    if (undoLastMove(state, active.id)) {
      sfx.playMove();
      battleMode = 'idle';
      renderAll();
    }
  },
  onSetSubJob: (unitId: string, jobId: JobId | undefined) => {
    sfx.playUiClick();
    setUnitSubJob(state, unitId, jobId);
    saveGame(state);
    renderAll();
  },
  onSetReaction: (unitId: string, skillId: string | undefined) => {
    sfx.playUiClick();
    setUnitReaction(state, unitId, skillId);
    saveGame(state);
    renderAll();
  },
  onSetPassive: (unitId: string, skillId: string | undefined) => {
    sfx.playUiClick();
    setUnitPassive(state, unitId, skillId);
    saveGame(state);
    renderAll();
  },
  onRecruitHero: (recruitId: string) => {
    const res = recruitHeroFromTavern(state, recruitId);
    if (res.ok) {
      sfx.playMastery();
      saveGame(state);
    } else {
      sfx.playUiClick();
    }
    renderAll();
  },
  onContinueLatest: () => {
    const slotId = getLatestSaveSlotId();
    if (slotId === null) return;
    const loaded = loadFromSlot(slotId);
    if (!loaded) return;
    sfx.playUiClick();
    state = loaded;
    dialogueIndex = 0;
    prepSelectedUnitId =
      state.units.find((u) => u.team === 'player' && u.deployed !== false)?.id ?? null;
    battleMode = 'idle';
    scene.loadMap(state.map);
    renderAll();
  },
  onToggleDeploy: (unitId: string) => {
    sfx.playUiClick();
    const res = toggleUnitDeployment(state, unitId);
    if (res.ok) {
      saveGame(state);
    }
    renderAll();
  },
  onMidDialogueNext: () => {
    sfx.playUiClick();
    if (midBattleDialogueLines && midBattleDialogueIndex + 1 < midBattleDialogueLines.length) {
      midBattleDialogueIndex += 1;
    } else {
      midBattleDialogueLines = null;
      midBattleDialogueIndex = 0;
      void checkAndRunAITurn();
    }
    renderAll();
  },
  onMidDialogueSkip: () => {
    sfx.playUiClick();
    midBattleDialogueLines = null;
    midBattleDialogueIndex = 0;
    void checkAndRunAITurn();
    renderAll();
  },
});

scene.onPrepUnitDrop = (fromX, fromZ, toX, toZ) => {
  if (state.phase !== 'prep') return;
  const dragged = state.units.find(
    (u) => u.team === 'player' && u.x === fromX && u.z === fromZ
  );
  if (!dragged) return;
  if (moveUnitInPrep(state, dragged.id, toX, toZ)) {
    prepSelectedUnitId = dragged.id;
    sfx.playMove();
    renderAll();
  }
};

scene.onFacingArrowClick = (facing) => {
  if (state.phase === 'battle' && battleMode === 'facing') {
    confirmWaitFacing(facing);
  }
};

scene.onTileHover = (x, z) => {
  if (x === null || z === null) {
    hoveredTile = null;
    hoveredUnit = null;
    scene.setPathPreview([]);
  } else {
    hoveredTile = getTile(state.map, x, z) ?? null;
    hoveredUnit = getUnitAt(state.units, x, z) ?? null;
    const active = getActiveUnit();
    if (
      state.phase === 'battle' &&
      !animBusy &&
      battleMode === 'move' &&
      active &&
      active.team === 'player' &&
      !active.hasMoved
    ) {
      const moverProxy: UnitState = {
        ...active,
        stats: { ...active.stats, move: getEffectiveMoveForUnit(state, active) },
      };
      const reach = getReachableTiles(state.map, state.units, moverProxy);
      if (reach.some((r) => r.x === x && r.z === z)) {
        scene.setPathPreview(findPath(state.map, state.units, moverProxy, x, z));
      } else {
        scene.setPathPreview([]);
      }
    } else {
      scene.setPathPreview([]);
    }
  }
  if (!animBusy) renderAll();
};

scene.onTileClick = async (x, z) => {
  if (state.phase === 'prep') {
    const clickedPlayer = state.units.find(
      (u) => u.team === 'player' && u.x === x && u.z === z
    );
    if (clickedPlayer) {
      sfx.playUiClick();
      prepSelectedUnitId = clickedPlayer.id;
      renderAll();
      return;
    }
    if (prepSelectedUnitId && moveUnitInPrep(state, prepSelectedUnitId, x, z)) {
      sfx.playMove();
      renderAll();
    }
    return;
  }

  if (state.phase !== 'battle' || animBusy) return;
  const active = getActiveUnit();
  if (!active || active.team !== 'player' || hasStatus(active, 'charm')) return;

  if (battleMode === 'move' && !active.hasMoved) {
    const moverProxy: UnitState = {
      ...active,
      stats: { ...active.stats, move: getEffectiveMoveForUnit(state, active) },
    };
    const reach = getReachableTiles(state.map, state.units, moverProxy);
    if (reach.some((r) => r.x === x && r.z === z)) {
      executeMove(state, active.id, x, z);
      sfx.playMove();
      scene.setPathPreview([]);
      const chestEvs = checkMapObjectOnMove(state, active);
      if (chestEvs.length > 0) playEvents(chestEvs);
      battleMode = 'idle';
      renderAll();
    }
    return;
  }

  if (battleMode === 'attack' && !active.hasActed) {
    const wpn = active.weaponId ? WEAPONS[active.weaponId] : undefined;
    const target = getUnitAt(state.units, x, z);
    const hasBarrel = state.mapObjects?.some((o) => !o.triggered && o.kind === 'barrel' && o.x === x && o.z === z);
    if ((!target || target.team === active.team) && !hasBarrel) return;
    const bowBonus = getEffectiveBowRangeBonus(state, active);
    const valid = getTargetableTiles(
      state.map,
      active.x,
      active.z,
      wpn?.rangeMin ?? 1,
      (wpn?.rangeMax ?? 1) + bowBonus,
      wpn?.vRange ?? 1,
      wpn?.weaponType === 'bow'
    ).some((t) => t.x === x && t.z === z);
    if (valid) {
      animBusy = true;
      battleMode = 'idle';
      renderAll();
      await runBasicAttackSequence(active, x, z);
      if (hasBarrel) {
        scene.playAttackVfx('fire', active.x, active.z, x, z, 0xf97316, true);
        sfx.playMagic();
      }
      animBusy = false;
      renderAll();
    }
    return;
  }

  if (battleMode === 'skill' && selectedSkillId && !active.hasActed) {
    const skl = SKILLS[selectedSkillId];
    if (!skl) return;
    const valid = getTargetableTiles(
      state.map,
      active.x,
      active.z,
      skl.rangeMin,
      skl.rangeMax,
      skl.vRange,
      skl.heightRangeBonus
    ).some((t) => t.x === x && t.z === z);
    if (valid) {
      const sklId = selectedSkillId;
      animBusy = true;
      battleMode = 'idle';
      selectedSkillId = null;
      renderAll();
      await runSkillSequence(active, sklId, x, z);
      animBusy = false;
      renderAll();
    }
    return;
  }

  if (battleMode === 'item' && selectedItemId && !active.hasActed) {
    const itm = ITEMS[selectedItemId];
    const target =
      itm?.effectType === 'revive'
        ? state.units.find((u) => u.x === x && u.z === z && !u.alive && (u.koCountdown ?? 0) > 0) ??
          getUnitAt(state.units, x, z)
        : getUnitAt(state.units, x, z);
    if (!itm || !target) return;
    const valid = getTargetableTiles(state.map, active.x, active.z, 0, itm.range, 3, false).some(
      (t) => t.x === x && t.z === z
    );
    if (valid) {
      scene.playAttackVfx('heal', active.x, active.z, x, z, 0x4ade80);
      const evs = executeItem(state, active.id, selectedItemId, x, z);
      playEvents(evs);
      battleMode = 'idle';
      selectedItemId = null;
      renderAll();
    }
  }
};

// Unlock BGM on first user gesture (iOS Safari / mobile browsers)
const unlockAudio = () => {
  bgm.unlock();
};
window.addEventListener('pointerdown', unlockAudio, { passive: true });
window.addEventListener('touchstart', unlockAudio, { passive: true });
window.addEventListener('keydown', unlockAudio, { passive: true });

// Strict iOS Safari UI zoom-lock (allows pinch-zoom ONLY inside #canvas-container)
const isInsideCanvas = (target: EventTarget | null): boolean =>
  target instanceof Node && canvasContainer.contains(target);

document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
document.addEventListener('gesturechange', (e) => e.preventDefault(), { passive: false });
document.addEventListener('gestureend', (e) => e.preventDefault(), { passive: false });

document.addEventListener(
  'touchstart',
  (e) => {
    if (e.touches.length > 1 && !isInsideCanvas(e.target)) {
      e.preventDefault();
    }
  },
  { passive: false }
);

let lastUiTouchEnd = 0;
document.addEventListener(
  'touchend',
  (e) => {
    if (isInsideCanvas(e.target)) return;
    const now = Date.now();
    if (now - lastUiTouchEnd < 300) {
      e.preventDefault();
    }
    lastUiTouchEnd = now;
  },
  { passive: false }
);

window.addEventListener('keydown', (e) => {
  if (e.key === 'q' || e.key === 'Q') {
    sfx.playRotate();
    scene.rotateLeft();
  } else if (e.key === 'e' || e.key === 'E') {
    sfx.playRotate();
    scene.rotateRight();
  }
});

renderAll();
void checkAndRunAITurn();
