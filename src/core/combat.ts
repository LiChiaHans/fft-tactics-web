import {
  ARMORS,
  INITIAL_INVENTORY,
  INITIAL_OWNED_ARMORS,
  INITIAL_OWNED_WEAPONS,
  INITIAL_PARTY_PRESETS,
  ITEMS,
  JOBS,
  PASSIVE_SKILLS,
  RACES,
  RACE_JOB_TREES,
  REACTION_SKILLS,
  SKILLS,
  STAGES,
  STATUS_DEFS,
  TAVERN_RECRUITS,
  WEAPONS,
  WORLD_MAP_NODES,
  canUnitFly,
  computeUnitStats,
  generateTrialStage,
  getMasteryRequiredCasts,
} from '../data/gameData';
import type {
  AttackPreview,
  BattlePhase,
  BattleState,
  Facing,
  GameEvent,
  JobId,
  MapData,
  RaceId,
  RaceJobNode,
  SaveSlotSummary,
  ShopEntry,
  SkillDef,
  StatusEffect,
  UnitState,
  WeatherType,
} from '../types/game';
import {
  computeFacingToward,
  getElevationMultiplier,
  getFacingRelation,
  getReachableTiles,
  getTargetableTiles,
  getTile,
  getUnitAt,
  manhattan,
} from './grid';

const SAVE_KEY = 'fft_tactics_web_save_v1';
export const SAVE_SLOT_COUNT = 3;
const SLOT_KEY_PREFIX = 'fft_tactics_web_slot_';

const PERFORM_BREAK_STATUSES: StatusEffect[] = [
  'sleep',
  'petrify',
  'silence',
  'charm',
  'disable',
];

export function hasStatus(unit: UnitState, status: StatusEffect): boolean {
  return unit.statuses.some((s) => s.id === status);
}

export function removeStatus(unit: UnitState, status: StatusEffect): boolean {
  const idx = unit.statuses.findIndex((s) => s.id === status);
  if (idx >= 0) {
    unit.statuses.splice(idx, 1);
    return true;
  }
  return false;
}

export function applyStatus(
  unit: UnitState,
  status: StatusEffect,
  turns?: number
): { applied: boolean; immune?: boolean; brokePerforming?: boolean } {
  if (RACES[unit.race].immuneStatuses.includes(status)) {
    return { applied: false, immune: true };
  }

  // Haste and Slow are mutually exclusive
  if (status === 'haste') removeStatus(unit, 'slow');
  if (status === 'slow') removeStatus(unit, 'haste');

  let brokePerforming = false;
  if (PERFORM_BREAK_STATUSES.includes(status)) {
    brokePerforming = removeStatus(unit, 'performing');
  }

  const dur = turns ?? STATUS_DEFS[status].defaultTurns;
  const existing = unit.statuses.find((s) => s.id === status);
  if (existing) {
    existing.turns = Math.max(existing.turns, dur);
  } else {
    unit.statuses.push({ id: status, turns: dur });
  }

  return { applied: true, brokePerforming };
}

export function clearDebuffs(unit: UnitState): StatusEffect[] {
  const removed: StatusEffect[] = [];
  unit.statuses = unit.statuses.filter((s) => {
    if (STATUS_DEFS[s.id]?.category === 'debuff') {
      removed.push(s.id);
      return false;
    }
    return true;
  });
  return removed;
}

export function canUnitMove(unit: UnitState): boolean {
  return (
    !hasStatus(unit, 'immobilize') &&
    !hasStatus(unit, 'sleep') &&
    !hasStatus(unit, 'petrify') &&
    !hasStatus(unit, 'performing')
  );
}

export function canUnitAct(unit: UnitState): boolean {
  return (
    !hasStatus(unit, 'disable') &&
    !hasStatus(unit, 'sleep') &&
    !hasStatus(unit, 'petrify') &&
    !hasStatus(unit, 'performing')
  );
}

export function canUnitCastSkill(unit: UnitState, skill: SkillDef): boolean {
  if (!canUnitAct(unit)) return false;
  if (hasStatus(unit, 'silence') && skill.mpCost > 0) return false;
  return true;
}

export function cancelPerforming(unit: UnitState): boolean {
  return removeStatus(unit, 'performing');
}

export interface AvailableSkillInfo {
  skill: SkillDef;
  source: 'innate' | 'subjob' | 'weapon' | 'armor' | 'mastered';
  currentCasts: number;
  requiredCasts: number;
  isMastered: boolean;
}

export function createInitialBattleState(stageIndex = 0): BattleState {
  const stage = STAGES[stageIndex] ?? STAGES[0];
  const players: UnitState[] = INITIAL_PARTY_PRESETS.map((p, idx) => {
    const dep = stage.deploymentTiles[idx] ?? stage.deploymentTiles[0];
    return {
      id: p.id,
      name: p.name,
      team: 'player',
      race: p.race,
      subRace: p.subRace,
      job: p.job,
      startingJob: p.job,
      jobLevels: { [p.job]: 1 },
      jobJp: { [p.job]: 0 },
      level: 1,
      exp: 0,
      nextLevelExp: 100,
      x: dep.x,
      z: dep.z,
      facing: 0,
      canFly: canUnitFly(p.race, p.subRace, p.armorId),
      stats: computeUnitStats(p.race, p.job, p.weaponId, p.armorId),
      weaponId: p.weaponId,
      armorId: p.armorId,
      skillUsage: {},
      masteredSkills: [],
      statuses: [],
      ct: 0,
      hasMoved: false,
      hasActed: false,
      alive: true,
      deployed: true,
    };
  });

  const enemies = spawnStageEnemies(stage);

  return {
    stageIndex,
    phase: stage.introDialogue.length > 0 ? 'dialogue' : 'prep',
    map: stage,
    units: [...players, ...enemies],
    activeUnitId: null,
    turnCount: 1,
    inventory: { ...INITIAL_INVENTORY },
    ownedWeapons: [...INITIAL_OWNED_WEAPONS],
    ownedArmors: [...INITIAL_OWNED_ARMORS],
    completedStages: [],
    gold: 0,
    moveUndoSnapshot: null,
    recruitedIds: [],
    triggeredMidDialogues: [],
    battleLog: [],
    weather: stage.defaultWeather ?? 'sunny_breeze',
    mapObjects: (stage.mapObjects ?? []).map((o) => ({ ...o, triggered: false })),
    isTrialMode: false,
    trialFloor: 1,
  };
}

export function loadTrialFloorIntoState(state: BattleState, floor?: number): BattleState {
  const targetFloor = Math.max(1, floor ?? state.trialFloor ?? 1);
  const stage = generateTrialStage(targetFloor);
  const existingPlayers = state.units.filter((u) => u.team === 'player');
  let deployIdx = 0;
  const resetPlayers: UnitState[] = existingPlayers.map((u) => {
    const isDeployed = u.deployed !== false && deployIdx < 4;
    const dep = isDeployed
      ? stage.deploymentTiles[deployIdx++] ?? stage.deploymentTiles[0]
      : { x: -1, z: -1 };
    const freshStats = computeUnitStats(u.race, u.job, u.weaponId, u.armorId, undefined, u.level, u.passiveSkillId);
    return {
      ...u,
      deployed: isDeployed,
      x: dep.x,
      z: dep.z,
      facing: 0,
      canFly: canUnitFly(u.race, u.subRace, u.armorId),
      stats: freshStats,
      koCountdown: undefined,
      statuses: [],
      ct: 0,
      hasMoved: false,
      hasActed: false,
      alive: true,
    };
  });

  return {
    ...state,
    phase: 'prep',
    map: stage,
    units: [...resetPlayers, ...spawnStageEnemies(stage)],
    activeUnitId: null,
    turnCount: 1,
    moveUndoSnapshot: null,
    battleLog: [],
    weather: stage.defaultWeather ?? 'sunny_breeze',
    mapObjects: (stage.mapObjects ?? []).map((o) => ({ ...o, triggered: false })),
    isTrialMode: true,
    trialFloor: targetFloor,
  };
}

export function findAssistAlly(
  state: BattleState,
  attacker: UnitState,
  target: UnitState
): UnitState | null {
  if (attacker.team === target.team) return null;
  return (
    state.units.find(
      (u) =>
        u.alive &&
        u.id !== attacker.id &&
        u.team === attacker.team &&
        u.deployed !== false &&
        manhattan({ x: u.x, z: u.z }, { x: target.x, z: target.z }) === 1 &&
        !hasStatus(u, 'sleep') &&
        !hasStatus(u, 'petrify') &&
        !hasStatus(u, 'disable') &&
        !hasStatus(u, 'charm')
    ) ?? null
  );
}

function spawnStageEnemies(stage: MapData): UnitState[] {
  const scale = stage.statScale ?? { hp: 1, atk: 1, def: 1 };
  return stage.enemies.map((e) => {
    const base = computeUnitStats(e.race, e.job, e.weaponId, e.armorId);
    const scaledHp = Math.max(25, Math.round(base.maxHp * scale.hp));
    const stats = {
      ...base,
      maxHp: scaledHp,
      hp: scaledHp,
      atk: Math.max(6, Math.round(base.atk * scale.atk)),
      mag: Math.max(6, Math.round(base.mag * scale.atk)),
      def: Math.max(3, Math.round(base.def * scale.def)),
      mdef: Math.max(3, Math.round(base.mdef * scale.def)),
    };
    return {
      id: e.id,
      name: e.name,
      team: 'enemy',
      race: e.race,
      subRace: e.subRace,
      job: e.job,
      startingJob: e.job,
      jobLevels: { [e.job]: 1 },
      jobJp: { [e.job]: 0 },
      level: 1,
      exp: 0,
      nextLevelExp: 100,
      damageContributors: {},
      enemyVisual: e.enemyVisual,
      x: e.x,
      z: e.z,
      facing: e.facing,
      canFly: canUnitFly(e.race, e.subRace, e.armorId),
      stats,
      weaponId: e.weaponId,
      armorId: e.armorId,
      skillUsage: {},
      masteredSkills: [],
      extraSkills: e.extraSkills ? [...e.extraSkills] : undefined,
      statuses: [],
      ct: 0,
      hasMoved: false,
      hasActed: false,
      alive: true,
    };
  });
}

export function loadStageIntoState(state: BattleState, stageIndex: number): BattleState {
  const stage = STAGES[stageIndex] ?? STAGES[0];
  const existingPlayers = state.units.filter((u) => u.team === 'player');
  let deployIdx = 0;
  const resetPlayers: UnitState[] = existingPlayers.map((u) => {
    const isDeployed = u.deployed !== false && deployIdx < 4;
    const dep = isDeployed
      ? stage.deploymentTiles[deployIdx++] ?? stage.deploymentTiles[0]
      : { x: -1, z: -1 };
    const freshStats = computeUnitStats(u.race, u.job, u.weaponId, u.armorId, undefined, u.level, u.passiveSkillId);
    return {
      ...u,
      deployed: isDeployed,
      x: dep.x,
      z: dep.z,
      facing: 0,
      canFly: canUnitFly(u.race, u.subRace, u.armorId),
      stats: freshStats,
      koCountdown: undefined,
      statuses: [],
      ct: 0,
      hasMoved: false,
      hasActed: false,
      alive: true,
    };
  });

  return {
    ...state,
    stageIndex,
    phase: stage.introDialogue.length > 0 ? 'dialogue' : 'prep',
    map: stage,
    units: [...resetPlayers, ...spawnStageEnemies(stage)],
    activeUnitId: null,
    turnCount: 1,
    moveUndoSnapshot: null,
    battleLog: [],
    weather: stage.defaultWeather ?? 'sunny_breeze',
    mapObjects: (stage.mapObjects ?? []).map((o) => ({ ...o, triggered: false })),
    isTrialMode: false,
    trialFloor: 1,
  };
}

