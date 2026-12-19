export type RaceId = 'human' | 'elf' | 'beastfolk' | 'automaton';
export type BeastSubRace = 'dragonkin' | 'avian';

export type EnemyVisualKind =
  | 'imperial_knight'
  | 'imperial_archer'
  | 'shadow_rogue'
  | 'cult_mage'
  | 'crystal_golem'
  | 'void_illusionist';

export type JobId =
  | 'swordsman'
  | 'mage'
  | 'monk'
  | 'hunter'
  | 'thief'
  | 'bard'
  | 'illusionist'
  | 'summoner'
  | 'knight'
  | 'alchemist'
  | 'paladin'
  | 'spellblade'
  | 'tactician'
  | 'wind_dancer'
  | 'druid'
  | 'astral_sage'
  | 'berserker'
  | 'dragon_lancer'
  | 'sky_raider'
  | 'aether_gunner'
  | 'runic_sentinel'
  | 'chrono_core';

/** 0: North (-Z), 1: East (+X), 2: South (+Z), 3: West (-X) */
export type Facing = 0 | 1 | 2 | 3;

export type TerrainType =
  | 'grass'
  | 'stone'
  | 'roof'
  | 'crystal'
  | 'bridge'
  | 'water'
  | 'chasm'
  | 'wall';

export type WeaponType =
  | 'sword'
  | 'staff'
  | 'fist'
  | 'bow'
  | 'dagger'
  | 'harp'
  | 'rapier'
  | 'orb';

export type StatusEffect =
  | 'poison'
  | 'bleed'
  | 'sleep'
  | 'silence'
  | 'blind'
  | 'slow'
  | 'immobilize'
  | 'disable'
  | 'petrify'
  | 'charm'
  | 'haste'
  | 'regen'
  | 'shield'
  | 'performing';

export interface ActiveStatus {
  id: StatusEffect;
  turns: number;
}

export interface StatusDef {
  id: StatusEffect;
  name: string;
  shortName: string;
  category: 'buff' | 'debuff' | 'special';
  defaultTurns: number;
  colorHex: string;
  description: string;
}

export interface RaceDef {
  id: RaceId;
  name: string;
  description: string;
  masteryDiscount: number; // e.g., 0.2 for human (3 -> 2 casts)
  defaultFly: boolean;
  immuneStatuses: StatusEffect[];
  statBonus: {
    hp: number;
    mp: number;
    atk: number;
    mag: number;
    def: number;
    mdef: number;
    spd: number;
    move: number;
    jump: number;
  };
}

export interface JobSkillUnlock {
  level: number;
  skillId: string;
}

export interface JobDef {
  id: JobId;
  name: string;
  role: string;
  description: string;
  allowedWeapons: WeaponType[];
  baseStats: {
    hp: number;
    mp: number;
    atk: number;
    mag: number;
    def: number;
    mdef: number;
    spd: number;
    move: number;
    jump: number;
  };
  innateSkillId: string;
  jobSkills: JobSkillUnlock[];
  exclusiveRace?: RaceId;
  tier: 1 | 2 | 3;
  prereqJobs: Array<{ jobId: JobId; level: number }>;
  prereqStage?: number;
  prereqDesc: string;
  treeCol: number;
  treeRow: number;
}

export interface RaceJobNode {
  jobId: JobId;
  tier: 1 | 2 | 3;
  prereqJobs: Array<{ jobId: JobId; level: number }>;
  prereqStage?: number;
  prereqDesc: string;
  col: number;
  row: number;
}

export interface WorldMapNode {
  id: string;
  name: string;
  subtitle: string;
  kind: 'main' | 'side' | 'tavern' | 'trial';
  stageIndex?: number;
  xPct: number;
  yPct: number;
  requiresStages: number[];
  connectedTo: string[];
}

export interface ShopEntry {
  kind: 'weapon' | 'armor' | 'item';
  id: string;
  price: number;
}

export interface WeaponDef {
  id: string;
  name: string;
  description: string;
  weaponType: WeaponType;
  atk: number;
  mag: number;
  rangeMin: number;
  rangeMax: number;
  vRange: number;
  allowedJobs: JobId[];
  /** Equipping this weapon on different jobs unlocks different job-specific skills */
  jobSkillMap: Partial<Record<JobId, string>>;
  defaultSkillId?: string;
  colorHex: number;
}

export interface ArmorDef {
  id: string;
  name: string;
  description: string;
  def: number;
  mdef: number;
  hpBonus: number;
  mpBonus: number;
  moveBonus: number;
  jumpBonus: number;
  grantsFly?: boolean;
  armorSkillId: string;
}

export interface ItemDef {
  id: string;
  name: string;
  description: string;
  effectType: 'heal_hp' | 'heal_mp' | 'repair_automaton' | 'cure_status' | 'revive';
  power: number;
  range: number;
}

export interface ReactionSkillDef {
  id: string;
  name: string;
  description: string;
}

export interface PassiveSkillDef {
  id: string;
  name: string;
  description: string;
}

export interface RecruitDef {
  id: string;
  name: string;
  race: RaceId;
  subRace?: BeastSubRace;
  startingJob: JobId;
  cost: number;
  bio: string;
}

export interface MidBattleDialogue {
  triggerHpPct: number;
  lines: DialogueLine[];
}

export interface SkillDef {
  id: string;
  name: string;
  description: string;
  mpCost: number;
  power: number;
  damageType: 'physical' | 'magical' | 'heal' | 'repair' | 'buff' | 'debuff';
  targetType: 'enemy' | 'ally' | 'self';
  rangeMin: number;
  rangeMax: number;
  vRange: number;
  aoeRadius: number;
  heightRangeBonus: boolean;
  masteryBaseCasts: number;
  statusEffect?: StatusEffect;
  statusChance?: number;
  curesDebuffs?: boolean;
  element?: 'fire' | 'lightning' | 'ice' | 'holy' | 'dark';
  knockback?: boolean;
  revivesKo?: boolean;
}