export interface WeatherTacticalInfo {
  weather: WeatherType;
  label: string;
  shortBonus: string;
  fireMult: number;
  lightningMult: number;
  iceMult: number;
  holyMult: number;
  walkMoveMod: number;
  bowRangeMod: number;
}

export function getWeatherTacticalInfo(weather: WeatherType = 'sunny_breeze'): WeatherTacticalInfo {
  switch (weather) {
    case 'rain_storm':
      return {
        weather,
        label: '🌧️ 細雨',
        shortBonus: '雷+20% · 火-15%',
        fireMult: 0.85,
        lightningMult: 1.2,
        iceMult: 1.0,
        holyMult: 1.0,
        walkMoveMod: 0,
        bowRangeMod: 0,
      };
    case 'snowfall':
      return {
        weather,
        label: '❄️ 飄雪',
        shortBonus: '步行移動-1 · 冰+15%',
        fireMult: 0.9,
        lightningMult: 1.0,
        iceMult: 1.15,
        holyMult: 1.0,
        walkMoveMod: -1,
        bowRangeMod: 0,
      };
    case 'thunderstorm':
      return {
        weather,
        label: '⚡ 雷暴',
        shortBonus: '雷+25% · 火-20%',
        fireMult: 0.8,
        lightningMult: 1.25,
        iceMult: 1.0,
        holyMult: 1.0,
        walkMoveMod: 0,
        bowRangeMod: 0,
      };
    case 'sunny_breeze':
    default:
      return {
        weather: 'sunny_breeze',
        label: '☀️ 晴風',
        shortBonus: '火/聖+15% · 弓+1',
        fireMult: 1.15,
        lightningMult: 1.0,
        iceMult: 1.0,
        holyMult: 1.15,
        walkMoveMod: 0,
        bowRangeMod: 1,
      };
  }
}

export function getEffectiveMoveForUnit(state: BattleState, unit: UnitState): number {
  const info = getWeatherTacticalInfo(state.weather);
  const mod = unit.canFly ? 0 : info.walkMoveMod;
  return Math.max(2, unit.stats.move + mod);
}

export function getEffectiveBowRangeBonus(state: BattleState, unit: UnitState): number {
  const info = getWeatherTacticalInfo(state.weather);
  const wpn = unit.weaponId ? WEAPONS[unit.weaponId] : undefined;
  if (wpn?.weaponType === 'bow' || unit.job === 'hunter') {
    return info.bowRangeMod;
  }
  return 0;
}

export function getEnemyDangerTiles(state: BattleState): Array<{ x: number; z: number }> {
  const dangerSet = new Map<string, { x: number; z: number }>();
  for (const enemy of state.units) {
    if (!enemy.alive || enemy.team !== 'enemy') continue;
    const effMove = getEffectiveMoveForUnit(state, enemy);
    const moverProxy: UnitState = {
      ...enemy,
      stats: { ...enemy.stats, move: effMove },
    };
    const reach = getReachableTiles(state.map, state.units, moverProxy);
    const wpn = enemy.weaponId ? WEAPONS[enemy.weaponId] : undefined;
    const rMin = wpn?.rangeMin ?? 1;
    const rMax = (wpn?.rangeMax ?? 1) + getEffectiveBowRangeBonus(state, enemy);
    const origins = [{ x: enemy.x, z: enemy.z }, ...reach];
    for (const o of origins) {
      const atkTiles = getTargetableTiles(state.map, o.x, o.z, rMin, rMax, 4, true);
      for (const t of atkTiles) {
        dangerSet.set(`${t.x},${t.z}`, t);
      }
    }
  }
  return Array.from(dangerSet.values());
}

export function checkMapObjectOnMove(state: BattleState, unit: UnitState): GameEvent[] {
  const events: GameEvent[] = [];
  if (unit.team !== 'player' || !state.mapObjects) return events;
  const obj = state.mapObjects.find(
    (o) => !o.triggered && o.kind === 'chest' && o.x === unit.x && o.z === unit.z
  );
  if (!obj) return events;
  obj.triggered = true;
  if (obj.goldReward && obj.goldReward > 0) {
    state.gold += obj.goldReward;
    events.push({
      type: 'skill_mastered',
      unitId: unit.id,
      x: unit.x,
      z: unit.z,
      text: `🎁 寶箱 +${obj.goldReward}G`,
      color: '#fde047',
    });
  }
  if (obj.itemId && ITEMS[obj.itemId]) {
    state.inventory[obj.itemId] = (state.inventory[obj.itemId] ?? 0) + 1;
    events.push({
      type: 'status',
      unitId: unit.id,
      x: unit.x,
      z: unit.z,
      text: `獲得 ${ITEMS[obj.itemId].name}！`,
      color: '#67e8f9',
    });
  }
  if (obj.weaponId && WEAPONS[obj.weaponId] && !state.ownedWeapons.includes(obj.weaponId)) {
    state.ownedWeapons.push(obj.weaponId);
    events.push({
      type: 'status',
      unitId: unit.id,
      x: unit.x,
      z: unit.z,
      text: `獲得裝備 ${WEAPONS[obj.weaponId].name}！`,
      color: '#fcd34d',
    });
  }
  appendBattleLog(state, events);
  return events;
}

export function detonateBarrelAt(
  state: BattleState,
  attacker: UnitState,
  targetX: number,
  targetZ: number,
  events: GameEvent[]
): boolean {
  if (!state.mapObjects) return false;
  const barrel = state.mapObjects.find(
    (o) => !o.triggered && o.kind === 'barrel' && o.x === targetX && o.z === targetZ
  );
  if (!barrel) return false;
  barrel.triggered = true;
  events.push({
    type: 'damage',
    x: barrel.x,
    z: barrel.z,
    text: '💥 火藥桶引爆！',
    color: '#fb923c',
  });
  const blastDmg = 36;
  for (const u of state.units) {
    if (!u.alive) continue;
    if (manhattan({ x: u.x, z: u.z }, { x: barrel.x, z: barrel.z }) <= 1) {
      applyDamageWithReactions(state, attacker, u, blastDmg, false, events, ' 爆炎!');
    }
  }
  return true;
}

export function getRaceJobTree(race: RaceId): RaceJobNode[] {
  return RACE_JOB_TREES[race] ?? [];
}

export function isWorldNodeUnlocked(state: BattleState, nodeId: string): boolean {
  const node = WORLD_MAP_NODES.find((n) => n.id === nodeId);
  if (!node) return false;
  return node.requiresStages.every((s) => state.completedStages.includes(s));
}

export function buyFromTavern(state: BattleState, entry: ShopEntry): { ok: boolean; message: string } {
  if (entry.kind === 'weapon') {
    const wpn = WEAPONS[entry.id];
    if (!wpn) return { ok: false, message: '無效的武器資料。' };
    if (state.ownedWeapons.includes(entry.id)) {
      return { ok: false, message: `已擁有「${wpn.name}」！` };
    }
    if (state.gold < entry.price) {
      return { ok: false, message: `金幣不足（需要 ${entry.price} G）！` };
    }
    state.gold -= entry.price;
    state.ownedWeapons.push(entry.id);
    return { ok: true, message: `成功購買武器「${wpn.name}」！` };
  }

  if (entry.kind === 'armor') {
    const arm = ARMORS[entry.id];
    if (!arm) return { ok: false, message: '無效的防具資料。' };
    if (state.ownedArmors.includes(entry.id)) {
      return { ok: false, message: `已擁有「${arm.name}」！` };
    }
    if (state.gold < entry.price) {
      return { ok: false, message: `金幣不足（需要 ${entry.price} G）！` };
    }
    state.gold -= entry.price;
    state.ownedArmors.push(entry.id);
    return { ok: true, message: `成功購買防具「${arm.name}」！` };
  }

  const itm = ITEMS[entry.id];
  if (!itm) return { ok: false, message: '無效的消耗品資料。' };
  if (state.gold < entry.price) {
    return { ok: false, message: `金幣不足（需要 ${entry.price} G）！` };
  }
  state.gold -= entry.price;
  state.inventory[entry.id] = (state.inventory[entry.id] ?? 0) + 1;
  return { ok: true, message: `成功購買「${itm.name}」×1！` };
}

export function getJobUnlockStatus(
  state: BattleState,
  unit: UnitState,
  jobId: JobId
): { unlocked: boolean; conditions: Array<{ label: string; met: boolean }> } {
  const job = JOBS[jobId];
  const conditions: Array<{ label: string; met: boolean }> = [];

  if (job.exclusiveRace && job.exclusiveRace !== unit.race) {
    conditions.push({ label: '僅限特定種族解鎖', met: false });
    return { unlocked: false, conditions };
  }

  if (jobId === unit.startingJob) {
    conditions.push({ label: '初始職業（預設解鎖）', met: true });
    return { unlocked: true, conditions };
  }

  const raceNode = getRaceJobTree(unit.race).find((n) => n.jobId === jobId);
  if (!raceNode) {
    conditions.push({ label: '該種族無法轉職', met: false });
    return { unlocked: false, conditions };
  }

  if (raceNode.prereqJobs.length === 0 && raceNode.prereqStage === undefined) {
    conditions.push({ label: '基礎職業（預設開放）', met: true });
    return { unlocked: true, conditions };
  }

  for (const req of raceNode.prereqJobs) {
    const reqJobName = JOBS[req.jobId]?.name ?? req.jobId;
    const currentLv = unit.jobLevels[req.jobId] ?? (req.jobId === unit.startingJob ? 1 : 0);
    const met = currentLv >= req.level;
    conditions.push({
      label: `${reqJobName} Lv.${req.level}（目前 Lv.${currentLv}）`,
      met,
    });
  }

  if (raceNode.prereqStage !== undefined) {
    const stageName = STAGES[raceNode.prereqStage]?.name ?? `第 ${raceNode.prereqStage + 1} 關`;
    const met = state.completedStages.includes(raceNode.prereqStage);
    conditions.push({
      label: `通關「${stageName}」`,
      met,
    });
  }

  return {
    unlocked: conditions.every((c) => c.met),
    conditions,
  };
}

export function grantJobJp(
  state: BattleState,
  unit: UnitState,
  amount: number,
  events: GameEvent[]
): void {
  if (unit.team !== 'player' || amount <= 0) return;

  const jobId = unit.job;
  const beforeUnlocked = new Set<JobId>(
    (Object.keys(JOBS) as JobId[]).filter((j) => getJobUnlockStatus(state, unit, j).unlocked)
  );

  const prevLv = unit.jobLevels[jobId] ?? 1;
  let totalJp = (unit.jobJp[jobId] ?? 0) + amount;
  let newLv = prevLv;

  while (totalJp >= 100) {
    totalJp -= 100;
    newLv += 1;
  }

  unit.jobJp[jobId] = totalJp;
  unit.jobLevels[jobId] = newLv;

  if (newLv > prevLv) {
    events.push({
      type: 'skill_mastered',
      unitId: unit.id,
      x: unit.x,
      z: unit.z,
      text: `★ ${JOBS[jobId].name} Lv.${newLv} UP!`,
      color: '#fbbf24',
    });

    for (const candidate of Object.keys(JOBS) as JobId[]) {
      if (!beforeUnlocked.has(candidate) && getJobUnlockStatus(state, unit, candidate).unlocked) {
        events.push({
          type: 'skill_mastered',
          unitId: unit.id,
          x: unit.x,
          z: unit.z,
          text: `解鎖新職業：${JOBS[candidate].name}！`,
          color: '#34d399',
        });
      }
    }
  }
}

export function switchUnitJob(state: BattleState, unitId: string, newJob: JobId): string | null {
  const unit = state.units.find((u) => u.id === unitId);
  if (!unit) return null;

  const status = getJobUnlockStatus(state, unit, newJob);
  if (!status.unlocked) {
    return null;
  }

  unit.job = newJob;
  if (!unit.jobLevels[newJob]) {
    unit.jobLevels[newJob] = 1;
  }
  if (unit.jobJp[newJob] === undefined) {
    unit.jobJp[newJob] = 0;
  }

  const currentWeapon = unit.weaponId ? WEAPONS[unit.weaponId] : undefined;
  let notice: string | null = null;

  if (currentWeapon && !currentWeapon.allowedJobs.includes(newJob)) {
    const fallbackId = state.ownedWeapons.find((wId) => WEAPONS[wId]?.allowedJobs.includes(newJob));
    if (fallbackId) {
      unit.weaponId = fallbackId;
      notice = `${unit.name} 轉職為「${JOBS[newJob].name}」，自動切換相容武器為「${WEAPONS[fallbackId].name}」。`;
    } else {
      unit.weaponId = '';
      notice = `${unit.name} 轉職為「${JOBS[newJob].name}」，已卸下不相容武器。`;
    }
  }
  unit.stats = computeUnitStats(unit.race, unit.job, unit.weaponId, unit.armorId, undefined, unit.level, unit.passiveSkillId);
  return notice;
}

export function setUnitSubJob(state: BattleState, unitId: string, subJob: JobId | undefined): void {
  const unit = state.units.find((u) => u.id === unitId);
  if (!unit) return;
  if (!subJob || subJob === unit.job) {
    unit.subJob = undefined;
    return;
  }
  if (getJobUnlockStatus(state, unit, subJob).unlocked) {
    unit.subJob = subJob;
  }
}

export function setUnitReaction(state: BattleState, unitId: string, reactionId: string | undefined): void {
  const unit = state.units.find((u) => u.id === unitId);
  if (!unit) return;
  unit.reactionSkillId = reactionId && REACTION_SKILLS[reactionId] ? reactionId : undefined;
}

export function setUnitPassive(state: BattleState, unitId: string, passiveId: string | undefined): void {
  const unit = state.units.find((u) => u.id === unitId);
  if (!unit) return;
  unit.passiveSkillId = passiveId && PASSIVE_SKILLS[passiveId] ? passiveId : undefined;
  unit.stats = computeUnitStats(
    unit.race,
    unit.job,
    unit.weaponId,
    unit.armorId,
    undefined,
    unit.level,
    unit.passiveSkillId
  );
}

export function undoLastMove(state: BattleState, unitId: string): boolean {
  const snap = state.moveUndoSnapshot;
  if (!snap || snap.unitId !== unitId) return false;
  const unit = state.units.find((u) => u.id === unitId);
  if (!unit || !unit.alive || !unit.hasMoved || unit.hasActed) return false;

  unit.x = snap.x;
  unit.z = snap.z;
  unit.facing = snap.facing;
  unit.hasMoved = false;
  state.moveUndoSnapshot = null;
  return true;
}

export function recruitHeroFromTavern(
  state: BattleState,
  recruitId: string
): { ok: boolean; message: string } {
  const def = TAVERN_RECRUITS.find((r) => r.id === recruitId);
  if (!def) return { ok: false, message: '無效的招募對象。' };
  if (state.recruitedIds.includes(recruitId)) {
    return { ok: false, message: `「${def.name}」已在隊伍中！` };
  }
  if (state.gold < def.cost) {
    return { ok: false, message: `金幣不足（需要 ${def.cost} G）！` };
  }
  state.gold -= def.cost;
  state.recruitedIds.push(recruitId);

  const stage = state.map;
  const deployedPlayers = state.units.filter((u) => u.team === 'player' && u.deployed !== false);
  const canDeploy = deployedPlayers.length < 4;
  const occupied = new Set(deployedPlayers.map((u) => `${u.x},${u.z}`));
  const freeDep = canDeploy
    ? stage.deploymentTiles.find((d) => !occupied.has(`${d.x},${d.z}`)) ??
      stage.deploymentTiles[0] ?? { x: 0, z: 0 }
    : { x: -1, z: -1 };

  state.units.push({
    id: def.id,
    name: def.name,
    team: 'player',
    race: def.race,
    subRace: def.subRace,
    job: def.startingJob,
    startingJob: def.startingJob,
    deployed: canDeploy,
    jobLevels: { [def.startingJob]: 1 },
    jobJp: { [def.startingJob]: 0 },
    level: 1,
    exp: 0,
    nextLevelExp: 100,
    x: freeDep.x,
    z: freeDep.z,
    facing: 0,
    canFly: canUnitFly(def.race, def.subRace, ''),
    stats: computeUnitStats(def.race, def.startingJob, '', '', undefined, 1),
    weaponId: '',
    armorId: '',
    skillUsage: {},
    masteredSkills: [],
    statuses: [],
    ct: 0,
    hasMoved: false,
    hasActed: false,
    alive: true,
  });

  return { ok: true, message: `成功招募「${def.name}」加入隊伍！` };
}

export function toggleUnitDeployment(
  state: BattleState,
  unitId: string
): { ok: boolean; message: string } {
  const unit = state.units.find((u) => u.id === unitId && u.team === 'player');
  if (!unit) return { ok: false, message: '找不到該角色。' };

  const deployedPlayers = state.units.filter((u) => u.team === 'player' && u.deployed !== false);
  const isCurrentlyDeployed = unit.deployed !== false;

  if (isCurrentlyDeployed) {
    if (deployedPlayers.length <= 1) {
      return { ok: false, message: '至少必須保留 1 名角色出戰！' };
    }
    unit.deployed = false;
    unit.x = -1;
    unit.z = -1;
    return { ok: true, message: `已將「${unit.name}」移至候補席。` };
  }

  if (deployedPlayers.length >= 4) {
    return { ok: false, message: '每場最多僅能出戰 4 名角色！' };
  }

  const occupied = new Set(deployedPlayers.map((u) => `${u.x},${u.z}`));
  const freeDep =
    state.map.deploymentTiles.find((d) => !occupied.has(`${d.x},${d.z}`)) ??
    state.map.deploymentTiles[0] ?? { x: 0, z: 0 };

  unit.deployed = true;
  unit.x = freeDep.x;
  unit.z = freeDep.z;
  return { ok: true, message: `已指派「${unit.name}」出戰！` };
}

export function getEffectiveMpCost(unit: UnitState, skill: SkillDef): number {
  if (unit.passiveSkillId === 'pas_mp_saver' && skill.mpCost > 0) {
    return Math.max(1, Math.floor(skill.mpCost * 0.75));
  }
  return skill.mpCost;
}

export function equipWeapon(state: BattleState, unitId: string, weaponId: string): boolean {
  const unit = state.units.find((u) => u.id === unitId);
  if (!unit) return false;
  if (weaponId === '') {
    unit.weaponId = '';
    unit.stats = computeUnitStats(unit.race, unit.job, unit.weaponId, unit.armorId, undefined, unit.level, unit.passiveSkillId);
    return true;
  }
  const wpn = WEAPONS[weaponId];
  if (!wpn || !wpn.allowedJobs.includes(unit.job)) return false;

  unit.weaponId = weaponId;
  unit.stats = computeUnitStats(unit.race, unit.job, unit.weaponId, unit.armorId, undefined, unit.level, unit.passiveSkillId);
  return true;
}

export function unequipWeapon(state: BattleState, unitId: string): void {
  equipWeapon(state, unitId, '');
}

export function equipArmor(state: BattleState, unitId: string, armorId: string): boolean {
  const unit = state.units.find((u) => u.id === unitId);
  if (!unit) return false;
  if (armorId === '') {
    unit.armorId = '';
    unit.canFly = canUnitFly(unit.race, unit.subRace, unit.armorId);
    unit.stats = computeUnitStats(unit.race, unit.job, unit.weaponId, unit.armorId, undefined, unit.level, unit.passiveSkillId);
    return true;
  }
  if (!ARMORS[armorId]) return false;

  unit.armorId = armorId;
  unit.canFly = canUnitFly(unit.race, unit.subRace, unit.armorId);
  unit.stats = computeUnitStats(unit.race, unit.job, unit.weaponId, unit.armorId, undefined, unit.level, unit.passiveSkillId);
  return true;
}

export function unequipArmor(state: BattleState, unitId: string): void {
  equipArmor(state, unitId, '');
}

export function moveUnitInPrep(state: BattleState, unitId: string, x: number, z: number): boolean {
  const isDeployTile = state.map.deploymentTiles.some((t) => t.x === x && t.z === z);
  if (!isDeployTile) return false;
  const unit = state.units.find((u) => u.id === unitId && u.team === 'player' && u.deployed !== false);
  if (!unit) return false;

  const other = state.units.find(
    (u) => u.team === 'player' && u.deployed !== false && u.id !== unitId && u.x === x && u.z === z
  );
  if (other) {
    other.x = unit.x;
    other.z = unit.z;
  }
  unit.x = x;
  unit.z = z;
  return true;
}

/**
 * 取得角色目前可用的所有技能：
 * 1) 當前職業固有技
 * 2) 當前裝備武器在當前職業下解鎖的專屬技
 * 3) 已永久習得的技能（即使換武器或換職業依然保留！）
 */