export interface UnitStats {
  maxHp: number;
  hp: number;
  maxMp: number;
  mp: number;
  atk: number;
  mag: number;
  def: number;
  mdef: number;
  spd: number;
  move: number;
  jump: number;
}

export interface UnitState {
  id: string;
  name: string;
  team: 'player' | 'enemy';
  race: RaceId;
  subRace?: BeastSubRace;
  job: JobId;
  startingJob: JobId;
  subJob?: JobId;
  reactionSkillId?: string;
  passiveSkillId?: string;
  koCountdown?: number;
  deployed?: boolean;
  jobLevels: Partial<Record<JobId, number>>;
  jobJp: Partial<Record<JobId, number>>;
  level: number;
  exp: number;
  nextLevelExp: number;
  damageContributors?: Record<string, number>;
  enemyVisual?: EnemyVisualKind;
  x: number;
  z: number;
  facing: Facing;
  canFly: boolean;
  stats: UnitStats;
  weaponId: string;
  armorId: string;
  /** Number of valid casts per skillId */
  skillUsage: Record<string, number>;
  /** Permanently mastered skill IDs (persist across weapon/job swaps) */
  masteredSkills: string[];
  extraSkills?: string[];
  statuses: ActiveStatus[];
  ct: number;
  hasMoved: boolean;
  hasActed: boolean;
  alive: boolean;
}

export interface TileData {
  x: number;
  z: number;
  height: number;
  terrain: TerrainType;
  walkable: boolean;
  flyable: boolean;
  moveCost: number;
  blocksLOS: boolean;
}

export interface DialogueLine {
  speaker: string;
  race?: RaceId;
  text: string;
}

export interface EnemySpawn {
  id: string;
  name: string;
  race: RaceId;
  subRace?: BeastSubRace;
  job: JobId;
  x: number;
  z: number;
  facing: Facing;
  weaponId: string;
  armorId: string;
  extraSkills?: string[];
  enemyVisual?: EnemyVisualKind;
  expReward?: number;
  goldReward?: number;
  dropItems?: Array<{ itemId: string; qty: number }>;
  dropWeaponId?: string;
  dropArmorId?: string;
}

export interface VictoryCondition {
  type: 'rout' | 'defeat_boss' | 'survive';
  bossId?: string;
  surviveTurns?: number;
  label: string;
}

export type WeatherType = 'sunny_breeze' | 'rain_storm' | 'snowfall' | 'thunderstorm';

export interface MapObjectState {
  id: string;
  kind: 'chest' | 'barrel';
  x: number;
  z: number;
  triggered?: boolean;
  goldReward?: number;
  itemId?: string;
  weaponId?: string;
  label?: string;
}

export interface MapData {
  id: string;
  name: string;
  subtitle: string;
  width: number;
  depth: number;
  tiles: TileData[];
  deploymentTiles: Array<{ x: number; z: number }>;
  enemies: EnemySpawn[];
  mapObjects?: MapObjectState[];
  defaultWeather?: WeatherType;
  introDialogue: DialogueLine[];
  victoryDialogue: DialogueLine[];
  midBattleDialogue?: MidBattleDialogue;
  victoryCondition?: VictoryCondition;
  rewardWeapons: string[];
  rewardItems: Record<string, number>;
  goldReward?: number;
  statScale?: { hp: number; atk: number; def: number };
}

export type BattlePhase = 'title' | 'worldmap' | 'dialogue' | 'prep' | 'battle' | 'victory' | 'defeat';

export interface SaveSlotSummary {
  slotId: number;
  savedAt: string;
  stageIndex: number;
  stageName: string;
  phase: BattlePhase;
  maxLevel: number;
  partyCount: number;
  itemCount: number;
}

export interface BattleState {
  stageIndex: number;
  phase: BattlePhase;
  map: MapData;
  units: UnitState[];
  activeUnitId: string | null;
  turnCount: number;
  inventory: Record<string, number>;
  ownedWeapons: string[];
  ownedArmors: string[];
  completedStages: number[];
  gold: number;
  moveUndoSnapshot?: { unitId: string; x: number; z: number; facing: Facing } | null;
  recruitedIds: string[];
  triggeredMidDialogues: string[];
  battleLog: string[];
  weather?: WeatherType;
  mapObjects?: MapObjectState[];
  isTrialMode?: boolean;
  trialFloor?: number;
}

export interface AttackPreview {
  expectedAmount: number;
  isHeal: boolean;
  isBlocked: boolean;
  blockReason?: string;
  elevationDiff: number;
  elevationLabel: string;
  facingRelation: 'front' | 'side' | 'back';
  facingLabel: string;
  weatherLabel?: string;
  weatherMultiplier?: number;
  hitChance?: number;
  counterWarning?: boolean;
  assistAllyId?: string;
  assistAllyName?: string;
  assistBonusDamage?: number;
  statusPreview?: {
    status: StatusEffect;
    chance: number;
    immune?: boolean;
  };
}

export type GameEventType =
  | 'damage'
  | 'heal'
  | 'miss'
  | 'mastery_progress'
  | 'skill_mastered'
  | 'status'
  | 'defeat'
  | 'phase_change';

export interface GameEvent {
  type: GameEventType;
  x?: number;
  z?: number;
  unitId?: string;
  assistUnitId?: string;
  text: string;
  color?: string;
  skillId?: string;
}