export function getAvailableSkills(unit: UnitState): AvailableSkillInfo[] {
  const seen = new Set<string>();
  const list: AvailableSkillInfo[] = [];

  const pushSkill = (skillId: string, source: AvailableSkillInfo['source']) => {
    if (seen.has(skillId)) return;
    const skill = SKILLS[skillId];
    if (!skill) return;
    seen.add(skillId);
    const req = getMasteryRequiredCasts(unit.race, skillId);
    const casts = unit.skillUsage[skillId] ?? 0;
    const isMastered = unit.masteredSkills.includes(skillId);
    list.push({
      skill,
      source: isMastered ? 'mastered' : source,
      currentCasts: casts,
      requiredCasts: req,
      isMastered,
    });
  };

  // 1. 職業階梯技能（依當前職業等級解鎖 Lv.1 ~ Lv.5）
  const currentJobLv = unit.jobLevels[unit.job] ?? 1;
  const jobDef = JOBS[unit.job];
  if (jobDef?.jobSkills?.length) {
    for (const entry of jobDef.jobSkills) {
      if (currentJobLv >= entry.level) {
        pushSkill(entry.skillId, 'innate');
      }
    }
  } else if (jobDef) {
    pushSkill(jobDef.innateSkillId, 'innate');
  }

  // 2. 副職業技能（依該副職業等級解鎖）
  if (unit.subJob && unit.subJob !== unit.job) {
    const subLv = unit.jobLevels[unit.subJob] ?? 1;
    const subDef = JOBS[unit.subJob];
    if (subDef?.jobSkills?.length) {
      for (const entry of subDef.jobSkills) {
        if (subLv >= entry.level) {
          pushSkill(entry.skillId, 'subjob');
        }
      }
    } else if (subDef) {
      pushSkill(subDef.innateSkillId, 'subjob');
    }
  }

  // 3. 武器 × 職業解鎖技
  const wpn = unit.weaponId ? WEAPONS[unit.weaponId] : undefined;
  const weaponSkillId = wpn?.jobSkillMap[unit.job] ?? wpn?.defaultSkillId;
  if (weaponSkillId) {
    pushSkill(weaponSkillId, 'weapon');
  }

  // 3. 防具專屬技能
  const arm = unit.armorId ? ARMORS[unit.armorId] : undefined;
  if (arm?.armorSkillId) {
    pushSkill(arm.armorSkillId, 'armor');
  }

  // 4. 已永久習得技能（跨武器 / 跨防具 / 跨職業保留）
  for (const mId of unit.masteredSkills) {
    pushSkill(mId, 'mastered');
  }

  // 5. 敵人或特殊角色額外技能
  if (unit.extraSkills) {
    for (const exId of unit.extraSkills) {
      pushSkill(exId, 'innate');
    }
  }

  return list;
}

function appendBattleLog(state: BattleState, events: GameEvent[]): void {
  if (!state.battleLog) state.battleLog = [];
  for (const ev of events) {
    if (ev.text && ev.text !== 'MID_BATTLE_DIALOGUE') {
      state.battleLog.push(ev.text);
    }
  }
  if (state.battleLog.length > 15) {
    state.battleLog = state.battleLog.slice(-15);
  }
}

export function startBattle(state: BattleState): GameEvent[] {
  state.phase = 'battle';
  state.turnCount = 1;
  state.battleLog = [];
  for (const u of state.units) {
    u.ct = 0;
    u.hasMoved = false;
    u.hasActed = false;
  }
  const evs = advanceTurn(state);
  appendBattleLog(state, evs);
  return evs;
}

function getCtMultiplier(unit: UnitState): number {
  if (hasStatus(unit, 'petrify')) return 0;
  if (hasStatus(unit, 'haste')) return 1.5;
  if (hasStatus(unit, 'slow')) return 0.5;
  return 1;
}

function pulsePerforming(state: BattleState, bard: UnitState, events: GameEvent[]): void {
  const allies = state.units.filter(
    (u) => u.alive && u.team === bard.team && manhattan({ x: u.x, z: u.z }, { x: bard.x, z: bard.z }) <= 4
  );
  for (const ally of allies) {
    if (ally.race !== 'automaton' && ally.stats.hp < ally.stats.maxHp) {
      const healAmt = Math.max(8, Math.round(ally.stats.maxHp * 0.1));
      ally.stats.hp = Math.min(ally.stats.maxHp, ally.stats.hp + healAmt);
      events.push({ type: 'heal', unitId: ally.id, x: ally.x, z: ally.z, text: `+${healAmt} 戰歌`, color: '#fde047' });
    }
    const res = applyStatus(ally, 'haste', 2);
    if (res.applied) {
      events.push({ type: 'status', unitId: ally.id, x: ally.x, z: ally.z, text: '+加速', color: '#f59e0b' });
    }
  }
}

export function getTurnOrderPreview(state: BattleState, count = 6): UnitState[] {
  const clones = state.units
    .filter((u) => u.alive && (u.team === 'enemy' || u.deployed !== false) && !hasStatus(u, 'petrify'))
    .map((u) => ({ unit: u, ct: u.ct }));
  const order: UnitState[] = [];
  if (clones.length === 0) return order;

  for (let i = 0; i < count; i++) {
    let safety = 0;
    while (safety++ < 100) {
      const ready = clones.filter((c) => c.ct >= 100).sort((a, b) => b.ct - a.ct);
      if (ready.length > 0) {
        order.push(ready[0].unit);
        ready[0].ct -= 100;
        break;
      }
      for (const c of clones) {
        c.ct += c.unit.stats.spd * getCtMultiplier(c.unit);
      }
    }
  }
  return order;
}

export function advanceTurn(state: BattleState): GameEvent[] {
  const events: GameEvent[] = [];
  const aliveUnits = state.units.filter(
    (u) => u.alive && (u.team === 'enemy' || u.deployed !== false)
  );
  if (aliveUnits.length === 0) return events;

  // Avoid infinite loop if every alive unit is petrified
  const canAnyGainCt = aliveUnits.some((u) => getCtMultiplier(u) > 0 || u.ct >= 100);
  if (!canAnyGainCt) return events;

  let safety = 0;
  while (safety++ < 250) {
    const ready = aliveUnits.filter((u) => u.ct >= 100).sort((a, b) => b.ct - a.ct);
    if (ready.length > 0) {
      const active = ready[0];
      active.ct -= 100;
      active.hasMoved = false;
      active.hasActed = false;
      state.activeUnitId = active.id;
      state.moveUndoSnapshot = null;

      // 倒數中的玩家單位每回合倒數 -1
      for (const u of state.units) {
        if (u.team === 'player' && !u.alive && (u.koCountdown ?? 0) > 0) {
          u.koCountdown = (u.koCountdown ?? 0) - 1;
          if (u.koCountdown <= 0) {
            u.koCountdown = undefined;
            events.push({ type: 'status', unitId: u.id, x: u.x, z: u.z, text: `${u.name} 結晶消散`, color: '#94a3b8' });
          }
        }
      }

      // Turn-start status ticks
      if (hasStatus(active, 'regen') && active.race !== 'automaton') {
        const healAmt = Math.round(active.stats.maxHp * 0.12);
        active.stats.hp = Math.min(active.stats.maxHp, active.stats.hp + healAmt);
        events.push({ type: 'heal', unitId: active.id, x: active.x, z: active.z, text: `+${healAmt} 再生`, color: '#10b981' });
      }
      if (hasStatus(active, 'poison')) {
        const dot = Math.max(6, Math.round(active.stats.maxHp * 0.12));
        active.stats.hp = Math.max(1, active.stats.hp - dot);
        events.push({ type: 'damage', unitId: active.id, x: active.x, z: active.z, text: `-${dot} 中毒`, color: '#a855f7' });
      }
      if (hasStatus(active, 'bleed')) {
        const dot = Math.max(5, Math.round(active.stats.maxHp * 0.1));
        active.stats.hp = Math.max(1, active.stats.hp - dot);
        events.push({ type: 'damage', unitId: active.id, x: active.x, z: active.z, text: `-${dot} 流血`, color: '#ef4444' });
      }
      if (hasStatus(active, 'performing')) {
        pulsePerforming(state, active, events);
      }

      const skippedBySleep = hasStatus(active, 'sleep');
      const skippedByPetrify = hasStatus(active, 'petrify');
      if (skippedBySleep || skippedByPetrify) {
        active.hasMoved = true;
        active.hasActed = true;
        events.push({
          type: 'status',
          unitId: active.id,
          x: active.x,
          z: active.z,
          text: skippedByPetrify ? '石化中...' : '睡眠中...',
          color: '#94a3b8',
        });
      } else if (hasStatus(active, 'immobilize')) {
        active.hasMoved = true;
      } else if (hasStatus(active, 'disable')) {
        active.hasActed = true;
      }

      // Countdown remaining turns & expire
      const remaining: typeof active.statuses = [];
      for (const st of active.statuses) {
        const nextTurns = st.turns - 1;
        if (nextTurns > 0) {
          remaining.push({ id: st.id, turns: nextTurns });
        } else {
          events.push({
            type: 'status',
            unitId: active.id,
            x: active.x,
            z: active.z,
            text: `${STATUS_DEFS[st.id].name}解除`,
            color: '#cbd5e1',
          });
        }
      }
      active.statuses = remaining;

      return events;
    }

    for (const u of aliveUnits) {
      u.ct += u.stats.spd * getCtMultiplier(u);
    }
  }
  return events;
}

export function previewAction(
  state: BattleState,
  attacker: UnitState,
  target: UnitState,
  skillId?: string
): AttackPreview {
  const atkTile = getTile(state.map, attacker.x, attacker.z);
  const tgtTile = getTile(state.map, target.x, target.z);
  const elev = getElevationMultiplier(atkTile?.height ?? 1, tgtTile?.height ?? 1);
  const facing = getFacingRelation(attacker.x, attacker.z, target.x, target.z, target.facing);

  if (!skillId) {
    const effectiveDef = hasStatus(target, 'bleed') ? target.stats.def * 0.85 : target.stats.def;
    const raw = attacker.stats.atk * 1.15 - effectiveDef * 0.45;
    const shieldMult = hasStatus(target, 'shield') ? 0.75 : 1;
    const petrifyMult = hasStatus(target, 'petrify') ? 0.5 : 1;
    const sleepMult = hasStatus(target, 'sleep') ? 1.25 : 1;
    const dmg = Math.max(
      4,
      Math.round(raw * elev.multiplier * facing.multiplier * shieldMult * petrifyMult * sleepMult)
    );
    const wpn = attacker.weaponId ? WEAPONS[attacker.weaponId] : undefined;
    const isMelee = !wpn || wpn.rangeMax <= 1;
    const assistAlly = findAssistAlly(state, attacker, target);
    const assistBonusDamage = assistAlly ? Math.max(3, Math.round(dmg * 0.25)) : 0;
    return {
      expectedAmount: dmg + assistBonusDamage,
      isHeal: false,
      isBlocked: false,
      elevationDiff: elev.diff,
      elevationLabel: elev.label,
      facingRelation: facing.relation,
      facingLabel: facing.label,
      hitChance: hasStatus(attacker, 'blind') ? 50 : 100,
      counterWarning: isMelee && target.reactionSkillId === 'rx_counter' && !hasStatus(target, 'disable'),
      assistAllyId: assistAlly?.id,
      assistAllyName: assistAlly?.name,
      assistBonusDamage: assistBonusDamage > 0 ? assistBonusDamage : undefined,
    };
  }

  const skill = SKILLS[skillId];
  const statusPreview = skill.statusEffect
    ? {
        status: skill.statusEffect,
        chance: skill.statusChance ?? 1.0,
        immune: RACES[target.race].immuneStatuses.includes(skill.statusEffect),
      }
    : undefined;

  if (skill.damageType === 'heal') {
    if (target.race === 'automaton' && !skill.curesDebuffs) {
      return {
        expectedAmount: 0,
        isHeal: true,
        isBlocked: true,
        blockReason: '機晶族無法透過一般治療術恢復（需修復術或修復核心）',
        elevationDiff: elev.diff,
        elevationLabel: elev.label,
        facingRelation: facing.relation,
        facingLabel: '友軍支援',
        statusPreview,
      };
    }
    const heal =
      target.race === 'automaton'
        ? 0
        : Math.max(12, Math.round(attacker.stats.mag * skill.power * 1.4));
    return {
      expectedAmount: heal,
      isHeal: true,
      isBlocked: false,
      elevationDiff: elev.diff,
      elevationLabel: elev.label,
      facingRelation: facing.relation,
      facingLabel: skill.curesDebuffs ? '淨化與治療' : '友軍治療',
      statusPreview,
    };
  }

  if (skill.damageType === 'repair') {
    const heal = Math.max(
      15,
      Math.round(attacker.stats.mag * skill.power * (target.race === 'automaton' ? 1.6 : 1.0))
    );
    return {
      expectedAmount: heal,
      isHeal: true,
      isBlocked: false,
      elevationDiff: elev.diff,
      elevationLabel: elev.label,
      facingRelation: facing.relation,
      facingLabel: target.race === 'automaton' ? '機晶修復' : '護盾脈衝',
      statusPreview,
    };
  }

  if (skill.damageType === 'buff' || skill.damageType === 'debuff') {
    return {
      expectedAmount: 0,
      isHeal: skill.damageType === 'buff',
      isBlocked: false,
      elevationDiff: elev.diff,
      elevationLabel: elev.label,
      facingRelation: facing.relation,
      facingLabel: skill.damageType === 'buff' ? '狀態增益' : '異常狀態',
      statusPreview,
    };
  }

  const isPhys = skill.damageType === 'physical';
  // 5 Core Stats: ATK scales both physical skills and contributes 35% resonance to magical skills
  const off = isPhys ? attacker.stats.atk : attacker.stats.mag + attacker.stats.atk * 0.35;
  const baseDef = isPhys ? target.stats.def : target.stats.mdef;
  const def = isPhys && hasStatus(target, 'bleed') ? baseDef * 0.85 : baseDef;
  const thiefBackBonus = attacker.job === 'thief' && facing.relation === 'back' ? 1.18 : 1.0;
  const shieldMult = hasStatus(target, 'shield') ? 0.75 : 1;
  const petrifyMult = hasStatus(target, 'petrify') ? 0.5 : 1;
  const sleepMult = isPhys && hasStatus(target, 'sleep') ? 1.25 : 1;
  const wInfo = getWeatherTacticalInfo(state.weather);
  const elem =
    skill.element ??
    (/fire|flame|sun|meteor|火|炎|焰|焚/.test(`${skill.id}${skill.name}`)
      ? 'fire'
      : /thunder|bolt|ramuh|spark|lightning|雷|電|閃/.test(`${skill.id}${skill.name}`)
      ? 'lightning'
      : /ice|frost|snow|blizzard|冰|霜|雪|寒/.test(`${skill.id}${skill.name}`)
      ? 'ice'
      : /holy|light|sacred|judgment|聖|光|審判/.test(`${skill.id}${skill.name}`)
      ? 'holy'
      : undefined);
  let weatherMult = 1.0;
  let weatherLabel: string | undefined;
  if (elem === 'fire' && wInfo.fireMult !== 1.0) {
    weatherMult = wInfo.fireMult;
    weatherLabel = `${wInfo.label} 火${weatherMult > 1 ? '+' : ''}${Math.round((weatherMult - 1) * 100)}%`;
  } else if (elem === 'lightning' && wInfo.lightningMult !== 1.0) {
    weatherMult = wInfo.lightningMult;
    weatherLabel = `${wInfo.label} 雷+${Math.round((weatherMult - 1) * 100)}%`;
  } else if (elem === 'ice' && wInfo.iceMult !== 1.0) {
    weatherMult = wInfo.iceMult;
    weatherLabel = `${wInfo.label} 冰+${Math.round((weatherMult - 1) * 100)}%`;
  } else if (elem === 'holy' && wInfo.holyMult !== 1.0) {
    weatherMult = wInfo.holyMult;
    weatherLabel = `${wInfo.label} 聖+${Math.round((weatherMult - 1) * 100)}%`;
  }

  const raw = off * skill.power * 1.15 - def * 0.42;
  const dmg = Math.max(
    6,
    Math.round(
      raw *
        elev.multiplier *
        facing.multiplier *
        thiefBackBonus *
        shieldMult *
        petrifyMult *
        sleepMult *
        weatherMult
    )
  );

  return {
    expectedAmount: dmg,
    isHeal: false,
    isBlocked: false,
    elevationDiff: elev.diff,
    elevationLabel: elev.label,
    facingRelation: facing.relation,
    facingLabel: facing.label,
    weatherLabel,
    weatherMultiplier: weatherMult,
    hitChance: isPhys && hasStatus(attacker, 'blind') ? 50 : 100,
    counterWarning:
      isPhys && skill.rangeMax <= 1 && target.reactionSkillId === 'rx_counter' && !hasStatus(target, 'disable'),
    statusPreview,
  };
}

function recordDamageContribution(target: UnitState, attacker: UnitState, dmg: number): void {
  if (attacker.team !== 'player' || target.team !== 'enemy' || dmg <= 0) return;
  if (!target.damageContributors) target.damageContributors = {};
  target.damageContributors[attacker.id] = (target.damageContributors[attacker.id] ?? 0) + dmg;
}

function grantUnitExp(unit: UnitState, amount: number, events: GameEvent[]): void {
  if (unit.team !== 'player' || !unit.alive || amount <= 0) return;
  const finalAmount = unit.passiveSkillId === 'pas_exp_up' ? Math.round(amount * 1.3) : amount;
  unit.exp += finalAmount;
  events.push({
    type: 'status',
    unitId: unit.id,
    x: unit.x,
    z: unit.z,
    text: `+${finalAmount} EXP`,
    color: '#93c5fd',
  });

  let leveledUp = false;
  while (unit.exp >= unit.nextLevelExp) {
    unit.exp -= unit.nextLevelExp;
    unit.level += 1;
    unit.nextLevelExp = 100 + (unit.level - 1) * 35;
    leveledUp = true;
  }

  if (leveledUp) {
    const hpRatio = unit.stats.hp / Math.max(1, unit.stats.maxHp);
    const mpRatio = unit.stats.mp / Math.max(1, unit.stats.maxMp);
    unit.stats = computeUnitStats(
      unit.race,
      unit.job,
      unit.weaponId,
      unit.armorId,
      { hpRatio, mpRatio },
      unit.level,
      unit.passiveSkillId
    );
    events.push({
      type: 'skill_mastered',
      unitId: unit.id,
      x: unit.x,
      z: unit.z,
      text: `LEVEL UP! Lv.${unit.level}`,
      color: '#fde047',
    });
  }
}

function awardExpAndDrops(
  state: BattleState,
  killer: UnitState,
  target: UnitState,
  events: GameEvent[]
): void {
  if (target.team !== 'enemy') return;
  const spawn = state.map.enemies.find((e) => e.id === target.id);
  const expReward = spawn?.expReward ?? 80;

  // Damage-share (40%) + Last-Hit (60%) EXP
  const contributors = target.damageContributors ?? {};
  const validEntries = Object.entries(contributors)
    .map(([uid, dmg]) => ({
      unit: state.units.find((u) => u.id === uid && u.team === 'player' && u.alive),
      dmg,
    }))
    .filter((e): e is { unit: UnitState; dmg: number } => Boolean(e.unit && e.dmg > 0));

  const totalDamage = validEntries.reduce((sum, e) => sum + e.dmg, 0);
  const expByUnit = new Map<string, number>();

  if (killer.team === 'player' && killer.alive) {
    const lastHitExp = Math.round(expReward * 0.6);
    expByUnit.set(killer.id, (expByUnit.get(killer.id) ?? 0) + lastHitExp);
  }

  if (totalDamage > 0) {
    const sharePool = expReward * 0.4;
    for (const entry of validEntries) {
      const share = Math.round(sharePool * (entry.dmg / totalDamage));
      expByUnit.set(entry.unit.id, (expByUnit.get(entry.unit.id) ?? 0) + share);
    }
  } else if (killer.team === 'player' && killer.alive) {
    expByUnit.set(killer.id, expReward);
  }

  for (const [uid, exp] of expByUnit.entries()) {
    const u = state.units.find((x) => x.id === uid);
    if (u) grantUnitExp(u, exp, events);
  }

  // Immediate Gold & Loot Drops
  const goldGain = spawn?.goldReward ?? 45;
  state.gold += goldGain;
  events.push({
    type: 'status',
    x: target.x,
    z: target.z,
    text: `+${goldGain} G`,
    color: '#fbbf24',
  });

  if (spawn?.dropItems) {
    for (const drop of spawn.dropItems) {
      state.inventory[drop.itemId] = (state.inventory[drop.itemId] ?? 0) + drop.qty;
      const itemName = ITEMS[drop.itemId]?.name ?? drop.itemId;
      events.push({
        type: 'status',
        x: target.x,
        z: target.z,
        text: `獲得戰利品：${itemName}×${drop.qty}`,
        color: '#fde047',
      });
    }
  }
  if (spawn?.dropWeaponId && !state.ownedWeapons.includes(spawn.dropWeaponId)) {
    state.ownedWeapons.push(spawn.dropWeaponId);
    const wName = WEAPONS[spawn.dropWeaponId]?.name ?? spawn.dropWeaponId;
    events.push({
      type: 'status',
      x: target.x,
      z: target.z,
      text: `獲得武器：${wName}！`,
      color: '#f59e0b',
    });
  }
  if (spawn?.dropArmorId && !state.ownedArmors.includes(spawn.dropArmorId)) {
    state.ownedArmors.push(spawn.dropArmorId);
    const aName = ARMORS[spawn.dropArmorId]?.name ?? spawn.dropArmorId;
    events.push({
      type: 'status',
      x: target.x,
      z: target.z,
      text: `獲得防具：${aName}！`,
      color: '#38bdf8',
    });
  }
}

function handleUnitZeroHp(
  state: BattleState,
  target: UnitState,
  attacker: UnitState,
  events: GameEvent[]
): void {
  target.alive = false;
  if (target.team === 'player') {
    target.koCountdown = 3;
    events.push({
      type: 'defeat',
      unitId: target.id,
      x: target.x,
      z: target.z,
      text: `${target.name} 倒下（倒數3回合）`,
      color: '#e53e3e',
    });
  } else {
    events.push({
      type: 'defeat',
      unitId: target.id,
      x: target.x,
      z: target.z,
      text: `${target.name} 倒下！`,
      color: '#e53e3e',
    });
    awardExpAndDrops(state, attacker, target, events);
  }
}

function applyDamageWithReactions(
  state: BattleState,
  attacker: UnitState,
  target: UnitState,
  rawDmg: number,
  isMelee: boolean,
  events: GameEvent[],
  labelSuffix = ''
): number {
  let finalDmg = rawDmg;

  // Reaction: MP Shield
  if (target.reactionSkillId === 'rx_mp_shield' && target.stats.mp > 0 && finalDmg > 0) {
    const maxAbsorb = Math.round(finalDmg * 0.35);
    const mpNeeded = Math.ceil(maxAbsorb / 2);
    const mpUsed = Math.min(target.stats.mp, mpNeeded);
    const absorbed = Math.min(finalDmg - 1, mpUsed * 2);
    if (absorbed > 0) {
      target.stats.mp -= mpUsed;
      finalDmg -= absorbed;
      events.push({
        type: 'status',
        unitId: target.id,
        x: target.x,
        z: target.z,
        text: `魔盾吸收 -${absorbed}`,
        color: '#60a5fa',
      });
    }
  }

  target.stats.hp = Math.max(0, target.stats.hp - finalDmg);
  recordDamageContribution(target, attacker, finalDmg);

  events.push({
    type: 'damage',
    unitId: target.id,
    x: target.x,
    z: target.z,
    text: `-${finalDmg}${labelSuffix}`,
    color: labelSuffix.includes('背刺') ? '#f6e05e' : '#fc8181',
  });

  if (target.stats.hp <= 0) {
    handleUnitZeroHp(state, target, attacker, events);
    return finalDmg;
  }

  // Trigger living target reactions
  if (target.reactionSkillId === 'rx_counter' && isMelee && attacker.alive && manhattan(target, attacker) <= 1) {
    const counterDmg = Math.max(4, Math.round(target.stats.atk * 0.65));
    attacker.stats.hp = Math.max(0, attacker.stats.hp - counterDmg);
    events.push({
      type: 'damage',
      unitId: attacker.id,
      x: attacker.x,
      z: attacker.z,
      text: `反擊 -${counterDmg}`,
      color: '#f59e0b',
    });
    if (attacker.stats.hp <= 0) {
      handleUnitZeroHp(state, attacker, target, events);
    }
  } else if (target.reactionSkillId === 'rx_auto_potion' && target.stats.hp < target.stats.maxHp * 0.5) {
    const potId = target.race === 'automaton' ? 'itm_repair_core' : 'itm_hp_potion';
    if ((state.inventory[potId] ?? 0) > 0) {
      state.inventory[potId] -= 1;
      const healAmt = ITEMS[potId]?.power ?? 80;
      target.stats.hp = Math.min(target.stats.maxHp, target.stats.hp + healAmt);
      events.push({
        type: 'heal',
        unitId: target.id,
        x: target.x,
        z: target.z,
        text: `自動喝水 +${healAmt}`,
        color: '#4ade80',
      });
    }
  } else if (target.reactionSkillId === 'rx_astral_pulse') {
    const adjEnemies = state.units.filter(
      (u) => u.alive && u.team !== target.team && manhattan(target, u) <= 1
    );
    for (const opp of adjEnemies) {
      opp.stats.hp = Math.max(0, opp.stats.hp - 18);
      events.push({
        type: 'damage',
        unitId: opp.id,
        x: opp.x,
        z: opp.z,
        text: `回震 -18`,
        color: '#a855f7',
      });
      if (opp.stats.hp <= 0) {
        handleUnitZeroHp(state, opp, target, events);
      }
    }
  }

  return finalDmg;
}

function checkMidBattleDialogue(state: BattleState, events: GameEvent[]): void {
  const mb = state.map.midBattleDialogue;
  if (!mb || state.triggeredMidDialogues.includes(state.map.id)) return;
  const bossId = state.map.enemies[0]?.id;
  const boss = state.units.find((u) => u.id === bossId && u.alive);
  if (!boss) return;
  if (boss.stats.hp / Math.max(1, boss.stats.maxHp) <= mb.triggerHpPct) {
    state.triggeredMidDialogues.push(state.map.id);
    events.push({ type: 'phase_change', text: 'MID_BATTLE_DIALOGUE' });
  }
}

export function executeMove(state: BattleState, unitId: string, toX: number, toZ: number): void {
  const unit = state.units.find((u) => u.id === unitId);
  if (!unit || !unit.alive || unit.hasMoved || !canUnitMove(unit)) return;
  state.moveUndoSnapshot = {
    unitId: unit.id,
    x: unit.x,
    z: unit.z,
    facing: unit.facing,
  };
  unit.facing = computeFacingToward(unit.x, unit.z, toX, toZ, unit.facing);
  unit.x = toX;
  unit.z = toZ;
  unit.hasMoved = true;
}

export function executeBasicAttack(state: BattleState, attackerId: string, targetX: number, targetZ: number): GameEvent[] {
  const events: GameEvent[] = [];
  const attacker = state.units.find((u) => u.id === attackerId);
  const target = getUnitAt(state.units, targetX, targetZ);
  const barrelHit = state.mapObjects?.some(
    (o) => !o.triggered && o.kind === 'barrel' && o.x === targetX && o.z === targetZ
  );
  if (!attacker || (!target && !barrelHit) || attacker.hasActed || !canUnitAct(attacker)) return events;

  attacker.facing = computeFacingToward(attacker.x, attacker.z, targetX, targetZ, attacker.facing);
  attacker.hasActed = true;
  state.moveUndoSnapshot = null;

  if (!target && barrelHit) {
    detonateBarrelAt(state, attacker, targetX, targetZ, events);
    checkMidBattleDialogue(state, events);
    checkBattleEnd(state, events);
    appendBattleLog(state, events);
    return events;
  }
  if (!target) return events;

  if (hasStatus(attacker, 'blind') && Math.random() < 0.5) {
    events.push({
      type: 'miss',
      unitId: target.id,
      x: target.x,
      z: target.z,
      text: '致盲 MISS',
      color: '#94a3b8',
    });
    return events;
  }

  const preview = previewAction(state, attacker, target);
  const wpn = attacker.weaponId ? WEAPONS[attacker.weaponId] : undefined;
  const isMelee = !wpn || wpn.rangeMax <= 1;
  const assistAlly = preview.assistAllyId
    ? state.units.find((u) => u.id === preview.assistAllyId && u.alive)
    : undefined;
  const baseDmg = Math.max(1, preview.expectedAmount - (preview.assistBonusDamage ?? 0));
  applyDamageWithReactions(
    state,
    attacker,
    target,
    baseDmg,
    isMelee,
    events,
    preview.facingRelation === 'back' ? ' 背刺!' : ''
  );

  // Chain Assist follow-up strike from adjacent ally!
  if (assistAlly && target.alive && preview.assistBonusDamage && preview.assistBonusDamage > 0) {
    assistAlly.facing = computeFacingToward(assistAlly.x, assistAlly.z, target.x, target.z, assistAlly.facing);
    events.push({
      type: 'status',
      unitId: target.id,
      assistUnitId: assistAlly.id,
      x: target.x,
      z: target.z,
      text: `🤝 連攜合擊 (${assistAlly.name})!`,
      color: '#fde047',
    });
    applyDamageWithReactions(state, assistAlly, target, preview.assistBonusDamage, false, events, ' 合擊!');
    grantJobJp(state, assistAlly, 20, events);
    grantUnitExp(assistAlly, 15, events);
  }

  if (target.alive) {
    if (removeStatus(target, 'sleep')) {
      events.push({ type: 'status', unitId: target.id, x: target.x, z: target.z, text: '驚醒！', color: '#fde047' });
    }
    if (removeStatus(target, 'charm')) {
      events.push({ type: 'status', unitId: target.id, x: target.x, z: target.z, text: '清醒！', color: '#60a5fa' });
    }
  }

  grantJobJp(state, attacker, !target.alive ? 80 : 50, events);
  checkMidBattleDialogue(state, events);
  checkBattleEnd(state, events);
  appendBattleLog(state, events);
  return events;
}

export function executeSkill(
  state: BattleState,
  casterId: string,
  skillId: string,
  centerX: number,
  centerZ: number
): GameEvent[] {
  const events: GameEvent[] = [];
  const caster = state.units.find((u) => u.id === casterId);
  const skill = SKILLS[skillId];
  if (!caster || !skill) return events;
  const mpCost = getEffectiveMpCost(caster, skill);
  if (caster.hasActed || caster.stats.mp < mpCost || !canUnitCastSkill(caster, skill)) {
    return events;
  }

  caster.stats.mp -= mpCost;
  caster.hasActed = true;
  state.moveUndoSnapshot = null;
  if (centerX !== caster.x || centerZ !== caster.z) {
    caster.facing = computeFacingToward(caster.x, caster.z, centerX, centerZ, caster.facing);
  }

  const isCharmed = hasStatus(caster, 'charm');
  const effectiveTeam = isCharmed ? (caster.team === 'player' ? 'enemy' : 'player') : caster.team;

  // 收集 AoE 範圍內的所有合法目標（若技能可復活，包含倒數中的友軍）
  const targets = state.units.filter((u) => {
    if (manhattan({ x: u.x, z: u.z }, { x: centerX, z: centerZ }) > skill.aoeRadius) return false;
    if (skill.revivesKo) {
      return u.team === effectiveTeam && ((!u.alive && (u.koCountdown ?? 0) > 0) || u.alive);
    }
    if (!u.alive) return false;
    if (skill.targetType === 'enemy') return u.team !== effectiveTeam;
    if (skill.targetType === 'ally') return u.team === effectiveTeam;
    return u.id === caster.id;
  });

  let validMasteryTrigger = false;
  const hitUnitIds = new Set<string>();

  if (skill.damageType === 'physical' || skill.damageType === 'magical') {
    const barrelsInAoe = (state.mapObjects ?? []).filter(
      (o) => !o.triggered && o.kind === 'barrel' && manhattan({ x: o.x, z: o.z }, { x: centerX, z: centerZ }) <= skill.aoeRadius
    );
    for (const b of barrelsInAoe) {
      if (detonateBarrelAt(state, caster, b.x, b.z, events)) {
        validMasteryTrigger = true;
      }
    }
  }

  for (const tgt of targets) {
    if (skill.revivesKo && !tgt.alive && (tgt.koCountdown ?? 0) > 0) {
      tgt.alive = true;
      tgt.koCountdown = undefined;
      const revHp = Math.max(1, Math.round(tgt.stats.maxHp * skill.power));
      tgt.stats.hp = revHp;
      validMasteryTrigger = true;
      events.push({ type: 'heal', unitId: tgt.id, x: tgt.x, z: tgt.z, text: `復活 +${revHp}`, color: '#fde047' });
      continue;
    }
    const preview = previewAction(state, caster, tgt, skillId);
    if (preview.isBlocked) {
      events.push({ type: 'miss', unitId: tgt.id, x: tgt.x, z: tgt.z, text: '無效 (機晶族)', color: '#a0aec0' });
      continue;
    }

    if (skill.damageType === 'physical' && hasStatus(caster, 'blind') && Math.random() < 0.5) {
      events.push({ type: 'miss', unitId: tgt.id, x: tgt.x, z: tgt.z, text: '致盲 MISS', color: '#94a3b8' });
      continue;
    }

    if (skill.damageType === 'buff' || preview.isHeal) {
      if (skill.curesDebuffs) {
        const cleared = clearDebuffs(tgt);
        if (cleared.length > 0) {
          validMasteryTrigger = true;
          events.push({ type: 'status', unitId: tgt.id, x: tgt.x, z: tgt.z, text: '淨化異常', color: '#34d399' });
        }
      }
      if (preview.expectedAmount > 0 && tgt.stats.hp < tgt.stats.maxHp) {
        const before = tgt.stats.hp;
        tgt.stats.hp = Math.min(tgt.stats.maxHp, tgt.stats.hp + preview.expectedAmount);
        const gained = tgt.stats.hp - before;
        if (gained > 0) validMasteryTrigger = true;
        events.push({ type: 'heal', unitId: tgt.id, x: tgt.x, z: tgt.z, text: `+${gained}`, color: '#68d391' });
      }
      if (skill.statusEffect === 'performing') {
        applyStatus(tgt, 'performing');
        validMasteryTrigger = true;
        events.push({ type: 'status', unitId: tgt.id, x: tgt.x, z: tgt.z, text: '♪ 演奏開始', color: '#eab308' });
        pulsePerforming(state, tgt, events);
      } else if (skill.statusEffect) {
        const res = applyStatus(tgt, skill.statusEffect);
        if (res.applied) {
          validMasteryTrigger = true;
          events.push({
            type: 'status',
            unitId: tgt.id,
            x: tgt.x,
            z: tgt.z,
            text: `+${STATUS_DEFS[skill.statusEffect].name}`,
            color: STATUS_DEFS[skill.statusEffect].colorHex,
          });
        }
      }
    } else if (skill.damageType === 'debuff') {
      if (skill.statusEffect) {
        const chance = skill.statusChance ?? 1.0;
        if (Math.random() <= chance) {
          const res = applyStatus(tgt, skill.statusEffect);
          if (res.immune) {
            events.push({ type: 'miss', unitId: tgt.id, x: tgt.x, z: tgt.z, text: '免疫！', color: '#94a3b8' });
          } else if (res.applied) {
            validMasteryTrigger = true;
            events.push({
              type: 'status',
              unitId: tgt.id,
              x: tgt.x,
              z: tgt.z,
              text: `+${STATUS_DEFS[skill.statusEffect].name}`,
              color: STATUS_DEFS[skill.statusEffect].colorHex,
            });
            if (res.brokePerforming) {
              events.push({ type: 'status', unitId: tgt.id, x: tgt.x, z: tgt.z, text: '演奏中斷！', color: '#f87171' });
            }
          }
        } else {
          events.push({ type: 'miss', unitId: tgt.id, x: tgt.x, z: tgt.z, text: 'MISS', color: '#94a3b8' });
        }
      }
    } else {
      hitUnitIds.add(tgt.id);
      validMasteryTrigger = true;
      const isMelee = skill.rangeMax <= 1 && skill.damageType === 'physical';
      applyDamageWithReactions(
        state,
        caster,
        tgt,
        preview.expectedAmount,
        isMelee,
        events,
        preview.facingRelation === 'back' ? ' 背刺!' : ''
      );

      if (tgt.alive) {
        if (skill.damageType === 'physical') {
          if (removeStatus(tgt, 'sleep')) {
            events.push({ type: 'status', unitId: tgt.id, x: tgt.x, z: tgt.z, text: '驚醒！', color: '#fde047' });
          }
          if (removeStatus(tgt, 'charm')) {
            events.push({ type: 'status', unitId: tgt.id, x: tgt.x, z: tgt.z, text: '清醒！', color: '#60a5fa' });
          }
        }
        if (skill.statusEffect) {
          const chance = skill.statusChance ?? 1.0;
          if (Math.random() <= chance) {
            const res = applyStatus(tgt, skill.statusEffect);
            if (res.applied) {
              events.push({
                type: 'status',
                unitId: tgt.id,
                x: tgt.x,
                z: tgt.z,
                text: `+${STATUS_DEFS[skill.statusEffect].name}`,
                color: STATUS_DEFS[skill.statusEffect].colorHex,
              });
              if (res.brokePerforming) {
                events.push({ type: 'status', unitId: tgt.id, x: tgt.x, z: tgt.z, text: '演奏中斷！', color: '#f87171' });
              }
            }
          }
        }

        // Knockback Wall-Slam
        if (skill.knockback) {
          const dx = Math.sign(tgt.x - caster.x);
          const dz = Math.sign(tgt.z - caster.z);
          if (dx !== 0 || dz !== 0) {
            const nx = tgt.x + dx;
            const nz = tgt.z + dz;
            const curTile = getTile(state.map, tgt.x, tgt.z);
            const nextTile = getTile(state.map, nx, nz);
            const occ = getUnitAt(state.units, nx, nz);
            if (
              !nextTile ||
              !nextTile.walkable ||
              (curTile && nextTile.height > curTile.height + 1) ||
              occ
            ) {
              const slamDmg = Math.max(8, Math.round(tgt.stats.maxHp * 0.15));
              tgt.stats.hp = Math.max(0, tgt.stats.hp - slamDmg);
              recordDamageContribution(tgt, caster, slamDmg);
              events.push({
                type: 'damage',
                unitId: tgt.id,
                x: tgt.x,
                z: tgt.z,
                text: `撞牆 -${slamDmg}`,
                color: '#f97316',
              });
              if (tgt.stats.hp <= 0) {
                handleUnitZeroHp(state, tgt, caster, events);
              }
            } else {
              tgt.x = nx;
              tgt.z = nz;
              events.push({ type: 'status', unitId: tgt.id, x: nx, z: nz, text: '擊退!', color: '#fbbf24' });
            }
          }
        }
      }

      // Water Electro-Conduction
      if (skill.element === 'lightning') {
        const tgtTile = getTile(state.map, tgt.x, tgt.z);
        if (tgtTile?.terrain === 'water') {
          const chainDmg = Math.max(5, Math.round(preview.expectedAmount * 0.5));
          const waterNeighbors = state.units.filter((u) => {
            if (!u.alive || hitUnitIds.has(u.id)) return false;
            if (manhattan({ x: u.x, z: u.z }, { x: tgt.x, z: tgt.z }) !== 1) return false;
            return getTile(state.map, u.x, u.z)?.terrain === 'water';
          });
          for (const wn of waterNeighbors) {
            hitUnitIds.add(wn.id);
            wn.stats.hp = Math.max(0, wn.stats.hp - chainDmg);
            recordDamageContribution(wn, caster, chainDmg);
            events.push({
              type: 'damage',
              unitId: wn.id,
              x: wn.x,
              z: wn.z,
              text: `水中感電 -${chainDmg}`,
              color: '#38bdf8',
            });
            if (wn.stats.hp <= 0) {
              handleUnitZeroHp(state, wn, caster, events);
            }
          }
        }
      }
    }
  }

  // 武器-技能熟練度結算（必須對合法目標產生實際效果才計次）
  if (validMasteryTrigger && caster.team === 'player') {
    const req = getMasteryRequiredCasts(caster.race, skillId);
    const alreadyMastered = caster.masteredSkills.includes(skillId);
    if (!alreadyMastered) {
      const nextCount = (caster.skillUsage[skillId] ?? 0) + 1;
      caster.skillUsage[skillId] = nextCount;
      if (nextCount >= req) {
        caster.masteredSkills.push(skillId);
        events.push({
          type: 'skill_mastered',
          unitId: caster.id,
          x: caster.x,
          z: caster.z,
          skillId,
          text: `★ 永久習得【${skill.name}】！`,
          color: '#f6e05e',
        });
      } else {
        events.push({
          type: 'mastery_progress',
          unitId: caster.id,
          x: caster.x,
          z: caster.z,
          skillId,
          text: `+1 熟練 (${nextCount}/${req})`,
          color: '#fbd38d',
        });
      }
    }
  }

  grantJobJp(state, caster, 80, events);
  checkMidBattleDialogue(state, events);
  checkBattleEnd(state, events);
  appendBattleLog(state, events);
  return events;
}

export function executeItem(
  state: BattleState,
  userId: string,
  itemId: string,
  targetX: number,
  targetZ: number
): GameEvent[] {
  const events: GameEvent[] = [];
  const user = state.units.find((u) => u.id === userId);
  const item = ITEMS[itemId];
  const target =
    item?.effectType === 'revive'
      ? state.units.find((u) => u.x === targetX && u.z === targetZ && !u.alive && (u.koCountdown ?? 0) > 0) ??
        getUnitAt(state.units, targetX, targetZ)
      : getUnitAt(state.units, targetX, targetZ);
  if (!user || !target || !item || user.hasActed || !canUnitAct(user) || (state.inventory[itemId] ?? 0) <= 0) return events;

  state.inventory[itemId] -= 1;
  user.hasActed = true;
  state.moveUndoSnapshot = null;

  if (item.effectType === 'revive') {
    if (!target.alive && (target.koCountdown ?? 0) > 0) {
      target.alive = true;
      target.koCountdown = undefined;
      const revHp = Math.max(1, Math.round((target.stats.maxHp * item.power) / 100));
      target.stats.hp = revHp;
      events.push({ type: 'heal', unitId: target.id, x: target.x, z: target.z, text: `復活 +${revHp}`, color: '#fde047' });
    } else {
      events.push({ type: 'miss', unitId: target.id, x: target.x, z: target.z, text: '目標未倒下', color: '#94a3b8' });
    }
  } else if (item.effectType === 'heal_hp') {
    if (target.race === 'automaton') {
      events.push({ type: 'miss', unitId: target.id, x: target.x, z: target.z, text: '機晶族無效！需修復核心', color: '#a0aec0' });
    } else {
      const before = target.stats.hp;
      target.stats.hp = Math.min(target.stats.maxHp, target.stats.hp + item.power);
      events.push({ type: 'heal', unitId: target.id, x: target.x, z: target.z, text: `+${target.stats.hp - before} HP`, color: '#68d391' });
    }
  } else if (item.effectType === 'heal_mp') {
    const before = target.stats.mp;
    target.stats.mp = Math.min(target.stats.maxMp, target.stats.mp + item.power);
    events.push({ type: 'heal', unitId: target.id, x: target.x, z: target.z, text: `+${target.stats.mp - before} MP`, color: '#63b3ed' });
  } else if (item.effectType === 'repair_automaton') {
    const amount = target.race === 'automaton' ? item.power : Math.round(item.power * 0.35);
    const before = target.stats.hp;
    target.stats.hp = Math.min(target.stats.maxHp, target.stats.hp + amount);
    events.push({
      type: 'heal',
      unitId: target.id,
      x: target.x,
      z: target.z,
      text: `+${target.stats.hp - before} 修復`,
      color: '#4fd1c5',
    });
  } else if (item.effectType === 'cure_status') {
    clearDebuffs(target);
    const before = target.stats.hp;
    target.stats.hp = Math.min(target.stats.maxHp, target.stats.hp + item.power);
    events.push({ type: 'heal', unitId: target.id, x: target.x, z: target.z, text: `淨化 +${target.stats.hp - before}`, color: '#68d391' });
  }

  grantJobJp(state, user, 50, events);
  appendBattleLog(state, events);
  return events;
}

export function endUnitTurn(state: BattleState, unitId: string, facing?: Facing): GameEvent[] {
  const unit = state.units.find((u) => u.id === unitId);
  if (unit && facing !== undefined) {
    unit.facing = facing;
  }
  state.moveUndoSnapshot = null;
  state.turnCount += 1;
  const events: GameEvent[] = [];
  checkBattleEnd(state, events);
  if (state.phase === 'battle') {
    events.push(...advanceTurn(state));
  }
  appendBattleLog(state, events);
  return events;
}

export function checkBattleEnd(state: BattleState, events: GameEvent[] = []): void {
  const anyPlayerAlive = state.units.some(
    (u) => u.team === 'player' && u.deployed !== false && u.alive
  );
  const anyEnemyAlive = state.units.some((u) => u.team === 'enemy' && u.alive);

  const vc = state.map.victoryCondition;
  let victory = !anyEnemyAlive;

  if (!victory && vc?.type === 'defeat_boss' && vc.bossId) {
    const boss = state.units.find((u) => u.id === vc.bossId);
    if (boss && !boss.alive) {
      victory = true;
    }
  } else if (!victory && vc?.type === 'survive' && vc.surviveTurns !== undefined) {
    if (state.turnCount >= vc.surviveTurns && anyPlayerAlive) {
      victory = true;
    }
  }

  if (victory) {
    state.phase = 'victory';
    if (state.isTrialMode) {
      state.trialFloor = (state.trialFloor ?? 1) + 1;
    } else if (!state.completedStages.includes(state.stageIndex)) {
      state.completedStages.push(state.stageIndex);
    }
    state.gold += state.map.goldReward ?? 180;
    // 發放戰利品
    for (const wId of state.map.rewardWeapons) {
      if (!state.ownedWeapons.includes(wId)) state.ownedWeapons.push(wId);
    }
    for (const [k, qty] of Object.entries(state.map.rewardItems)) {
      state.inventory[k] = (state.inventory[k] ?? 0) + qty;
    }
    events.push({ type: 'phase_change', text: '戰鬥勝利！' });
  } else if (!anyPlayerAlive) {
    state.phase = 'defeat';
    events.push({ type: 'phase_change', text: '全軍覆沒...' });
  }
}

export function startNewGame(): BattleState {
  return createInitialBattleState(0);
}

function buildSavePayload(state: BattleState, slotId = 0) {
  const players = state.units.filter((u) => u.team === 'player');
  const maxLevel = players.reduce((m, u) => Math.max(m, u.level), 1);
  const itemCount = Object.values(state.inventory).reduce((sum, q) => sum + Math.max(0, q), 0);
  const savedAt = new Date().toLocaleString('zh-TW', { hour12: false });
  const effectivePhase: BattlePhase = state.phase === 'title' ? 'prep' : state.phase;
  const summary: SaveSlotSummary = {
    slotId,
    savedAt,
    stageIndex: state.stageIndex,
    stageName: state.map.name,
    phase: effectivePhase,
    maxLevel,
    partyCount: players.length,
    itemCount,
  };

  return {
    summary,
    savedAtMs: Date.now(),
    stageIndex: state.stageIndex,
    phase: effectivePhase,
    completedStages: state.completedStages,
    recruitedIds: state.recruitedIds,
    triggeredMidDialogues: state.triggeredMidDialogues,
    battleLog: state.battleLog,
    gold: state.gold,
    inventory: state.inventory,
    ownedWeapons: state.ownedWeapons,
    ownedArmors: state.ownedArmors,
    players: players.map((u) => ({
      id: u.id,
      job: u.job,
      startingJob: u.startingJob,
      deployed: u.deployed,
      subJob: u.subJob,
      reactionSkillId: u.reactionSkillId,
      passiveSkillId: u.passiveSkillId,
      jobLevels: u.jobLevels,
      jobJp: u.jobJp,
      level: u.level,
      exp: u.exp,
      nextLevelExp: u.nextLevelExp,
      weaponId: u.weaponId,
      armorId: u.armorId,
      skillUsage: u.skillUsage,
      masteredSkills: u.masteredSkills,
    })),
  };
}

export function listSaveSlots(): Array<SaveSlotSummary | null> {
  const result: Array<SaveSlotSummary | null> = [];
  for (let i = 0; i < SAVE_SLOT_COUNT; i++) {
    if (typeof localStorage === 'undefined') {
      result.push(null);
      continue;
    }
    try {
      const raw = localStorage.getItem(`${SLOT_KEY_PREFIX}${i}`);
      if (!raw) {
        result.push(null);
        continue;
      }
      const data = JSON.parse(raw);
      if (data?.summary) {
        result.push(data.summary as SaveSlotSummary);
      } else {
        result.push(null);
      }
    } catch {
      result.push(null);
    }
  }
  return result;
}

export function saveToSlot(state: BattleState, slotId: number): SaveSlotSummary {
  const payload = buildSavePayload(state, slotId);
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(`${SLOT_KEY_PREFIX}${slotId}`, JSON.stringify(payload));
    } catch {
      // 忽略 private browsing 存檔限制
    }
  }
  return payload.summary;
}

export function getLatestSaveSlotId(): number | null {
  if (typeof localStorage === 'undefined') return null;
  let bestSlot: number | null = null;
  let bestTime = -1;
  for (let i = 0; i < SAVE_SLOT_COUNT; i++) {
    try {
      const raw = localStorage.getItem(`${SLOT_KEY_PREFIX}${i}`);
      if (!raw) continue;
      const data = JSON.parse(raw);
      const ts =
        typeof data.savedAtMs === 'number'
          ? data.savedAtMs
          : Date.parse(data?.summary?.savedAt ?? '') || i + 1;
      if (ts > bestTime) {
        bestTime = ts;
        bestSlot = i;
      }
    } catch {
      // ignore
    }
  }
  return bestSlot;
}

export function loadFromSlot(slotId: number): BattleState | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(`${SLOT_KEY_PREFIX}${slotId}`);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (typeof data.stageIndex !== 'number') return null;

    const base = createInitialBattleState(data.stageIndex);
    const next = loadStageIntoState(base, data.stageIndex);
    next.phase = data.phase && data.phase !== 'title' ? (data.phase as BattlePhase) : 'prep';
    if (next.phase === 'battle' || next.phase === 'victory' || next.phase === 'defeat') {
      next.phase = 'prep';
    }
    next.completedStages = Array.isArray(data.completedStages) ? data.completedStages : [];
    next.recruitedIds = Array.isArray(data.recruitedIds) ? data.recruitedIds : [];
    next.triggeredMidDialogues = Array.isArray(data.triggeredMidDialogues) ? data.triggeredMidDialogues : [];
    next.battleLog = Array.isArray(data.battleLog) ? data.battleLog : [];
    for (const rId of next.recruitedIds) {
      if (!next.units.some((u) => u.id === rId)) {
        const def = TAVERN_RECRUITS.find((r) => r.id === rId);
        if (def) {
          next.units.push({
            id: def.id,
            name: def.name,
            team: 'player',
            race: def.race,
            subRace: def.subRace,
            job: def.startingJob,
            startingJob: def.startingJob,
            jobLevels: { [def.startingJob]: 1 },
            jobJp: { [def.startingJob]: 0 },
            level: 1,
            exp: 0,
            nextLevelExp: 100,
            x: 0,
            z: 0,
            facing: 0,
            canFly: canUnitFly(def.race, def.subRace, ''),
            stats: computeUnitStats(def.race, def.startingJob, '', '', undefined, 1),
            weaponId: '',
            armorId: '',
            skillUsage: {},
            masteredSkills: [],
            statuses: [],
            ct: 0,
            hasMoved: false,
            hasActed: false,
            alive: true,
          });
        }
      }
    }
    next.gold = typeof data.gold === 'number' ? data.gold : 0;
    next.inventory = data.inventory ?? {};
    next.ownedWeapons = data.ownedWeapons ?? [];
    next.ownedArmors = data.ownedArmors ?? [];

    const savedPlayers: Array<Record<string, unknown>> = data.players ?? [];
    for (const sp of savedPlayers) {
      const unit = next.units.find((u) => u.id === sp.id);
      if (!unit) continue;
      unit.job = (sp.job as JobId) ?? unit.job;
      unit.startingJob = (sp.startingJob as JobId) ?? unit.startingJob;
      unit.deployed = typeof sp.deployed === 'boolean' ? sp.deployed : unit.deployed;
      unit.subJob = (sp.subJob as JobId | undefined) ?? undefined;
      unit.reactionSkillId = (sp.reactionSkillId as string | undefined) ?? undefined;
      unit.passiveSkillId = (sp.passiveSkillId as string | undefined) ?? undefined;
      unit.jobLevels = (sp.jobLevels as Partial<Record<JobId, number>>) ?? { [unit.job]: 1 };
      unit.jobJp = (sp.jobJp as Partial<Record<JobId, number>>) ?? { [unit.job]: 0 };
      unit.level = typeof sp.level === 'number' ? sp.level : 1;
      unit.exp = typeof sp.exp === 'number' ? sp.exp : 0;
      unit.nextLevelExp = typeof sp.nextLevelExp === 'number' ? sp.nextLevelExp : 100 + (unit.level - 1) * 35;
      unit.weaponId = typeof sp.weaponId === 'string' ? sp.weaponId : '';
      unit.armorId = typeof sp.armorId === 'string' ? sp.armorId : '';
      unit.skillUsage = (sp.skillUsage as Record<string, number>) ?? {};
      unit.masteredSkills = (sp.masteredSkills as string[]) ?? [];
      unit.canFly = canUnitFly(unit.race, unit.subRace, unit.armorId);
      unit.stats = computeUnitStats(unit.race, unit.job, unit.weaponId, unit.armorId, undefined, unit.level, unit.passiveSkillId);
    }
    return next;
  } catch {
    return null;
  }
}

export function deleteSaveSlot(slotId: number): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(`${SLOT_KEY_PREFIX}${slotId}`);
  } catch {
    // ignore
  }
}

export function saveGame(state: BattleState): void {
  if (typeof localStorage === 'undefined') return;
  try {
    const payload = buildSavePayload(state, 0);
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch {
    // 忽略 private browsing 存檔限制
  }
}

export function loadSavedProgress(state: BattleState): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (typeof data.stageIndex !== 'number') return false;

    const next = loadStageIntoState(state, data.stageIndex);
    state.stageIndex = next.stageIndex;
    state.map = next.map;
    state.phase = next.phase;
    state.completedStages = Array.isArray(data.completedStages) ? data.completedStages : [];
    state.gold = typeof data.gold === 'number' ? data.gold : 0;
    state.inventory = data.inventory ?? state.inventory;
    state.ownedWeapons = data.ownedWeapons ?? state.ownedWeapons;
    state.ownedArmors = data.ownedArmors ?? state.ownedArmors;

    const savedPlayers: Array<Record<string, unknown>> = data.players ?? [];
    for (const sp of savedPlayers) {
      const unit = next.units.find((u) => u.id === sp.id);
      if (!unit) continue;
      unit.job = (sp.job as JobId) ?? unit.job;
      unit.startingJob = (sp.startingJob as JobId) ?? unit.startingJob;
      unit.jobLevels = (sp.jobLevels as Partial<Record<JobId, number>>) ?? { [unit.job]: 1 };
      unit.jobJp = (sp.jobJp as Partial<Record<JobId, number>>) ?? { [unit.job]: 0 };
      unit.level = typeof sp.level === 'number' ? sp.level : 1;
      unit.exp = typeof sp.exp === 'number' ? sp.exp : 0;
      unit.nextLevelExp = typeof sp.nextLevelExp === 'number' ? sp.nextLevelExp : 100 + (unit.level - 1) * 35;
      unit.weaponId = (sp.weaponId as string) ?? unit.weaponId;
      unit.armorId = (sp.armorId as string) ?? unit.armorId;
      unit.skillUsage = (sp.skillUsage as Record<string, number>) ?? {};
      unit.masteredSkills = (sp.masteredSkills as string[]) ?? [];
      unit.canFly = canUnitFly(unit.race, unit.subRace, unit.armorId);
      unit.stats = computeUnitStats(unit.race, unit.job, unit.weaponId, unit.armorId, undefined, unit.level);
    }
    state.units = next.units;
    return true;
  } catch {
    return false;
  }
}
