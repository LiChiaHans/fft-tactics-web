import {
  ARMORS,
  computeUnitStats,
  getMasteryRequiredCasts,
  ITEMS,
  JOBS,
  PASSIVE_SKILLS,
  RACES,
  REACTION_SKILLS,
  SKILLS,
  STAGES,
  STAT_CAPS,
  STATUS_DEFS,
  TAVERN_CATALOG,
  TAVERN_RECRUITS,
  WEAPONS,
  WORLD_MAP_NODES,
} from '../data/gameData';
import {
  getEffectiveMpCost,
  getJobUnlockStatus,
  getRaceJobTree,
  isWorldNodeUnlocked,
} from '../core/combat';
import {
  getArmorIconUrl,
  getCharacterPortraitUrl,
  getItemIconUrl,
  getStatusIconUrl,
  getStoneFloorPatternUrl,
  getUnitSpriteDataUrl,
  getWeaponIconUrl,
} from '../render/pixelArt';
import { getHeroHd2dSpriteUrl } from '../render/models';
import {
  AttackPreview,
  BattleState,
  DialogueLine,
  Facing,
  JobId,
  SaveSlotSummary,
  ShopEntry,
  TileData,
  UnitState,
  UnitStats,
} from '../types/game';

export type HudMode = 'idle' | 'move' | 'attack' | 'skill' | 'item' | 'facing';

export interface AvailableSkillEntry {
  skillId: string;
  source: 'innate' | 'subjob' | 'weapon' | 'armor' | 'mastered';
  used: number;
  required: number;
  mastered: boolean;
}

export interface HudRenderContext {
  state: BattleState;
  dialogueIndex: number;
  prepSelectedUnitId: string | null;
  battleMode: HudMode;
  selectedSkillId: string | null;
  selectedItemId: string | null;
  hoveredUnit: UnitState | null;
  hoveredTile: TileData | null;
  targetPreview: AttackPreview | null;
  targetUnit: UnitState | null;
  turnOrderPreview: UnitState[];
  availableSkills: AvailableSkillEntry[];
  hasNextStage: boolean;
  isMuted: boolean;
  battleSpeed?: 1 | 2;
  weatherKind?: 'sunny_breeze' | 'rain_storm' | 'snowfall' | 'thunderstorm';
  weatherBonusText?: string;
  showDangerZone?: boolean;
  midBattleDialogueLines?: DialogueLine[] | null;
  midBattleDialogueIndex?: number;
  saveSlots?: Array<SaveSlotSummary | null>;
  latestSaveSlotId?: number | null;
}

export interface HudCallbacks {
  onRotateLeft: () => void;
  onRotateRight: () => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onToggleSpeed?: () => void;
  onCycleWeather?: () => void;
  onToggleDangerZone?: () => void;
  onToggleMute: () => void;
  onNewGame?: () => void;
  onContinueLatest?: () => void;
  onLoadSlot?: (slotId: number) => void;
  onSaveSlot?: (slotId: number) => void;
  onDeleteSlot?: (slotId: number) => void;
  onReturnTitle?: () => void;
  onDialogueNext: () => void;
  onDialogueSkip: () => void;
  onMidDialogueNext?: () => void;
  onMidDialogueSkip?: () => void;
  onPrepSelectUnit: (unitId: string) => void;
  onToggleDeploy?: (unitId: string) => void;
  onPrepChangeJob: (unitId: string, jobId: JobId) => void;
  onPrepChangeWeapon: (unitId: string, weaponId: string) => void;
  onPrepChangeArmor: (unitId: string, armorId: string) => void;
  onPrepUnequipWeapon?: (unitId: string) => void;
  onPrepUnequipArmor?: (unitId: string) => void;
  onSetSubJob?: (unitId: string, jobId: JobId | undefined) => void;
  onSetReaction?: (unitId: string, skillId: string | undefined) => void;
  onSetPassive?: (unitId: string, skillId: string | undefined) => void;
  onStartBattle: () => void;
  onSelectActionMode: (mode: HudMode) => void;
  onUndoMove?: () => void;
  onSelectSkill: (skillId: string) => void;
  onSelectItem: (itemId: string) => void;
  onConfirmWaitFacing: (facing: Facing) => void;
  onCancelPerforming?: () => void;
  onNextStage: () => void;
  onNextTrialFloor?: () => void;
  onRetryStage: () => void;
  onRestartCampaign: () => void;
  onEnterWorldNode?: (nodeId: string) => void;
  onOpenWorldMap?: () => void;
  onBuyShopItem?: (entry: ShopEntry) => void;
  onRecruitHero?: (recruitId: string) => void;
}

function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getRaceLabel(unit: UnitState): string {
  const base = RACES[unit.race]?.name ?? unit.race;
  if (unit.race === 'beastfolk' && unit.subRace) {
    return `${base}・${unit.subRace === 'dragonkin' ? '龍裔' : '羽族'}`;
  }
  return base;
}

function getFacingLabel(f: Facing): string {
  switch (f) {
    case 0:
      return '北 (-Z)';
    case 1:
      return '東 (+X)';
    case 2:
      return '南 (+Z)';
    case 3:
      return '西 (-X)';
  }
}

function formatStatDelta(label: string, delta: number): string {
  if (delta === 0) return '';
  return `${label}${delta > 0 ? `+${delta}` : `${delta}`}`;
}

function getUnitPortraitUrl(unit: UnitState): string {
  return getCharacterPortraitUrl(unit.name, unit.race, unit.job);
}

function hasMasteredInJob(unit: UnitState, jobId: JobId): boolean {
  if (unit.masteredSkills.includes(JOBS[jobId].innateSkillId)) return true;
  return Object.values(WEAPONS).some((w) => {
    const sid = w.jobSkillMap[jobId];
    return sid ? unit.masteredSkills.includes(sid) : false;
  });
}

function renderStatBars(stats: UnitStats, compact = false): string {
  const rows: Array<{ label: string; val: number; cap: number; color: string }> = compact
    ? [
        { label: '生命', val: stats.maxHp, cap: STAT_CAPS.hp, color: '#22c55e' },
        { label: '魔力', val: stats.maxMp, cap: STAT_CAPS.mp, color: '#3b82f6' },
        { label: '攻擊', val: stats.atk, cap: STAT_CAPS.atk, color: '#ef4444' },
        { label: '防禦', val: stats.def, cap: STAT_CAPS.def, color: '#f59e0b' },
        { label: '敏捷', val: stats.spd, cap: STAT_CAPS.spd, color: '#06b6d4' },
      ]
    : [
        { label: '生命', val: stats.maxHp, cap: STAT_CAPS.hp, color: '#22c55e' },
        { label: '魔力', val: stats.maxMp, cap: STAT_CAPS.mp, color: '#3b82f6' },
        { label: '攻擊', val: stats.atk, cap: STAT_CAPS.atk, color: '#ef4444' },
        { label: '魔攻', val: stats.mag, cap: STAT_CAPS.mag, color: '#a855f7' },
        { label: '防禦', val: stats.def, cap: STAT_CAPS.def, color: '#f59e0b' },
        { label: '魔防', val: stats.mdef, cap: STAT_CAPS.mdef, color: '#14b8a6' },
        { label: '敏捷', val: stats.spd, cap: STAT_CAPS.spd, color: '#06b6d4' },
      ];

  return `<div class="stat-bars-list">
    ${rows
      .map((r) => {
        const pct = Math.min(100, Math.round((r.val / Math.max(1, r.cap)) * 100));
        return `
          <div class="stat-bar-row">
            <span class="stat-bar-label">${r.label}</span>
            <div class="stat-bar-track"><div class="stat-bar-fill" style="width:${pct}%;background:${r.color};"></div></div>
            <span class="stat-bar-val">${r.val}/${r.cap}</span>
          </div>`;
      })
      .join('')}
  </div>`;
}

export class TacticalHud {
  private root: HTMLElement;
  private cb: HudCallbacks;
  private jobRingOpen = false;
  private jobModalTab: 'tree' | 'ring' = 'tree';
  private jobRingPreviewJob: JobId | null = null;
  private backpackOpen = false;
  private backpackTab: 'all' | 'weapon' | 'armor' | 'item' = 'all';
  private saveModalOpen = false;
  private confirmDeleteSlot: number | null = null;
  private compendiumOpen = false;
  private compendiumTab: 'races' | 'jobs' | 'statuses' | 'items' | 'enemies' = 'races';
  private tavernOpen = false;
  private tavernTab: 'weapon' | 'armor' | 'item' | 'recruit' = 'weapon';
  private prepDrawerOpen = false;
  private battleLogOpen = false;
  private sysMenuOpen = false;
  private unitStatsExpanded = false;
  private skillFilter: 'all' | 'innate' | 'subjob' | 'equip' | 'mastered' = 'all';
  private prologueTipDismissed = false;
  private lastCtx: HudRenderContext | null = null;

  constructor(root: HTMLElement, callbacks: HudCallbacks) {
    this.root = root;
    this.cb = callbacks;
  }

  public render(ctx: HudRenderContext): void {
    this.lastCtx = ctx;
    const { state } = ctx;
    if (state.phase !== 'prep') {
      this.jobRingOpen = false;
    }

    const parts: string[] = [];

    if (state.phase === 'title') {
      parts.push(this.renderTitleScreen(ctx));
    } else {
      if (state.phase === 'prep' || state.phase === 'battle' || state.phase === 'worldmap') {
        parts.push(this.renderTopBar(ctx));
      }

      if (state.phase === 'worldmap') {
        parts.push(this.renderWorldMap(ctx));
      } else if (state.phase === 'dialogue') {
        parts.push(this.renderDialogue(ctx));
      } else if (state.phase === 'prep') {
        parts.push(this.renderPrepPanels(ctx));
        if (this.jobRingOpen) {
          parts.push(this.renderJobRingModal(ctx));
        }
      } else if (state.phase === 'battle') {
        parts.push(this.renderBattleHud(ctx));
      } else if (state.phase === 'victory' || state.phase === 'defeat') {
        parts.push(this.renderEndModal(ctx));
      }
    }

    if (this.backpackOpen && state.phase !== 'title') {
      parts.push(this.renderBackpackModal(ctx));
    }
    if (this.tavernOpen && state.phase !== 'title') {
      parts.push(this.renderTavernModal(ctx));
    }
    if (this.saveModalOpen) {
      parts.push(this.renderSaveModal(ctx));
    }
    if (this.compendiumOpen) {
      parts.push(this.renderCompendiumModal());
    }

    this.root.innerHTML = parts.join('');
    this.bindDomEvents(ctx);
  }

  private renderTitleScreen(ctx: HudRenderContext): string {
    const heroes = ctx.state.units.filter((u) => u.team === 'player').slice(0, 4);
    const hasContinue = ctx.latestSaveSlotId != null;
    return `
      <div class="title-screen">
        <div class="title-showcase">
          <div class="title-crest">
            <div class="title-eyebrow">ASTRAL CHRONICLES · TACTICAL RPG</div>
            <div class="title-heading">星紋斷章：艾爾多利亞戰記</div>
            <div class="title-divider">
              <span></span><i>◆</i><em class="title-ver">VER 2.7</em><i>◆</i><span></span>
            </div>
          </div>
          <div class="title-heroes">
            ${heroes
              .map(
                (h, idx) =>
                  `<div class="title-hero-slot" style="--hero-delay:${idx * 0.35}s">
                    <img class="title-hero-hd2d" src="${getHeroHd2dSpriteUrl(h)}" alt="${esc(h.name)}" title="${esc(h.name)}" />
                    <div class="title-hero-pedestal"></div>
                    <span class="title-hero-name">${esc(h.name)}</span>
                  </div>`
              )
              .join('')}
          </div>
          <div class="title-menu">
            ${hasContinue ? `<button class="btn btn-gold title-blade" id="btn-continue-latest"><span class="blade-gem">◆</span> 繼續冒險</button>` : ''}
            <button class="btn ${hasContinue ? 'btn-primary' : 'btn-gold'} title-blade" id="btn-new-game"><span class="blade-gem">◆</span> 開新遊戲</button>
            <button class="btn btn-primary title-blade" id="btn-title-load"><span class="blade-gem">◆</span> 讀取存檔</button>
            <button class="btn title-blade" id="btn-title-compendium"><span class="blade-gem">◆</span> 冒險圖鑑</button>
            <button class="btn title-blade" id="btn-title-mute"><span class="blade-gem">◆</span> ${ctx.isMuted ? '音效：關閉' : '音效：開啟'}</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderTopBar(ctx: HudRenderContext): string {
    const { state, turnOrderPreview, isMuted } = ctx;
    const vc = state.map.victoryCondition;
    const vcText = vc
      ? vc.type === 'survive' && state.phase === 'battle' && vc.surviveTurns
        ? `🏆 ${vc.label} (${state.turnCount}/${vc.surviveTurns} 回合)`
        : `🏆 ${vc.label}`
      : '';
    const vcBadge = vcText ? `<span class="badge badge-gold">${esc(vcText)}</span>` : '';

    const ctHtml =
      state.phase === 'battle'
        ? `<div class="ct-strip">
            ${turnOrderPreview
              .slice(0, 7)
              .map(
                (u, i) => `
                <div class="ct-medallion ${u.team} ${i === 0 ? 'active' : ''}" title="${esc(u.name)} (${u.stats.hp}/${u.stats.maxHp} HP)">
                  ${i === 0 ? '<span class="ct-crown">▼</span>' : `<span class="ct-order">${i + 1}</span>`}
                  <div class="ct-avatar-ring">
                    <img src="${getCharacterPortraitUrl(u.name, u.race, u.job)}" alt="${esc(u.name)}" />
                  </div>
                  <div class="ct-med-name">${esc(u.name)}</div>
                  ${
                    u.statuses.length > 0
                      ? `<span class="ct-status-icons">${u.statuses
                          .slice(0, 2)
                          .map(
                            (st) =>
                              `<img src="${getStatusIconUrl(st.id)}" title="${esc(
                                `${STATUS_DEFS[st.id].name} (${st.turns}回合): ${STATUS_DEFS[st.id].description}`
                              )}" alt="${esc(STATUS_DEFS[st.id].shortName)}" />`
                          )
                          .join('')}</span>`
                      : ''
                  }
                </div>`
              )
              .join('')}
          </div>`
        : state.phase === 'worldmap'
        ? `<div class="badge badge-gold">🗺️ 艾爾多利亞大陸 — 選擇主線戰役、支線委託或銀秤酒館</div>`
        : `<div class="badge badge-gold">戰前整備階段 — 可拖曳/旋轉視角偵察地形與敵軍配置</div>`;

    const weatherIconLabel =
      ctx.weatherKind === 'snowfall'
        ? '❄️ 飄雪'
        : ctx.weatherKind === 'thunderstorm'
        ? '⚡ 雷暴'
        : ctx.weatherKind === 'rain_storm'
        ? '🌧️ 細雨'
        : '☀️ 晴風';
    const weatherPill =
      state.phase !== 'worldmap'
        ? `<button class="btn weather-pill" id="btn-weather-toggle" title="點擊切換戰場天候">${weatherIconLabel}${
            ctx.weatherBonusText ? ` <span class="weather-bonus">${esc(ctx.weatherBonusText)}</span>` : ''
          }</button>`
        : '';

    const sysPopover = this.sysMenuOpen
      ? `<div class="panel sys-menu-popover">
          ${state.phase === 'prep' ? `<button class="btn" id="btn-open-worldmap">🗺️ 世界地圖</button>` : ''}
          ${state.phase === 'worldmap' || state.phase === 'prep' ? `<button class="btn" id="btn-open-tavern">🍺 銀秤酒館</button>` : ''}
          <button class="btn" id="btn-open-backpack">🎒 公用背包</button>
          <button class="btn" id="btn-open-compendium">📖 冒險圖鑑</button>
          <button class="btn" id="btn-open-save">💾 存檔／讀檔</button>
          ${
            state.phase === 'battle'
              ? `<button class="btn ${this.battleLogOpen ? 'btn-active' : ''}" id="btn-toggle-battle-log">📜 戰鬥紀錄</button>`
              : ''
          }
          <button class="btn" id="btn-mute">${isMuted ? '🔇 音效：關閉' : '🎵 音效：開啟'}</button>
          <button class="btn" id="btn-return-title">🏠 返回標題</button>
        </div>`
      : '';

    const mapDock =
      state.phase === 'prep' || state.phase === 'battle'
        ? `<div class="map-dock">
            <button class="dock-btn" id="btn-rot-left" title="左轉 90° (Q)">↺</button>
            <button class="dock-btn" id="btn-rot-right" title="右轉 90° (E)">↻</button>
            <button class="dock-btn" id="btn-zoom-in" title="放大地圖">＋</button>
            <button class="dock-btn" id="btn-zoom-out" title="縮小地圖">－</button>
            ${
              state.phase === 'battle'
                ? `<button class="dock-btn ${ctx.battleSpeed === 2 ? 'dock-active' : ''}" id="btn-speed-toggle" title="戰鬥速度">${ctx.battleSpeed === 2 ? '2x' : '1x'}</button>
                   <button class="dock-btn ${ctx.showDangerZone ? 'dock-danger' : ''}" id="btn-danger-zone" title="顯示敵軍危險範圍">⚠️</button>`
                : ''
            }
          </div>`
        : '';

    return `
      <div class="panel top-bar top-bar-slim">
        <div class="stage-title">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <h1>${state.phase === 'worldmap' ? '艾爾多利亞・戰略地圖' : esc(state.map.name)}${state.phase === 'battle' ? ` · 第 ${state.turnCount} 回合` : ''}</h1>
            ${state.phase === 'prep' || state.phase === 'battle' ? vcBadge : ''}
            <span class="badge badge-gold" style="font-size:11px;">💰 ${state.gold} G</span>
            ${weatherPill}
          </div>
        </div>
        ${ctHtml}
        <div class="camera-controls">
          ${
            state.phase === 'prep'
              ? `<button class="btn btn-gold" id="btn-start-battle">⚔️ 開始戰鬥</button>`
              : ''
          }
          <button class="btn ${this.sysMenuOpen ? 'btn-active' : ''}" id="btn-sys-menu" title="開啟系統選單">⚙ 選單</button>
        </div>
      </div>
      ${sysPopover}
      ${mapDock}
    `;
  }

  private renderDialogueStage(
    ctx: HudRenderContext,
    lines: DialogueLine[],
    idx: number,
    isMidBattle: boolean
  ): string {
    const line = lines[idx] ?? lines[0];
    if (!line) return '';

    // Find counterpart speaker (most recent different speaker before idx, or next different speaker)
    let otherLine: DialogueLine | null = null;
    for (let i = idx - 1; i >= 0; i--) {
      if (lines[i].speaker !== line.speaker) {
        otherLine = lines[i];
        break;
      }
    }
    if (!otherLine) {
      for (let i = idx + 1; i < lines.length; i++) {
        if (lines[i].speaker !== line.speaker) {
          otherLine = lines[i];
          break;
        }
      }
    }

    const resolvePortrait = (dl: DialogueLine) => {
      const unitMatch = ctx.state.units.find((u) => u.name === dl.speaker);
      return getCharacterPortraitUrl(dl.speaker, dl.race ?? unitMatch?.race, unitMatch?.job);
    };
    const isRightSideSpeaker = (dl: DialogueLine): boolean => {
      const u = ctx.state.units.find((x) => x.name === dl.speaker);
      if (u?.team === 'enemy') return true;
      if (dl.speaker.includes('沃爾德') || dl.speaker.includes('主教') || dl.speaker.includes('騎士長') || dl.speaker.includes('虛空') || dl.speaker.includes('機神')) {
        return true;
      }
      // If both are allies, anchor the first speaker of the scene on the left and the second on the right
      const firstSpeaker = lines[0]?.speaker;
      return dl.speaker !== firstSpeaker;
    };

    const curOnRight = isRightSideSpeaker(line);
    const leftLine = curOnRight ? otherLine : line;
    const rightLine = curOnRight ? line : otherLine;

    const raceBadge = line.race
      ? `<span class="badge">${esc(RACES[line.race]?.name ?? '')}</span>`
      : '';
    const skipId = isMidBattle ? 'btn-mid-dlg-skip' : 'btn-dlg-skip';
    const nextId = isMidBattle ? 'btn-mid-dlg-next' : 'btn-dlg-next';
    const nextLabel =
      idx >= lines.length - 1
        ? isMidBattle
          ? '繼續戰鬥 ▶'
          : '進入戰前整備 ▶'
        : '下一句 ▶';

    return `
      <div class="dialogue-stage-wrap" ${isMidBattle ? 'style="z-index:40;"' : ''}>
        <div class="dialogue-portraits-bar">
          <div class="dialogue-stage-actor left ${leftLine && leftLine.speaker === line.speaker ? 'active-speaker' : 'dimmed-speaker'}">
            ${
              leftLine
                ? `<div class="dialogue-portrait-frame">
                     <img class="dialogue-portrait" src="${resolvePortrait(leftLine)}" alt="${esc(leftLine.speaker)}" />
                   </div>
                   <div class="dialogue-actor-tag">${esc(leftLine.speaker)}</div>`
                : ''
            }
          </div>
          <div class="dialogue-stage-actor right ${rightLine && rightLine.speaker === line.speaker ? 'active-speaker' : 'dimmed-speaker'}">
            ${
              rightLine
                ? `<div class="dialogue-portrait-frame">
                     <img class="dialogue-portrait" src="${resolvePortrait(rightLine)}" alt="${esc(rightLine.speaker)}" />
                   </div>
                   <div class="dialogue-actor-tag">${esc(rightLine.speaker)}</div>`
                : ''
            }
          </div>
        </div>
        <div class="panel dialogue-overlay dialogue-stage-box">
          <div class="dialogue-body">
            <div class="dialogue-speaker">${isMidBattle ? '⚔️ ' : ''}${esc(line.speaker)} ${raceBadge}</div>
            <div class="dialogue-text">${esc(line.text)}</div>
            <div class="dialogue-actions">
              <button class="btn" id="${skipId}">${isMidBattle ? '跳過對話' : '跳過劇情'}</button>
              <button class="btn btn-gold" id="${nextId}">${nextLabel}</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private renderDialogue(ctx: HudRenderContext): string {
    return this.renderDialogueStage(ctx, ctx.state.map.introDialogue, ctx.dialogueIndex, false);
  }

  private renderPrepPanels(ctx: HudRenderContext): string {
    const { state, prepSelectedUnitId } = ctx;
    const playerUnits = state.units.filter((u) => u.team === 'player');
    const selected =
      playerUnits.find((u) => u.id === prepSelectedUnitId) ?? playerUnits[0];

    if (!selected) return '';

    const jobDef = JOBS[selected.job];
    const currentWeapon = WEAPONS[selected.weaponId];
    const currentArmor = ARMORS[selected.armorId];
    const unlockedSkillId = currentWeapon?.jobSkillMap[selected.job];
    const unlockedSkill = unlockedSkillId ? SKILLS[unlockedSkillId] : null;
    const reqCasts = unlockedSkillId
      ? getMasteryRequiredCasts(selected.race, unlockedSkillId)
      : 0;
    const usedCasts = unlockedSkillId ? selected.skillUsage[unlockedSkillId] ?? 0 : 0;
    const isCurrentMastered = unlockedSkillId
      ? selected.masteredSkills.includes(unlockedSkillId)
      : false;

    const raceTree = getRaceJobTree(selected.race);
    const jobOptions = raceTree
      .map((node) => {
        const jid = node.jobId;
        const unlock = getJobUnlockStatus(state, selected, jid);
        const lv = selected.jobLevels[jid] ?? 1;
        const excl = JOBS[jid].exclusiveRace ? '★專屬·' : '';
        return `<option value="${jid}" ${jid === selected.job ? 'selected' : ''} ${
          !unlock.unlocked ? 'disabled' : ''
        }>
          ${unlock.unlocked ? '' : '🔒 '}${excl}${esc(JOBS[jid].name)}（Lv.${lv} · ${esc(JOBS[jid].role)}）${
          unlock.unlocked ? '' : ` [${esc(node.prereqDesc)}]`
        }
        </option>`;
      })
      .join('');

    const weaponOptions = state.ownedWeapons
      .map((wid) => {
        const w = WEAPONS[wid];
        if (!w) return '';
        const compatible = w.allowedJobs.includes(selected.job);
        const wSkillId = w.jobSkillMap[selected.job];
        const wSkillName = wSkillId ? SKILLS[wSkillId]?.name : '無專屬技';
        const dAtk = w.atk - (currentWeapon?.atk ?? 0);
        const dMag = w.mag - (currentWeapon?.mag ?? 0);
        const deltas = [formatStatDelta('ΔATK ', dAtk), formatStatDelta('ΔMAG ', dMag)].filter(Boolean).join(' ');
        return `<option value="${wid}" ${wid === selected.weaponId ? 'selected' : ''} ${
          !compatible ? 'disabled' : ''
        }>
          ${esc(w.name)} (${compatible ? `共鳴: ${esc(wSkillName)}${deltas ? ` · ${deltas}` : ''}` : '此職業不可裝備'})
        </option>`;
      })
      .join('');

    const armorOptions = state.ownedArmors
      .map((aid) => {
        const a = ARMORS[aid];
        if (!a) return '';
        const dDef = a.def - (currentArmor?.def ?? 0);
        const dMdef = a.mdef - (currentArmor?.mdef ?? 0);
        const deltas = [formatStatDelta('ΔDEF ', dDef), formatStatDelta('ΔMDEF ', dMdef)].filter(Boolean).join(' ');
        return `<option value="${aid}" ${aid === selected.armorId ? 'selected' : ''}>
          ${esc(a.name)} (DEF+${a.def} MDEF+${a.mdef}${deltas ? ` · ${deltas}` : ''}${a.grantsFly ? ' · 賦予飛行' : ''})
        </option>`;
      })
      .join('');

    const masteredHtml =
      selected.masteredSkills.length > 0
        ? selected.masteredSkills
            .map((sid) => {
              const s = SKILLS[sid];
              return s
                ? `<div class="badge badge-gold" style="margin:2px;">★ ${esc(s.name)}</div>`
                : '';
            })
            .join('')
        : `<span style="color:var(--text-muted);">尚未永久精通任何武器戰技（施展武器技達指定次數即可永久習得）</span>`;

    const itemBagHtml = Object.entries(state.inventory)
      .filter(([, count]) => count > 0)
      .map(([iid, count]) => {
        const itm = ITEMS[iid];
        if (!itm) return '';
        return `
          <div class="icon-row" style="margin-bottom:4px;">
            <img class="px-icon" src="${getItemIconUrl(iid)}" alt="${esc(itm.name)}" />
            <span>${esc(itm.name)} × ${count}</span>
          </div>`;
      })
      .join('');

    const weaponIconUrl = currentWeapon
      ? getWeaponIconUrl(currentWeapon.weaponType, currentWeapon.colorHex)
      : '';
    const armorIconUrl = currentArmor ? getArmorIconUrl(currentArmor.id) : '';

    const subJobOptions = raceTree
      .filter((node) => node.jobId !== selected.job && getJobUnlockStatus(state, selected, node.jobId).unlocked)
      .map((node) => {
        const jid = node.jobId;
        const lv = selected.jobLevels[jid] ?? 1;
        return `<option value="${jid}" ${jid === selected.subJob ? 'selected' : ''}>${esc(JOBS[jid].name)}（Lv.${lv}）</option>`;
      })
      .join('');

    const reactionOptions = Object.values(REACTION_SKILLS)
      .map(
        (rx) =>
          `<option value="${esc(rx.id)}" ${rx.id === selected.reactionSkillId ? 'selected' : ''}>${esc(rx.name)}</option>`
      )
      .join('');

    const passiveOptions = Object.values(PASSIVE_SKILLS)
      .map(
        (pas) =>
          `<option value="${esc(pas.id)}" ${pas.id === selected.passiveSkillId ? 'selected' : ''}>${esc(pas.name)}</option>`
      )
      .join('');

    const currentReaction = selected.reactionSkillId ? REACTION_SKILLS[selected.reactionSkillId] : null;
    const currentPassive = selected.passiveSkillId ? PASSIVE_SKILLS[selected.passiveSkillId] : null;

    const deployedCount = playerUnits.filter((u) => u.deployed !== false).length;

    return `
      <button class="btn btn-gold prep-mobile-toggle" id="btn-toggle-prep-drawer">
        ${this.prepDrawerOpen ? '▼ 收合整備面板（拖曳角色）' : `▲ 展開整備：${esc(selected.name)}`}
      </button>
      <div class="panel prep-sidebar-left ${this.prepDrawerOpen ? 'drawer-open' : ''}">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:700;color:var(--accent-gold);margin-bottom:2px;">
          <span>我方隊伍 (${playerUnits.length})</span>
          <span class="badge badge-green">出戰中 (${deployedCount}/4)</span>
        </div>
        <div class="prep-drag-hint">⚔️ 可直接拖曳角色調整部署站位（可與隊友互換）</div>
        ${playerUnits
          .map(
            (u) => {
              const isDep = u.deployed !== false;
              return `
          <div class="party-slot ${u.id === selected.id ? 'selected' : ''}" data-prep-unit="${esc(u.id)}">
            <div class="icon-row">
              <img class="unit-portrait-frame" style="width:46px;height:46px;flex-shrink:0;" src="${getUnitPortraitUrl(u)}" alt="${esc(u.name)}" />
              <div style="flex:1;min-width:0;">
                <div style="display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:13px;gap:4px;">
                  <span>${esc(u.name)}</span>
                  <span class="badge ${isDep ? 'badge-green' : ''}">${isDep ? '出戰中' : '候補'}</span>
                </div>
                <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">
                  ${esc(getRaceLabel(u))} · ${esc(JOBS[u.job].name)}${u.canFly ? ' · 飛行' : ''}
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#93c5fd;margin-top:3px;">
                  <span>HP ${u.stats.maxHp} / MP ${u.stats.maxMp}</span>
                  <button class="btn" data-toggle-deploy="${esc(u.id)}" style="padding:1px 6px;font-size:10px;">${isDep ? '下陣' : '上陣'}</button>
                </div>
              </div>
            </div>
          </div>`;
            }
          )
          .join('')}
        <div class="prep-box" style="margin-top:auto;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span style="font-weight:700;color:var(--accent-gold);">公用補給背包</span>
            <button class="btn" id="btn-prep-backpack" style="padding:2px 7px;font-size:11px;">🎒 展開</button>
          </div>
          ${itemBagHtml || '<span style="color:var(--text-muted);">目前無消耗品（擊敗敵人可掉落）</span>'}
        </div>
      </div>

      <div class="panel prep-sidebar-right ${this.prepDrawerOpen ? 'drawer-open' : ''}">
        <div class="icon-row" style="justify-content:space-between;">
          <div class="icon-row">
            <img class="px-portrait painted-portrait" src="${getCharacterPortraitUrl(selected.name, selected.race, selected.job)}" alt="${esc(selected.name)}" />
            <div>
              <div style="font-size:16px;font-weight:800;">${esc(selected.name)} <span class="badge badge-gold">Lv.${selected.level}</span></div>
              <div style="font-size:12px;color:var(--text-muted);">${esc(getRaceLabel(selected))}</div>
            </div>
          </div>
          ${selected.canFly ? '<span class="badge badge-green">可飛行跨越斷崖</span>' : '<span class="badge">地面步行</span>'}
        </div>

        <div class="bar-row" style="margin-bottom:2px;">
          <div class="bar-label"><span>EXP 經驗值</span><span>${selected.exp} / ${selected.nextLevelExp}</span></div>
          <div class="bar-track"><div class="bar-fill-exp" style="width:${Math.min(100, (selected.exp / Math.max(1, selected.nextLevelExp)) * 100)}%"></div></div>
        </div>

        ${renderStatBars(selected.stats)}

        <div class="form-group">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <label for="sel-job">職業切換（3 階職業樹）</label>
            <button class="btn btn-gold" id="btn-open-job-ring" style="padding:3px 9px;font-size:11px;">
              ✦ 職業樹 / 職階環
            </button>
          </div>
          <select class="select-input" id="sel-job">${jobOptions}</select>
          <div style="font-size:11px;color:var(--text-muted);">${esc(jobDef.description)}</div>
        </div>

        <div class="form-group">
          <label for="sel-subjob">副職業 (Sub-Job)</label>
          <select class="select-input" id="sel-subjob">
            <option value="">-- 無副職業 --</option>
            ${subJobOptions}
          </select>
        </div>

        <div class="form-group">
          <label for="sel-reaction">反應技 (Reaction)</label>
          <select class="select-input" id="sel-reaction">
            <option value="">-- 無反應技 --</option>
            ${reactionOptions}
          </select>
          ${currentReaction ? `<div style="font-size:11px;color:var(--text-muted);">${esc(currentReaction.description)}</div>` : ''}
        </div>

        <div class="form-group">
          <label for="sel-passive">被動技 (Passive)</label>
          <select class="select-input" id="sel-passive">
            <option value="">-- 無被動技 --</option>
            ${passiveOptions}
          </select>
          ${currentPassive ? `<div style="font-size:11px;color:var(--text-muted);">${esc(currentPassive.description)}</div>` : ''}
        </div>

        <div class="form-group">
          <label for="sel-weapon">武器欄位（不同職業共鳴不同戰技）</label>
          ${
            currentWeapon
              ? `<div class="equip-slot">
                  <div class="icon-row">
                    <img class="px-icon" src="${weaponIconUrl}" alt="${esc(currentWeapon.name)}" />
                    <div>
                      <div style="font-size:12px;font-weight:700;">${esc(currentWeapon.name)}</div>
                      <div style="font-size:10px;color:#93c5fd;">攻擊+${currentWeapon.atk} 魔攻+${currentWeapon.mag}</div>
                    </div>
                  </div>
                  <button class="btn" id="btn-unequip-weapon" style="padding:3px 8px;font-size:11px;">卸下</button>
                </div>`
              : `<div class="equip-slot empty">未裝備武器（空手攻擊）</div>`
          }
          ${
            state.ownedWeapons.length > 0
              ? `<select class="select-input" id="sel-weapon">
                  <option value="">-- 選擇或更換武器 --</option>
                  ${weaponOptions}
                </select>`
              : `<div style="font-size:11px;color:var(--text-muted);">背包尚無武器，擊敗敵人即可掉落！</div>`
          }
        </div>

        <div class="prep-box">
          <div style="font-weight:700;color:#93c5fd;margin-bottom:3px;">當前武器 × 職業共鳴技</div>
          ${
            unlockedSkill
              ? `
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <strong>${esc(unlockedSkill.name)} (MP ${unlockedSkill.mpCost})</strong>
                  ${
                    isCurrentMastered
                      ? '<span class="badge badge-gold">★ 永久習得</span>'
                      : `<span class="badge">${usedCasts}/${reqCasts} 次精通</span>`
                  }
                </div>
                <div style="color:var(--text-muted);margin-top:3px;">${esc(unlockedSkill.description)}</div>
              `
              : `<div style="color:var(--text-muted);">此武器在當前職業下無特殊共鳴技</div>`
          }
        </div>

        <div class="form-group">
          <label for="sel-armor">防具欄位（裝備防具賦予專屬防具技）</label>
          ${
            currentArmor
              ? `<div class="equip-slot">
                  <div class="icon-row">
                    <img class="px-icon" src="${armorIconUrl}" alt="${esc(currentArmor.name)}" />
                    <div>
                      <div style="font-size:12px;font-weight:700;">${esc(currentArmor.name)}</div>
                      <div style="font-size:10px;color:#93c5fd;">防禦+${currentArmor.def} 魔防+${currentArmor.mdef}${currentArmor.grantsFly ? ' · 賦予飛行' : ''}</div>
                    </div>
                  </div>
                  <button class="btn" id="btn-unequip-armor" style="padding:3px 8px;font-size:11px;">卸下</button>
                </div>`
              : `<div class="equip-slot empty">未裝備防具</div>`
          }
          ${
            state.ownedArmors.length > 0
              ? `<select class="select-input" id="sel-armor">
                  <option value="">-- 選擇或更換防具 --</option>
                  ${armorOptions}
                </select>`
              : `<div style="font-size:11px;color:var(--text-muted);">背包尚無防具，擊敗敵人即可掉落！</div>`
          }
        </div>
        ${
          currentArmor && SKILLS[currentArmor.armorSkillId]
            ? (() => {
                const aSkill = SKILLS[currentArmor.armorSkillId];
                const aReq = getMasteryRequiredCasts(selected.race, aSkill.id);
                const aUsed = selected.skillUsage[aSkill.id] ?? 0;
                const aMastered = selected.masteredSkills.includes(aSkill.id);
                return `
                  <div class="prep-box">
                    <div style="font-weight:700;color:#86efac;margin-bottom:3px;">當前防具專屬技</div>
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <strong>${esc(aSkill.name)} (MP ${aSkill.mpCost})</strong>
                      ${
                        aMastered
                          ? '<span class="badge badge-gold">★ 永久習得</span>'
                          : `<span class="badge">${aUsed}/${aReq} 次精通</span>`
                      }
                    </div>
                    <div style="color:var(--text-muted);margin-top:3px;">${esc(aSkill.description)}</div>
                  </div>`;
              })()
            : ''
        }

        <div class="prep-box">
          <div style="font-weight:700;color:var(--accent-gold);margin-bottom:4px;">
            已永久銘刻技能（換武器/轉職仍保留）
          </div>
          <div>${masteredHtml}</div>
        </div>
      </div>
    `;
  }

  private renderJobRingModal(ctx: HudRenderContext): string {
    const playerUnits = ctx.state.units.filter((u) => u.team === 'player');
    const unit =
      playerUnits.find((u) => u.id === ctx.prepSelectedUnitId) ?? playerUnits[0];
    if (!unit) return '';

    const previewJob = this.jobRingPreviewJob ?? unit.job;
    const raceTree = getRaceJobTree(unit.race);
    const jobIds = raceTree.map((n) => n.jobId);
    const jobDef = JOBS[previewJob];

    // Determine best preview weapon for the previewed job
    const curWeapon = WEAPONS[unit.weaponId];
    const previewWeaponId =
      curWeapon && curWeapon.allowedJobs.includes(previewJob)
        ? unit.weaponId
        : ctx.state.ownedWeapons.find((wid) => WEAPONS[wid]?.allowedJobs.includes(previewJob)) ??
          unit.weaponId;
    const previewWeapon = WEAPONS[previewWeaponId];
    const previewStats = computeUnitStats(
      unit.race,
      previewJob,
      previewWeaponId,
      unit.armorId,
      undefined,
      unit.level
    );
    const skillId = previewWeapon?.jobSkillMap[previewJob];
    const skillDef = skillId ? SKILLS[skillId] : null;

    const previewUnlock = getJobUnlockStatus(ctx.state, unit, previewJob);

    // Coordinates for 4-col x 5-row Race-Specific Parchment Job Tree
    const nodeMap = new Map(raceTree.map((n) => [n.jobId, n]));
    const treePos = (jid: JobId): { x: number; y: number } => {
      const n = nodeMap.get(jid);
      const col = n?.col ?? 0;
      const row = n?.row ?? 0;
      return {
        x: 13 + col * 24,
        y: 12 + row * 19,
      };
    };

    const treeArrowsHtml = raceTree
      .flatMap((node) => {
        const to = treePos(node.jobId);
        return node.prereqJobs.map((req) => {
          const from = treePos(req.jobId);
          return `<line x1="${from.x}%" y1="${from.y}%" x2="${to.x}%" y2="${to.y}%" stroke="#78350f" stroke-width="2" stroke-dasharray="4,2" marker-end="url(#tree-arrow)" />`;
        });
      })
      .join('');

    const treeNodesHtml = raceTree
      .map((node) => {
        const jid = node.jobId;
        const pos = treePos(jid);
        const unlock = getJobUnlockStatus(ctx.state, unit, jid);
        const lv = unit.jobLevels[jid] ?? 1;
        const wType = JOBS[jid].allowedWeapons[0] ?? 'sword';
        const spriteUrl = getUnitSpriteDataUrl(
          unit.race,
          unit.subRace,
          jid,
          wType,
          'player',
          'idle1'
        );
        const hasStar = hasMasteredInJob(unit, jid);
        const isExcl = JOBS[jid].exclusiveRace === unit.race;
        return `
          <button class="job-tree-node ${jid === previewJob ? 'selected' : ''} ${
            unlock.unlocked ? '' : 'locked'
          }"
                  data-ring-job="${jid}"
                  style="left:${pos.x}%;top:${pos.y}%;">
            ${!unlock.unlocked ? '<span class="job-lock-badge">🔒</span>' : ''}
            ${hasStar ? '<span class="job-ring-star">★</span>' : ''}
            <img class="px-sprite" src="${spriteUrl}" alt="${esc(JOBS[jid].name)}" />
            <div style="min-width:0;flex:1;">
              <div style="font-size:11px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                ${isExcl ? '✦' : ''}${esc(JOBS[jid].name)} <span style="font-size:10px;opacity:0.8;">Lv.${lv}</span>
              </div>
              <div style="font-size:9px;opacity:0.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(node.prereqDesc)}</div>
            </div>
          </button>`;
      })
      .join('');

    const nodesHtml = jobIds
      .map((jid, idx) => {
        const angle = (idx / jobIds.length) * Math.PI * 2 - Math.PI / 2;
        const leftPct = 50 + Math.cos(angle) * 37;
        const topPct = 50 + Math.sin(angle) * 34;
        const unlock = getJobUnlockStatus(ctx.state, unit, jid);
        const wType = JOBS[jid].allowedWeapons[0] ?? 'sword';
        const spriteUrl = getUnitSpriteDataUrl(
          unit.race,
          unit.subRace,
          jid,
          wType,
          'player',
          'idle1'
        );
        const hasStar = hasMasteredInJob(unit, jid);
        return `
          <button class="job-ring-node ${jid === previewJob ? 'selected' : ''} ${
            unlock.unlocked ? '' : 'locked'
          }"
                  data-ring-job="${jid}"
                  style="left:${leftPct.toFixed(1)}%;top:${topPct.toFixed(1)}%;">
            ${!unlock.unlocked ? '<span class="job-lock-badge">🔒</span>' : ''}
            ${hasStar ? '<span class="job-ring-star">★</span>' : ''}
            <img class="px-sprite" src="${spriteUrl}" alt="${esc(JOBS[jid].name)}" />
            <span class="job-ring-label">${esc(JOBS[jid].name)}</span>
          </button>`;
      })
      .join('');

    const centerSpriteUrl = getUnitSpriteDataUrl(
      unit.race,
      unit.subRace,
      previewJob,
      previewWeapon?.weaponType ?? 'sword',
      'player',
      'idle2'
    );

    const checklistHtml = previewUnlock.conditions
      .map(
        (c) =>
          `<span class="prereq-item ${c.met ? 'met' : 'unmet'}">${c.met ? '✓' : '✗'} ${esc(
            c.label
          )}</span>`
      )
      .join('');

    const stageViewHtml =
      this.jobModalTab === 'tree'
        ? `
          <div class="job-tree-scroll">
            <div class="job-tree-parchment">
              <svg class="job-tree-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
                <defs>
                  <marker id="tree-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                    <path d="M0,0 L6,3 L0,6 Z" fill="#78350f" />
                  </marker>
                </defs>
                ${treeArrowsHtml}
              </svg>
              ${treeNodesHtml}
            </div>
          </div>`
        : `
          <div class="job-tree-scroll">
            <div class="job-ring-stage" style="background-image:url('${getStoneFloorPatternUrl()}');">
              ${nodesHtml}
              <div class="job-ring-center">
                <img class="px-sprite" src="${centerSpriteUrl}" alt="${esc(jobDef.name)}" />
              </div>
            </div>
          </div>`;

    return `
      <div class="modal-backdrop" data-backdrop-close="job">
        <div class="panel job-ring-modal">
          <div class="modal-header">
            <strong style="font-size:16px;color:var(--accent-gold);">✦ 轉職系統 — ${esc(unit.name)} (${esc(getRaceLabel(unit))})</strong>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <div class="job-modal-tabs">
                <button class="btn ${this.jobModalTab === 'tree' ? 'btn-gold' : ''}" id="btn-tab-tree">職業樹</button>
                <button class="btn ${this.jobModalTab === 'ring' ? 'btn-gold' : ''}" id="btn-tab-ring">職階環</button>
              </div>
              <button class="btn modal-close-x" id="btn-job-ring-x" aria-label="關閉">✕</button>
            </div>
          </div>

          <div class="modal-body">
            ${stageViewHtml}

            <div class="job-ring-nameplate">
            <div style="flex:1;">
              <div style="font-size:15px;font-weight:800;color:var(--accent-gold);">
                ${previewUnlock.unlocked ? '' : '🔒 '}${esc(jobDef.name)}
                <span class="badge">${esc(jobDef.role)}</span>
                ${jobDef.exclusiveRace ? `<span class="badge badge-gold">${esc(RACES[jobDef.exclusiveRace].name)}專屬</span>` : '<span class="badge">通用職業</span>'}
                <span class="badge">Lv.${unit.jobLevels[previewJob] ?? 1}</span>
              </div>
              <div style="color:var(--text-muted);margin-top:3px;">${esc(jobDef.description)}</div>
              <div style="margin-top:4px;color:#93c5fd;">
                武器共鳴預覽：${
                  skillDef
                    ? `<strong>${esc(skillDef.name)}</strong> (MP ${skillDef.mpCost})`
                    : '無專屬武器技'
                }
              </div>
              <div class="prereq-checklist">${checklistHtml}</div>
            </div>
            <div style="min-width:215px;">
              ${renderStatBars(previewStats, true)}
            </div>
          </div>

          </div>

          <div class="modal-actions">
            <button class="btn" id="btn-job-ring-cancel">取消</button>
            <button class="btn btn-gold" id="btn-job-ring-confirm" ${
              !previewUnlock.unlocked ? 'disabled' : ''
            }>${previewUnlock.unlocked ? `確認轉職為「${esc(jobDef.name)}」` : '尚未達成轉職條件'}</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderBattleHud(ctx: HudRenderContext): string {
    const { state, hoveredUnit, hoveredTile, targetPreview, targetUnit } = ctx;
    const activeUnit = state.units.find((u) => u.id === state.activeUnitId) ?? null;
    const inspectUnit = hoveredUnit ?? activeUnit;

    const unitCardHtml = inspectUnit
      ? this.renderUnitCard(inspectUnit, hoveredTile)
      : '';

    const actionMenuHtml =
      activeUnit && activeUnit.team === 'player'
        ? this.renderActionMenu(ctx, activeUnit)
        : `<div class="panel action-menu"><div style="font-size:13px;color:var(--accent-gold);text-align:center;">敵方行動回合思考中...</div></div>`;

    const previewHtml =
      targetPreview && targetUnit
        ? this.renderTargetPreview(targetPreview, targetUnit, activeUnit)
        : '';

    const midDlgHtml =
      ctx.midBattleDialogueLines && ctx.midBattleDialogueLines.length > 0
        ? this.renderMidBattleDialogue(
            ctx,
            ctx.midBattleDialogueLines,
            ctx.midBattleDialogueIndex ?? 0
          )
        : '';

    const tipHtml =
      state.stageIndex === 0 && state.turnCount <= 2 && !this.prologueTipDismissed
        ? `<div class="panel tactical-tip-banner">
            <span>💡 戰術提示：繞背攻擊傷害 1.35× · 待機時可點 3D 箭頭調整朝向 · 重複施放武器/防具技可永久精通！</span>
            <button class="btn" id="btn-dismiss-tip" style="padding:2px 7px;font-size:11px;">✕</button>
          </div>`
        : '';

    const battleLogHtml = this.battleLogOpen
      ? `<div class="panel battle-log-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <strong style="font-size:12px;color:var(--accent-gold);">📜 戰鬥紀錄</strong>
            <button class="btn" id="btn-close-battle-log" style="padding:1px 6px;font-size:11px;">✕</button>
          </div>
          <div class="battle-log-list">
            ${
              state.battleLog && state.battleLog.length > 0
                ? [...state.battleLog]
                    .reverse()
                    .map((line) => `<div class="battle-log-item">${esc(line)}</div>`)
                    .join('')
                : '<div style="color:var(--text-muted);font-size:11px;">尚無戰鬥紀錄</div>'
            }
          </div>
        </div>`
      : '';

    return `${tipHtml}${battleLogHtml}${unitCardHtml}${previewHtml}${actionMenuHtml}${midDlgHtml}`;
  }

  private renderMidBattleDialogue(
    ctx: HudRenderContext,
    lines: DialogueLine[],
    idx: number
  ): string {
    return this.renderDialogueStage(ctx, lines, idx, true);
  }

  private renderUnitCard(unit: UnitState, tile: TileData | null): string {
    const hpPct = Math.max(0, Math.min(100, (unit.stats.hp / Math.max(1, unit.stats.maxHp)) * 100));
    const mpPct = Math.max(0, Math.min(100, (unit.stats.mp / Math.max(1, unit.stats.maxMp)) * 100));
    const wpn = WEAPONS[unit.weaponId];
    const arm = ARMORS[unit.armorId];

    return `
      <div class="panel unit-card">
        <div class="icon-row" style="margin-bottom:6px;">
          <img class="px-portrait painted-portrait" src="${getCharacterPortraitUrl(unit.name, unit.race, unit.job)}" alt="${esc(unit.name)}" />
          <div style="flex:1;min-width:0;">
            <div class="unit-card-header" style="margin-bottom:2px;">
              <span class="unit-card-name">${esc(unit.name)} <span class="badge badge-gold">Lv.${unit.level}</span></span>
              ${
                unit.koCountdown !== undefined && unit.koCountdown > 0
                  ? `<span class="badge badge-red">💀 倒數 ${unit.koCountdown} 回合</span>`
                  : `<span class="badge ${unit.team === 'player' ? '' : 'badge-red'}">${
                      unit.team === 'player' ? '我方' : '敵方'
                    }</span>`
              }
            </div>
            <div class="unit-card-sub" style="margin-bottom:0;">
              ${esc(getRaceLabel(unit))} · ${esc(JOBS[unit.job].name)} ${unit.canFly ? '· 🪽飛行' : ''}
            </div>
          </div>
        </div>
        <div class="bar-row">
          <div class="bar-label"><span>生命 HP</span><span>${unit.stats.hp} / ${unit.stats.maxHp}</span></div>
          <div class="bar-track"><div class="bar-fill-hp" style="width:${hpPct}%"></div></div>
        </div>
        <div class="bar-row">
          <div class="bar-label"><span>魔力 MP</span><span>${unit.stats.mp} / ${unit.stats.maxMp}</span></div>
          <div class="bar-track"><div class="bar-fill-mp" style="width:${mpPct}%"></div></div>
        </div>
        ${
          unit.team === 'player'
            ? `<div class="bar-row">
                <div class="bar-label"><span>經驗 EXP</span><span>${unit.exp} / ${unit.nextLevelExp}</span></div>
                <div class="bar-track"><div class="bar-fill-exp" style="width:${Math.min(100, (unit.exp / Math.max(1, unit.nextLevelExp)) * 100)}%"></div></div>
              </div>`
            : ''
        }
        ${this.unitStatsExpanded ? renderStatBars(unit.stats, true) : ''}
        <div class="icon-row" style="margin-top:6px;font-size:11px;color:#e0f2fe;justify-content:space-between;">
          <div class="icon-row" style="gap:4px;">
            ${wpn ? `<img class="px-icon" style="width:18px;height:18px;" src="${getWeaponIconUrl(wpn.weaponType, wpn.colorHex)}" alt="" /><span>${esc(wpn.name)}</span>` : '<span style="color:#bfdbfe;">空手</span>'}
          </div>
          <div class="icon-row" style="gap:4px;">
            ${arm ? `<img class="px-icon" style="width:18px;height:18px;" src="${getArmorIconUrl(arm.id)}" alt="" /><span>${esc(arm.name)}</span>` : '<span style="color:#bfdbfe;">無防具</span>'}
          </div>
          <button class="btn" id="btn-toggle-unit-stats" style="padding:1px 6px;font-size:10px;">${this.unitStatsExpanded ? '收合 ▴' : '數值 ▾'}</button>
        </div>
        <div style="font-size:11px;color:var(--text-muted);margin-top:5px;display:flex;justify-content:space-between;">
          <span>朝向: ${getFacingLabel(unit.facing)}</span>
          <span>${tile ? `地形 H:${tile.height} (${tile.terrain})` : `座標 (${unit.x},${unit.z})`}</span>
        </div>
        ${
          unit.statuses.length > 0
            ? `<div class="status-strip">
                ${unit.statuses
                  .map((st) => {
                    const def = STATUS_DEFS[st.id];
                    return `
                      <span class="status-badge" style="border-color:${def.colorHex};color:${def.colorHex};"
                            title="${esc(`${def.name}（剩餘 ${st.turns} 回合）：${def.description}`)}">
                        <img src="${getStatusIconUrl(st.id)}" alt="${esc(def.shortName)}" />
                        <span>${esc(def.shortName)} ${st.turns}t</span>
                      </span>`;
                  })
                  .join('')}
              </div>`
            : ''
        }
      </div>
    `;
  }

  private renderTargetPreview(
    preview: AttackPreview,
    target: UnitState,
    attacker: UnitState | null = null
  ): string {
    const amountColor = preview.isHeal ? '#4ade80' : '#fca5a5';
    const sign = preview.isHeal ? '+' : '-';
    const stPrev = preview.statusPreview;
    const stDef = stPrev ? STATUS_DEFS[stPrev.status] : null;
    const stBadgeHtml =
      stPrev && stDef
        ? stPrev.immune
          ? `<span class="badge badge-red">${esc(stDef.name)}（免疫）</span>`
          : `<span class="badge badge-gold">${esc(stDef.name)} ${Math.round(stPrev.chance * 100)}%</span>`
        : '';

    const curPct = Math.max(0, Math.min(100, (target.stats.hp / Math.max(1, target.stats.maxHp)) * 100));
    const afterHp = preview.isHeal
      ? Math.min(target.stats.maxHp, target.stats.hp + preview.expectedAmount)
      : Math.max(0, target.stats.hp - preview.expectedAmount);
    const afterPct = Math.max(0, Math.min(100, (afterHp / Math.max(1, target.stats.maxHp)) * 100));
    const isLethal = !preview.isHeal && !preview.isBlocked && afterHp <= 0;

    return `
      <div class="panel target-preview clash-forecast">
        <div class="clash-row">
          ${
            attacker
              ? `<div class="clash-side">
                  <img class="clash-avatar" src="${getCharacterPortraitUrl(attacker.name, attacker.race, attacker.job)}" alt="${esc(attacker.name)}" />
                  <div class="clash-name">${esc(attacker.name)}</div>
                </div>`
              : ''
          }
          <div class="clash-center">
            ${
              preview.isBlocked
                ? `<div class="preview-amount" style="color:#fbbf24;font-size:13px;">無法施放：${esc(preview.blockReason ?? '超出射程')}</div>`
                : `<div class="clash-numbers">
                    <span class="preview-amount" style="color:${amountColor};">${sign}${preview.expectedAmount}</span>
                    ${preview.hitChance !== undefined ? `<span class="clash-hit">HIT ${preview.hitChance}%</span>` : ''}
                    ${isLethal ? `<span class="badge badge-red">💀 擊殺預告</span>` : ''}
                    ${preview.counterWarning ? `<span class="badge badge-red">⚠️ 反擊</span>` : ''}
                  </div>`
            }
            <div class="clash-hp-bar">
              <div class="clash-hp-after" style="width:${preview.isHeal ? curPct : afterPct}%"></div>
              ${
                !preview.isHeal && !preview.isBlocked
                  ? `<div class="clash-hp-loss" style="left:${afterPct}%;width:${Math.max(0, curPct - afterPct)}%"></div>`
                  : ''
              }
              <span class="clash-hp-label">HP ${target.stats.hp} → ${afterHp} / ${target.stats.maxHp}</span>
            </div>
            <div class="preview-tags">
              <span class="badge">${esc(preview.elevationLabel)}</span>
              <span class="badge ${preview.facingRelation === 'back' ? 'badge-red' : preview.facingRelation === 'side' ? 'badge-gold' : ''}">
                ${esc(preview.facingLabel)}
              </span>
              ${preview.weatherLabel ? `<span class="badge badge-gold">${esc(preview.weatherLabel)}</span>` : ''}
              ${
                preview.assistAllyName && preview.assistBonusDamage
                  ? `<span class="badge badge-gold">🤝 合擊 +${preview.assistBonusDamage} (${esc(preview.assistAllyName)})</span>`
                  : ''
              }
              ${stBadgeHtml}
            </div>
          </div>
          <div class="clash-side">
            <img class="clash-avatar enemy" src="${getCharacterPortraitUrl(target.name, target.race, target.job)}" alt="${esc(target.name)}" />
            <div class="clash-name">${esc(target.name)}</div>
          </div>
        </div>
      </div>
    `;
  }

  private renderActionMenu(ctx: HudRenderContext, unit: UnitState): string {
    const { battleMode, availableSkills, selectedSkillId, selectedItemId, state } = ctx;
    const isImmobilized = unit.statuses.some((s) => s.id === 'immobilize');
    const isDisabled = unit.statuses.some((s) => s.id === 'disable');
    const isSilenced = unit.statuses.some((s) => s.id === 'silence');
    const isPerforming = unit.statuses.some((s) => s.id === 'performing');

    let subPanel = '';
    if (battleMode === 'skill') {
      const filterPills: Array<{
        id: 'all' | 'innate' | 'subjob' | 'equip' | 'mastered';
        label: string;
      }> = [
        { id: 'all', label: '全部' },
        { id: 'innate', label: '本職' },
        { id: 'subjob', label: '副職' },
        { id: 'equip', label: '裝備' },
        { id: 'mastered', label: '★精通' },
      ];
      const filteredSkills = availableSkills.filter((entry) => {
        if (this.skillFilter === 'all') return true;
        if (this.skillFilter === 'equip') return entry.source === 'weapon' || entry.source === 'armor';
        return entry.source === this.skillFilter;
      });
      subPanel = `
        <div class="skill-filter-pills">
          ${filterPills
            .map(
              (p) =>
                `<button class="btn ${this.skillFilter === p.id ? 'btn-gold' : ''}" data-skill-filter="${p.id}">${p.label}</button>`
            )
            .join('')}
        </div>
        <div class="sub-list">
          ${
            filteredSkills.length === 0
              ? '<div style="font-size:12px;color:var(--text-muted);padding:6px;">此分類目前無可用技能</div>'
              : filteredSkills
                  .map((entry) => {
              const s = SKILLS[entry.skillId];
              if (!s) return '';
              const effMp = getEffectiveMpCost(unit, s);
              const enoughMp = unit.stats.mp >= effMp;
              const blockedBySilence = isSilenced && effMp > 0;
              const tag = blockedBySilence
                ? `<span class="badge badge-red">🔇 沉默中</span>`
                : entry.source === 'mastered'
                ? `<span class="badge badge-gold">★ 已精通</span>`
                : entry.source === 'subjob'
                ? `<span class="badge badge-gold">[副職]</span>`
                : entry.source === 'weapon'
                ? `<span class="badge">武器技 ${entry.used}/${entry.required}</span>`
                : entry.source === 'armor'
                ? `<span class="badge badge-green">防具技 ${entry.used}/${entry.required}</span>`
                : `<span class="badge">職業技</span>`;
              return `
                <button class="skill-item ${selectedSkillId === s.id ? 'btn-active' : ''}" data-skill-id="${esc(s.id)}" ${
                  !enoughMp || blockedBySilence ? 'disabled' : ''
                }>
                  <div class="skill-item-top">
                    <span>${esc(s.name)}</span>
                    <span>MP ${effMp} ${tag}</span>
                  </div>
                  <div class="skill-item-desc">${esc(s.description)}</div>
                </button>`;
                  })
                  .join('')
          }
        </div>`;
    } else if (battleMode === 'item') {
      const items = Object.entries(state.inventory).filter(([, c]) => c > 0);
      subPanel = `
        <div class="sub-list">
          ${
            items.length === 0
              ? '<div style="font-size:12px;color:var(--text-muted);">背包無消耗品</div>'
              : items
                  .map(([iid, count]) => {
                    const itm = ITEMS[iid];
                    if (!itm) return '';
                    return `
                      <button class="skill-item ${selectedItemId === iid ? 'btn-active' : ''}" data-item-id="${esc(iid)}">
                        <div class="skill-item-top" style="align-items:center;">
                          <span class="icon-row">
                            <img class="px-icon" style="width:18px;height:18px;" src="${getItemIconUrl(iid)}" alt="" />
                            <span>${esc(itm.name)}</span>
                          </span>
                          <span>× ${count}</span>
                        </div>
                        <div class="skill-item-desc">${esc(itm.description)}</div>
                      </button>`;
                  })
                  .join('')
          }
        </div>`;
    } else if (battleMode === 'facing') {
      subPanel = `
        <div style="font-size:12px;color:var(--accent-gold);margin-bottom:4px;">
          ✨ 請直接點擊地圖上角色周圍的 <strong>4 個發光 3D 方向箭頭</strong>（或點選下方按鈕）：
        </div>
        <div class="action-buttons">
          <button class="btn" data-facing="0">北 (-Z)</button>
          <button class="btn" data-facing="1">東 (+X)</button>
          <button class="btn" data-facing="2">南 (+Z)</button>
          <button class="btn" data-facing="3">西 (-X)</button>
        </div>`;
    }

    return `
      <div class="panel action-menu">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:13px;color:var(--accent-gold);">${esc(unit.name)} 行動指令</strong>
          ${
            battleMode !== 'idle'
              ? `<button class="btn" id="btn-cancel-mode" style="padding:3px 8px;font-size:11px;">取消</button>`
              : ''
          }
        </div>
        ${
          isPerforming
            ? `<button class="btn btn-gold" id="btn-cancel-performing">🎵 中斷演奏</button>`
            : ''
        }
        <div class="action-buttons">
          <button class="btn ${battleMode === 'move' ? 'btn-active' : ''}" id="btn-act-move" ${
            unit.hasMoved || isImmobilized ? 'disabled' : ''
          }>${isImmobilized ? '⛓ 足止中' : '移動'}</button>
          <button class="btn ${battleMode === 'attack' ? 'btn-active' : ''}" id="btn-act-attack" ${
            unit.hasActed || isDisabled ? 'disabled' : ''
          }>${isDisabled ? '🚫 封動中' : '普通攻擊'}</button>
          <button class="btn ${battleMode === 'skill' ? 'btn-active' : ''}" id="btn-act-skill" ${
            unit.hasActed || isDisabled ? 'disabled' : ''
          }>${isDisabled ? '🚫 封動中' : isSilenced ? '🔇 戰技(沉默)' : '戰技 / 魔法'}</button>
          <button class="btn ${battleMode === 'item' ? 'btn-active' : ''}" id="btn-act-item" ${
            unit.hasActed || isDisabled ? 'disabled' : ''
          }>${isDisabled ? '🚫 封動中' : '消耗道具'}</button>
        </div>
        ${
          unit.hasMoved && !unit.hasActed
            ? `<button class="btn" id="btn-undo-move">↩ 撤銷移動</button>`
            : ''
        }
        <button class="btn btn-gold" id="btn-act-wait">待機 / 決定朝向</button>
        ${subPanel}
      </div>
    `;
  }

  private renderEndModal(ctx: HudRenderContext): string {
    const isWin = ctx.state.phase === 'victory';
    const rewards = ctx.state.map.rewardWeapons
      .map((wid) => WEAPONS[wid]?.name ?? wid)
      .join('、');

    return `
      <div class="modal-backdrop">
        <div class="panel modal-card">
          <h2>${isWin ? '✦ 戰役勝利 ✦' : '✖ 全軍覆沒 ✖'}</h2>
          <p>
            ${
              isWin
                ? `成功突破「${esc(ctx.state.map.name)}」！${
                    rewards ? `<br>獲得戰利品武器：<strong>${esc(rewards)}</strong>` : ''
                  }`
                : '隊伍全數倒下，請調整職業、裝備與高地站位後再次挑戰。'
            }
          </p>
          <div class="modal-actions">
            ${
              isWin && ctx.state.isTrialMode
                ? `<button class="btn btn-gold" id="btn-next-trial">▲ 挑戰第 ${ctx.state.trialFloor ?? 2} 層 ▶</button>`
                : ''
            }
            ${
              isWin && ctx.hasNextStage
                ? `<button class="btn ${ctx.state.isTrialMode ? '' : 'btn-gold'}" id="btn-next-stage">${ctx.state.isTrialMode ? '返回世界地圖' : '前往下一關整備 ▶'}</button>`
                : ''
            }
            <button class="btn btn-primary" id="btn-retry-stage">重新整備本關</button>
            <button class="btn" id="btn-restart-campaign">從序章重開</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderBackpackModal(ctx: HudRenderContext): string {
    const { state } = ctx;
    const equippedWeapons = new Set(
      state.units.filter((u) => u.team === 'player').map((u) => u.weaponId)
    );
    const equippedArmors = new Set(
      state.units.filter((u) => u.team === 'player').map((u) => u.armorId)
    );

    const cards: string[] = [];

    if (this.backpackTab === 'all' || this.backpackTab === 'weapon') {
      for (const wid of state.ownedWeapons) {
        const w = WEAPONS[wid];
        if (!w) continue;
        cards.push(`
          <div class="backpack-card">
            <img class="px-icon" src="${getWeaponIconUrl(w.weaponType, w.colorHex)}" alt="${esc(w.name)}" />
            <div style="flex:1;min-width:0;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                <strong style="font-size:13px;">${esc(w.name)}</strong>
                ${equippedWeapons.has(wid) ? '<span class="badge badge-gold">裝備中</span>' : '<span class="badge">武器</span>'}
              </div>
              <div style="font-size:11px;color:#93c5fd;margin-top:2px;">攻擊+${w.atk} 魔攻+${w.mag} 射程 ${w.rangeMin}-${w.rangeMax}</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${esc(w.description)}</div>
            </div>
          </div>`);
      }
    }

    if (this.backpackTab === 'all' || this.backpackTab === 'armor') {
      for (const aid of state.ownedArmors) {
        const a = ARMORS[aid];
        if (!a) continue;
        cards.push(`
          <div class="backpack-card">
            <img class="px-icon" src="${getArmorIconUrl(aid)}" alt="${esc(a.name)}" />
            <div style="flex:1;min-width:0;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                <strong style="font-size:13px;">${esc(a.name)}</strong>
                ${equippedArmors.has(aid) ? '<span class="badge badge-gold">裝備中</span>' : '<span class="badge">防具</span>'}
              </div>
              <div style="font-size:11px;color:#93c5fd;margin-top:2px;">防禦+${a.def} 魔防+${a.mdef}${a.grantsFly ? ' · 賦予飛行' : ''}</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${esc(a.description)}</div>
            </div>
          </div>`);
      }
    }

    if (this.backpackTab === 'all' || this.backpackTab === 'item') {
      for (const [iid, count] of Object.entries(state.inventory)) {
        if (count <= 0) continue;
        const itm = ITEMS[iid];
        if (!itm) continue;
        cards.push(`
          <div class="backpack-card">
            <img class="px-icon" src="${getItemIconUrl(iid)}" alt="${esc(itm.name)}" />
            <div style="flex:1;min-width:0;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                <strong style="font-size:13px;">${esc(itm.name)}</strong>
                <span class="badge badge-green">× ${count}</span>
              </div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${esc(itm.description)}</div>
            </div>
          </div>`);
      }
    }

    const tabs: Array<{ id: 'all' | 'weapon' | 'armor' | 'item'; label: string }> = [
      { id: 'all', label: '全部' },
      { id: 'weapon', label: '武器' },
      { id: 'armor', label: '防具' },
      { id: 'item', label: '消耗品' },
    ];

    return `
      <div class="modal-backdrop" data-backdrop-close="backpack">
        <div class="panel backpack-modal">
          <div class="modal-header">
            <strong style="font-size:16px;color:var(--accent-gold);">🎒 冒險者背包</strong>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <div class="job-modal-tabs">
                ${tabs
                  .map(
                    (t) =>
                      `<button class="btn ${this.backpackTab === t.id ? 'btn-gold' : ''}" data-bp-tab="${t.id}">${t.label}</button>`
                  )
                  .join('')}
              </div>
              <button class="btn modal-close-x" id="btn-backpack-x" aria-label="關閉">✕</button>
            </div>
          </div>
          <div class="modal-body">
            ${
              cards.length > 0
                ? `<div class="backpack-grid">${cards.join('')}</div>`
                : `<div class="backpack-empty">目前背包空空如也，擊敗敵人或過關即可掉落道具！</div>`
            }
          </div>
          <div class="modal-actions">
            <button class="btn btn-gold" id="btn-backpack-close">關閉背包</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderSaveModal(ctx: HudRenderContext): string {
    const slots = ctx.saveSlots ?? [null, null, null];
    const inGame = ctx.state.phase !== 'title';

    const slotCards = [0, 1, 2]
      .map((slotId) => {
        const summary = slots[slotId] ?? null;
        const isConfirming = this.confirmDeleteSlot === slotId;

        if (!summary) {
          return `
            <div class="save-slot-card empty">
              <div>
                <strong style="font-size:14px;">欄位 ${slotId + 1}</strong>
                <div style="font-size:12px;color:var(--text-muted);margin-top:2px;">空存檔欄位</div>
              </div>
              <div style="display:flex;gap:6px;">
                ${inGame ? `<button class="btn btn-gold" data-save-slot="${slotId}">💾 存檔</button>` : ''}
              </div>
            </div>`;
        }

        const timeLabel = new Date(summary.savedAt).toLocaleString('zh-TW', {
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        });

        return `
          <div class="save-slot-card">
            <div>
              <div style="font-size:14px;font-weight:700;color:var(--accent-gold);">
                欄位 ${slotId + 1} · ${esc(summary.stageName)}
              </div>
              <div style="font-size:12px;color:#cbd5e1;margin-top:3px;">
                最高 Lv.${summary.maxLevel} · 隊伍 ${summary.partyCount} 人 · 道具 ${summary.itemCount} 件
              </div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">
                儲存時間：${esc(timeLabel)}
              </div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
              ${inGame ? `<button class="btn btn-gold" data-save-slot="${slotId}">💾 覆寫</button>` : ''}
              <button class="btn btn-primary" data-load-slot="${slotId}">📂 讀檔</button>
              ${
                isConfirming
                  ? `<button class="btn" style="border-color:#ef4444;color:#fca5a5;" data-confirm-del="${slotId}">確認刪除</button>
                     <button class="btn" id="btn-cancel-del">取消</button>`
                  : `<button class="btn" data-del-slot="${slotId}">🗑 刪除</button>`
              }
            </div>
          </div>`;
      })
      .join('');

    return `
      <div class="modal-backdrop" data-backdrop-close="save">
        <div class="panel save-modal">
          <div class="modal-header">
            <strong style="font-size:16px;color:var(--accent-gold);">💾 冒險紀錄（3 欄位存檔 / 讀檔）</strong>
            <button class="btn modal-close-x" id="btn-save-x" aria-label="關閉">✕</button>
          </div>
          <div class="modal-body" style="display:flex;flex-direction:column;gap:10px;">
            ${slotCards}
          </div>
          <div class="modal-actions">
            <button class="btn" id="btn-save-close">關閉</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderCompendiumModal(): string {
    const tabs: Array<{
      id: 'races' | 'jobs' | 'statuses' | 'items' | 'enemies';
      label: string;
    }> = [
      { id: 'races', label: '種族' },
      { id: 'jobs', label: '職業與技能' },
      { id: 'statuses', label: '異常狀態' },
      { id: 'items', label: '道具裝備' },
      { id: 'enemies', label: '敵人' },
    ];

    let bodyHtml = '';
    if (this.compendiumTab === 'races') {
      bodyHtml = Object.values(RACES)
        .map((r) => {
          const spriteUrl = getUnitSpriteDataUrl(
            r.id,
            r.id === 'beastfolk' ? 'dragonkin' : undefined,
            'swordsman',
            'sword',
            'player',
            'idle1'
          );
          const imm =
            r.immuneStatuses.length > 0
              ? r.immuneStatuses.map((s) => STATUS_DEFS[s]?.name ?? s).join('、')
              : '無';
          return `
            <div class="compendium-card">
              <div class="icon-row">
                <img class="px-portrait" src="${spriteUrl}" alt="${esc(r.name)}" />
                <div>
                  <strong style="font-size:14px;color:var(--accent-gold);">${esc(r.name)}</strong>
                  <div style="font-size:11px;color:#93c5fd;">${r.defaultFly ? '🪽 天生飛行' : '地面步行'} · 熟練減免 ${Math.round(r.masteryDiscount * 100)}%</div>
                </div>
              </div>
              <div style="color:#cbd5e1;">${esc(r.description)}</div>
              <div style="font-size:11px;color:var(--text-muted);">免疫狀態：${esc(imm)}</div>
            </div>`;
        })
        .join('');
    } else if (this.compendiumTab === 'jobs') {
      bodyHtml = (Object.keys(JOBS) as JobId[])
        .map((jid) => {
          const j = JOBS[jid];
          const sampleStats = computeUnitStats('human', jid, '', '', undefined, 1);
          const spriteUrl = getUnitSpriteDataUrl(
            'human',
            undefined,
            jid,
            j.allowedWeapons[0] ?? 'sword',
            'player',
            'idle1'
          );
          const jobSkillsHtml = j.jobSkills
            .map((entry) => {
              const s = SKILLS[entry.skillId];
              if (!s) return '';
              const stName = s.statusEffect ? STATUS_DEFS[s.statusEffect]?.name : null;
              return `
                <div style="padding:4px 6px;border-radius:4px;background:rgba(30,41,59,0.7);border:1px solid rgba(148,163,184,0.2);">
                  <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;">
                    <strong>Lv.${entry.level} ${esc(s.name)}</strong>
                    <span style="color:#93c5fd;">MP ${s.mpCost} · 射程 ${s.rangeMin}-${s.rangeMax}${stName ? ` · ${esc(stName)}` : ''}</span>
                  </div>
                  <div style="font-size:10px;color:var(--text-muted);margin-top:1px;">${esc(s.description)}</div>
                </div>`;
            })
            .join('');
          return `
            <div class="compendium-card">
              <div class="icon-row">
                <img class="px-portrait" src="${spriteUrl}" alt="${esc(j.name)}" />
                <div>
                  <strong style="font-size:14px;color:var(--accent-gold);">${esc(j.name)}</strong>
                  <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:2px;">
                    <span class="badge">Tier ${j.tier}</span>
                    ${
                      j.exclusiveRace
                        ? `<span class="badge badge-gold">${esc(RACES[j.exclusiveRace].name)}專屬</span>`
                        : `<span class="badge">通用職業</span>`
                    }
                  </div>
                  <div style="font-size:10px;color:var(--text-muted);margin-top:2px;">${esc(j.role)} · ${esc(j.prereqDesc)}</div>
                </div>
              </div>
              <div style="color:#cbd5e1;">${esc(j.description)}</div>
              ${renderStatBars(sampleStats, true)}
              <div style="display:flex;flex-direction:column;gap:4px;margin-top:4px;">
                <div style="font-size:11px;font-weight:700;color:var(--accent-gold);">職業階梯技能（Lv.1–Lv.5）</div>
                ${jobSkillsHtml}
              </div>
            </div>`;
        })
        .join('');
    } else if (this.compendiumTab === 'statuses') {
      bodyHtml = Object.values(STATUS_DEFS)
        .map((st) => {
          const catLabel =
            st.category === 'buff' ? '增益' : st.category === 'debuff' ? '減益' : '特殊';
          return `
            <div class="compendium-card">
              <div class="icon-row" style="justify-content:space-between;">
                <div class="icon-row">
                  <img class="px-icon" src="${getStatusIconUrl(st.id)}" alt="${esc(st.name)}" />
                  <strong style="color:${st.colorHex};">${esc(st.name)}</strong>
                </div>
                <span class="badge">${catLabel} · ${st.defaultTurns}t</span>
              </div>
              <div style="color:#cbd5e1;">${esc(st.description)}</div>
            </div>`;
        })
        .join('');
    } else if (this.compendiumTab === 'items') {
      const wCards = Object.values(WEAPONS).map((w) => {
        const dSkill = w.defaultSkillId ? SKILLS[w.defaultSkillId] : null;
        return `
          <div class="compendium-card">
            <div class="icon-row">
              <img class="px-icon" src="${getWeaponIconUrl(w.weaponType, w.colorHex)}" alt="${esc(w.name)}" />
              <div>
                <strong style="color:var(--accent-gold);">${esc(w.name)}</strong>
                <div style="font-size:11px;color:#93c5fd;">武器 · ATK+${w.atk} MAG+${w.mag} 射程 ${w.rangeMin}-${w.rangeMax}</div>
              </div>
            </div>
            <div style="color:#cbd5e1;">${esc(w.description)}</div>
            ${
              dSkill
                ? `<div style="font-size:11px;color:#fde047;">代表共鳴技：<strong>${esc(dSkill.name)}</strong> — ${esc(dSkill.description)}</div>`
                : ''
            }
          </div>`;
      });
      const aCards = Object.values(ARMORS).map((a) => {
        const aSkill = SKILLS[a.armorSkillId];
        return `
          <div class="compendium-card">
            <div class="icon-row">
              <img class="px-icon" src="${getArmorIconUrl(a.id)}" alt="${esc(a.name)}" />
              <div>
                <strong style="color:#93c5fd;">${esc(a.name)}</strong>
                <div style="font-size:11px;color:#cbd5e1;">防具 · DEF+${a.def} MDEF+${a.mdef}${a.grantsFly ? ' · 飛行' : ''}</div>
              </div>
            </div>
            <div style="color:#cbd5e1;">${esc(a.description)}</div>
            ${
              aSkill
                ? `<div style="font-size:11px;color:#86efac;">防具專屬技：<strong>${esc(aSkill.name)}</strong> — ${esc(aSkill.description)}</div>`
                : ''
            }
          </div>`;
      });
      const iCards = Object.values(ITEMS).map(
        (itm) => `
          <div class="compendium-card">
            <div class="icon-row">
              <img class="px-icon" src="${getItemIconUrl(itm.id)}" alt="${esc(itm.name)}" />
              <div>
                <strong style="color:#86efac;">${esc(itm.name)}</strong>
                <div style="font-size:11px;color:#cbd5e1;">消耗品 · 射程 ${itm.range}</div>
              </div>
            </div>
            <div style="color:#cbd5e1;">${esc(itm.description)}</div>
          </div>`
      );
      bodyHtml = [...wCards, ...aCards, ...iCards].join('');
    } else {
      const seen = new Set<string>();
      const enemies = STAGES.flatMap((s) => s.enemies).filter((e) => {
        if (seen.has(e.name)) return false;
        seen.add(e.name);
        return true;
      });
      bodyHtml = enemies
        .map((e) => {
          const wType = WEAPONS[e.weaponId]?.weaponType ?? 'sword';
          const spriteUrl = getUnitSpriteDataUrl(
            e.race,
            e.subRace,
            e.job,
            wType,
            'enemy',
            'idle1',
            e.enemyVisual
          );
          const drops: string[] = [];
          if (e.dropWeaponId && WEAPONS[e.dropWeaponId]) drops.push(WEAPONS[e.dropWeaponId].name);
          if (e.dropArmorId && ARMORS[e.dropArmorId]) drops.push(ARMORS[e.dropArmorId].name);
          if (e.dropItems) {
            for (const d of e.dropItems) {
              if (ITEMS[d.itemId]) drops.push(`${ITEMS[d.itemId].name}×${d.qty}`);
            }
          }
          const skills = (e.extraSkills ?? []).map((sid) => SKILLS[sid]?.name ?? sid).join('、');
          return `
            <div class="compendium-card">
              <div class="icon-row">
                <img class="px-portrait" src="${spriteUrl}" alt="${esc(e.name)}" />
                <div>
                  <strong style="color:#fca5a5;">${esc(e.name)}</strong>
                  <div style="font-size:11px;color:#cbd5e1;">${esc(JOBS[e.job].name)} · EXP ${e.expReward ?? 75}</div>
                </div>
              </div>
              <div style="font-size:11px;color:#93c5fd;">特技：${esc(skills || '職業基礎技')}</div>
              <div style="font-size:11px;color:#fde047;">掉落：${esc(drops.join('、') || '無')}</div>
            </div>`;
        })
        .join('');
    }

    return `
      <div class="modal-backdrop" data-backdrop-close="compendium">
        <div class="panel compendium-modal">
          <div class="modal-header">
            <strong style="font-size:16px;color:var(--accent-gold);">📖 冒險者圖鑑</strong>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <div class="job-modal-tabs" style="flex-wrap:wrap;">
                ${tabs
                  .map(
                    (t) =>
                      `<button class="btn ${this.compendiumTab === t.id ? 'btn-gold' : ''}" data-comp-tab="${t.id}">${t.label}</button>`
                  )
                  .join('')}
              </div>
              <button class="btn modal-close-x" id="btn-compendium-x" aria-label="關閉">✕</button>
            </div>
          </div>
          <div class="modal-body">
            <div class="compendium-body">${bodyHtml}</div>
          </div>
          <div class="modal-actions">
            <button class="btn btn-gold" id="btn-compendium-close">關閉圖鑑</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderWorldMap(ctx: HudRenderContext): string {
    const { state } = ctx;
    const nodeById = new Map(WORLD_MAP_NODES.map((n) => [n.id, n]));

    const linesHtml = WORLD_MAP_NODES.flatMap((from) =>
      from.connectedTo.map((targetId) => {
        const to = nodeById.get(targetId);
        if (!to) return '';
        const isSide = to.kind === 'side' || from.kind === 'side';
        const stroke = isSide ? '#0891b2' : '#b45309';
        const dash = isSide ? 'stroke-dasharray="5,3"' : '';
        return `<line x1="${from.xPct}%" y1="${from.yPct}%" x2="${to.xPct}%" y2="${to.yPct}%" stroke="${stroke}" stroke-width="2.5" ${dash} />`;
      })
    ).join('');

    const nodesHtml = WORLD_MAP_NODES.map((node) => {
      const unlocked = isWorldNodeUnlocked(state, node.id);
      const cleared =
        node.stageIndex !== undefined && state.completedStages.includes(node.stageIndex);
      const kindBadge =
        node.kind === 'tavern'
          ? '🍺 銀秤酒館'
          : node.kind === 'trial'
          ? '🗼 無盡試煉'
          : node.kind === 'side'
          ? '🌿 支線'
          : '⚔️ 主線';
      const statusText = !unlocked
        ? '🔒 未解鎖'
        : node.kind === 'trial'
        ? `第 ${state.trialFloor ?? 1} 層`
        : cleared
        ? '✓ 已通關'
        : node.kind === 'tavern'
        ? '點擊進入商店'
        : '點擊出戰';

      return `
        <button class="worldmap-node ${node.kind} ${cleared ? 'cleared' : ''} ${
          unlocked ? '' : 'locked'
        }"
                data-world-node="${esc(node.id)}"
                style="left:${node.xPct}%;top:${node.yPct}%;"
                ${!unlocked ? 'disabled' : ''}>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;font-size:10px;font-weight:800;">
            <span>${kindBadge}</span>
            <span style="color:${cleared ? '#15803d' : unlocked ? '#92400e' : '#573b26'};">${statusText}</span>
          </div>
          <div style="font-size:13px;font-weight:800;margin-top:2px;">${esc(node.name)}</div>
          <div style="font-size:10px;opacity:0.82;margin-top:1px;">${esc(node.subtitle)}</div>
        </button>`;
    }).join('');

    const partySummary = state.units
      .filter((u) => u.team === 'player')
      .map((u) => `${u.name} Lv.${u.level}`)
      .join(' · ');

    return `
      <div class="worldmap-screen">
        <div class="panel worldmap-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <strong style="font-size:16px;color:var(--accent-gold);">🗺️ 艾爾多利亞大陸 — 分歧路線地圖</strong>
              <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">隊伍：${esc(partySummary)}</div>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <span class="badge badge-gold">💰 ${state.gold} G</span>
              <span class="badge">實線：主線劇情</span>
              <span class="badge" style="border-color:#06b6d4;color:#67e8f9;">虛線：支線委託</span>
            </div>
          </div>
          <div class="worldmap-scroll">
            <div class="worldmap-canvas">
              <svg class="worldmap-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
                ${linesHtml}
              </svg>
              ${nodesHtml}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private renderTavernModal(ctx: HudRenderContext): string {
    const { state } = ctx;
    const tabs: Array<{ id: 'weapon' | 'armor' | 'item' | 'recruit'; label: string }> = [
      { id: 'weapon', label: '武器' },
      { id: 'armor', label: '防具' },
      { id: 'item', label: '消耗品' },
      { id: 'recruit', label: '招募夥伴' },
    ];

    let cardsHtml = '';
    if (this.tavernTab === 'recruit') {
      cardsHtml = TAVERN_RECRUITS.map((r) => {
        const recruited = state.recruitedIds.includes(r.id);
        const canAfford = state.gold >= r.cost;
        const jobDef = JOBS[r.startingJob];
        const raceName = RACES[r.race]?.name ?? r.race;
        const disabled = recruited || !canAfford;
        return `
          <div class="backpack-card" style="justify-content:space-between;">
            <div class="icon-row" style="align-items:flex-start;flex:1;">
              <img class="px-portrait painted-portrait" src="${getCharacterPortraitUrl(r.name, r.race, r.startingJob)}" alt="${esc(r.name)}" />
              <div style="min-width:0;">
                <strong style="font-size:13px;">${esc(r.name)}</strong>
                <div style="font-size:11px;color:#93c5fd;margin-top:2px;">${esc(raceName)} · ${esc(jobDef.name)}</div>
                <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${esc(r.bio)}</div>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex-shrink:0;">
              <span class="badge badge-gold">${r.cost} G</span>
              <button class="btn btn-gold" data-recruit-id="${esc(r.id)}" style="padding:4px 10px;font-size:11px;" ${
                disabled ? 'disabled' : ''
              }>${recruited ? '已入隊' : canAfford ? '招募' : '金幣不足'}</button>
            </div>
          </div>`;
      }).join('');
    } else {
      const playerRef =
        state.units.find((u) => u.id === ctx.prepSelectedUnitId && u.team === 'player') ??
        state.units.find((u) => u.team === 'player');
      const refWeapon = playerRef ? WEAPONS[playerRef.weaponId] : null;
      const refArmor = playerRef ? ARMORS[playerRef.armorId] : null;
      const entries = TAVERN_CATALOG.filter((e) => e.kind === this.tavernTab);
      cardsHtml = entries
        .map((entry, idx) => {
          const canAfford = state.gold >= entry.price;
          let name = entry.id;
          let desc = '';
          let statsText = '';
          let iconUrl = '';
          let alreadyOwned = false;

          if (entry.kind === 'weapon' && WEAPONS[entry.id]) {
            const w = WEAPONS[entry.id];
            const wSkl = w.defaultSkillId ? SKILLS[w.defaultSkillId] : null;
            const dAtk = w.atk - (refWeapon?.atk ?? 0);
            const dMag = w.mag - (refWeapon?.mag ?? 0);
            const deltas = [formatStatDelta('ΔATK ', dAtk), formatStatDelta('ΔMAG ', dMag)].filter(Boolean).join(' ');
            name = w.name;
            desc = wSkl ? `專屬技【${wSkl.name}】：${wSkl.description}` : w.description;
            statsText = `攻擊+${w.atk} 魔攻+${w.mag} 射程 ${w.rangeMin}-${w.rangeMax}${deltas ? ` (${deltas})` : ''}`;
            iconUrl = getWeaponIconUrl(w.weaponType, w.colorHex);
            alreadyOwned = state.ownedWeapons.includes(entry.id);
          } else if (entry.kind === 'armor' && ARMORS[entry.id]) {
            const a = ARMORS[entry.id];
            const aSkl = SKILLS[a.armorSkillId];
            const dDef = a.def - (refArmor?.def ?? 0);
            const dMdef = a.mdef - (refArmor?.mdef ?? 0);
            const deltas = [formatStatDelta('ΔDEF ', dDef), formatStatDelta('ΔMDEF ', dMdef)].filter(Boolean).join(' ');
            name = a.name;
            desc = aSkl ? `防具技【${aSkl.name}】：${aSkl.description}` : a.description;
            statsText = `防禦+${a.def} 魔防+${a.mdef}${a.grantsFly ? ' · 賦予飛行' : ''}${deltas ? ` (${deltas})` : ''}`;
            iconUrl = getArmorIconUrl(entry.id);
            alreadyOwned = state.ownedArmors.includes(entry.id);
          } else if (entry.kind === 'item' && ITEMS[entry.id]) {
            const itm = ITEMS[entry.id];
            name = itm.name;
            desc = itm.description;
            statsText = `持有：${state.inventory[entry.id] ?? 0} 個`;
            iconUrl = getItemIconUrl(entry.id);
          }

          const disabled = !canAfford || alreadyOwned;
          return `
            <div class="backpack-card" style="justify-content:space-between;">
              <div class="icon-row" style="align-items:flex-start;flex:1;">
                ${iconUrl ? `<img class="px-icon" src="${iconUrl}" alt="${esc(name)}" />` : ''}
                <div style="min-width:0;">
                  <strong style="font-size:13px;">${esc(name)}</strong>
                  <div style="font-size:11px;color:#93c5fd;margin-top:2px;">${esc(statsText)}</div>
                  <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${esc(desc)}</div>
                </div>
              </div>
              <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex-shrink:0;">
                <span class="badge badge-gold">${entry.price} G</span>
                <button class="btn btn-gold" data-buy-idx="${idx}" style="padding:4px 10px;font-size:11px;" ${
                  disabled ? 'disabled' : ''
                }>${alreadyOwned ? '已擁有' : canAfford ? '購買' : '金幣不足'}</button>
              </div>
            </div>`;
        })
        .join('');
    }

    return `
      <div class="modal-backdrop" data-backdrop-close="tavern">
        <div class="panel tavern-modal">
          <div class="modal-header">
            <div>
              <strong style="font-size:16px;color:var(--accent-gold);">🍺 銀秤星紋酒館</strong>
              <span class="badge badge-gold" style="margin-left:8px;">💰 ${state.gold} G</span>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <div class="job-modal-tabs" style="flex-wrap:wrap;">
                ${tabs
                  .map(
                    (t) =>
                      `<button class="btn ${this.tavernTab === t.id ? 'btn-gold' : ''}" data-tavern-tab="${t.id}">${t.label}</button>`
                  )
                  .join('')}
              </div>
              <button class="btn modal-close-x" id="btn-tavern-x" aria-label="關閉">✕</button>
            </div>
          </div>
          <div class="modal-body">
            <div class="backpack-grid">${cardsHtml}</div>
          </div>
          <div class="modal-actions">
            <button class="btn btn-gold" id="btn-tavern-close">離開酒館</button>
          </div>
        </div>
      </div>
    `;
  }

  private bindDomEvents(ctx: HudRenderContext): void {
    const q = (id: string) => this.root.querySelector(`#${id}`);

    q('btn-rot-left')?.addEventListener('click', () => this.cb.onRotateLeft());
    q('btn-rot-right')?.addEventListener('click', () => this.cb.onRotateRight());
    q('btn-zoom-in')?.addEventListener('click', () => this.cb.onZoomIn?.());
    q('btn-zoom-out')?.addEventListener('click', () => this.cb.onZoomOut?.());
    q('btn-speed-toggle')?.addEventListener('click', () => this.cb.onToggleSpeed?.());
    q('btn-weather-toggle')?.addEventListener('click', () => this.cb.onCycleWeather?.());
    q('btn-danger-zone')?.addEventListener('click', () => this.cb.onToggleDangerZone?.());
    q('btn-sys-menu')?.addEventListener('click', () => {
      this.sysMenuOpen = !this.sysMenuOpen;
      if (this.lastCtx) this.render(this.lastCtx);
    });
    q('btn-toggle-unit-stats')?.addEventListener('click', () => {
      this.unitStatsExpanded = !this.unitStatsExpanded;
      if (this.lastCtx) this.render(this.lastCtx);
    });
    q('btn-mute')?.addEventListener('click', () => this.cb.onToggleMute());
    q('btn-title-mute')?.addEventListener('click', () => this.cb.onToggleMute());
    q('btn-start-battle')?.addEventListener('click', () => this.cb.onStartBattle());
    q('btn-new-game')?.addEventListener('click', () => this.cb.onNewGame?.());
    q('btn-continue-latest')?.addEventListener('click', () => this.cb.onContinueLatest?.());
    q('btn-return-title')?.addEventListener('click', () => this.cb.onReturnTitle?.());
    q('btn-open-worldmap')?.addEventListener('click', () => this.cb.onOpenWorldMap?.());

    this.root.querySelectorAll('[data-world-node]').forEach((el) => {
      el.addEventListener('click', () => {
        const nid = el.getAttribute('data-world-node');
        if (!nid) return;
        const node = WORLD_MAP_NODES.find((n) => n.id === nid);
        if (node?.kind === 'tavern') {
          this.tavernOpen = true;
          if (this.lastCtx) this.render(this.lastCtx);
        } else {
          this.cb.onEnterWorldNode?.(nid);
        }
      });
    });

    q('btn-open-tavern')?.addEventListener('click', () => {
      this.tavernOpen = true;
      if (this.lastCtx) this.render(this.lastCtx);
    });
    const closeTavern = () => {
      this.tavernOpen = false;
      if (this.lastCtx) this.render(this.lastCtx);
    };
    q('btn-tavern-close')?.addEventListener('click', closeTavern);
    q('btn-tavern-x')?.addEventListener('click', closeTavern);
    this.root.querySelectorAll('[data-tavern-tab]').forEach((el) => {
      el.addEventListener('click', () => {
        const tab = el.getAttribute('data-tavern-tab') as 'weapon' | 'armor' | 'item' | 'recruit' | null;
        if (tab) {
          this.tavernTab = tab;
          if (this.lastCtx) this.render(this.lastCtx);
        }
      });
    });
    this.root.querySelectorAll('[data-recruit-id]').forEach((el) => {
      el.addEventListener('click', () => {
        const rid = el.getAttribute('data-recruit-id');
        if (rid) this.cb.onRecruitHero?.(rid);
      });
    });
    this.root.querySelectorAll('[data-buy-idx]').forEach((el) => {
      el.addEventListener('click', () => {
        const idx = Number(el.getAttribute('data-buy-idx'));
        const entries = TAVERN_CATALOG.filter((e) => e.kind === this.tavernTab);
        const entry = entries[idx];
        if (entry) this.cb.onBuyShopItem?.(entry);
      });
    });

    const openSaveModal = () => {
      this.saveModalOpen = true;
      this.confirmDeleteSlot = null;
      if (this.lastCtx) this.render(this.lastCtx);
    };
    q('btn-open-save')?.addEventListener('click', openSaveModal);
    q('btn-title-load')?.addEventListener('click', openSaveModal);
    const closeSave = () => {
      this.saveModalOpen = false;
      this.confirmDeleteSlot = null;
      if (this.lastCtx) this.render(this.lastCtx);
    };
    q('btn-save-close')?.addEventListener('click', closeSave);
    q('btn-save-x')?.addEventListener('click', closeSave);

    this.root.querySelectorAll('[data-save-slot]').forEach((el) => {
      el.addEventListener('click', () => {
        const sid = Number(el.getAttribute('data-save-slot'));
        this.cb.onSaveSlot?.(sid);
      });
    });
    this.root.querySelectorAll('[data-load-slot]').forEach((el) => {
      el.addEventListener('click', () => {
        const sid = Number(el.getAttribute('data-load-slot'));
        this.saveModalOpen = false;
        this.cb.onLoadSlot?.(sid);
      });
    });
    this.root.querySelectorAll('[data-del-slot]').forEach((el) => {
      el.addEventListener('click', () => {
        this.confirmDeleteSlot = Number(el.getAttribute('data-del-slot'));
        if (this.lastCtx) this.render(this.lastCtx);
      });
    });
    q('btn-cancel-del')?.addEventListener('click', () => {
      this.confirmDeleteSlot = null;
      if (this.lastCtx) this.render(this.lastCtx);
    });
    this.root.querySelectorAll('[data-confirm-del]').forEach((el) => {
      el.addEventListener('click', () => {
        const sid = Number(el.getAttribute('data-confirm-del'));
        this.confirmDeleteSlot = null;
        this.cb.onDeleteSlot?.(sid);
      });
    });

    const openCompendium = () => {
      this.compendiumOpen = true;
      if (this.lastCtx) this.render(this.lastCtx);
    };
    q('btn-open-compendium')?.addEventListener('click', openCompendium);
    q('btn-title-compendium')?.addEventListener('click', openCompendium);
    const closeCompendium = () => {
      this.compendiumOpen = false;
      if (this.lastCtx) this.render(this.lastCtx);
    };
    q('btn-compendium-close')?.addEventListener('click', closeCompendium);
    q('btn-compendium-x')?.addEventListener('click', closeCompendium);
    this.root.querySelectorAll('[data-comp-tab]').forEach((el) => {
      el.addEventListener('click', () => {
        const tab = el.getAttribute('data-comp-tab') as typeof this.compendiumTab | null;
        if (tab) {
          this.compendiumTab = tab;
          if (this.lastCtx) this.render(this.lastCtx);
        }
      });
    });

    const openBackpack = () => {
      this.backpackOpen = !this.backpackOpen;
      if (this.lastCtx) this.render(this.lastCtx);
    };
    q('btn-open-backpack')?.addEventListener('click', openBackpack);
    q('btn-prep-backpack')?.addEventListener('click', openBackpack);
    const closeBackpack = () => {
      this.backpackOpen = false;
      if (this.lastCtx) this.render(this.lastCtx);
    };
    q('btn-backpack-close')?.addEventListener('click', closeBackpack);
    q('btn-backpack-x')?.addEventListener('click', closeBackpack);
    this.root.querySelectorAll('[data-bp-tab]').forEach((el) => {
      el.addEventListener('click', () => {
        const tab = el.getAttribute('data-bp-tab') as 'all' | 'weapon' | 'armor' | 'item' | null;
        if (tab) {
          this.backpackTab = tab;
          if (this.lastCtx) this.render(this.lastCtx);
        }
      });
    });

    q('btn-dlg-next')?.addEventListener('click', () => this.cb.onDialogueNext());
    q('btn-dlg-skip')?.addEventListener('click', () => this.cb.onDialogueSkip());
    q('btn-mid-dlg-next')?.addEventListener('click', () => this.cb.onMidDialogueNext?.());
    q('btn-mid-dlg-skip')?.addEventListener('click', () => this.cb.onMidDialogueSkip?.());

    // Backdrop tap-to-close for all closable modals
    this.root.querySelectorAll('[data-backdrop-close]').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target !== backdrop) return;
        const kind = backdrop.getAttribute('data-backdrop-close');
        if (kind === 'tavern') this.tavernOpen = false;
        else if (kind === 'save') {
          this.saveModalOpen = false;
          this.confirmDeleteSlot = null;
        } else if (kind === 'compendium') this.compendiumOpen = false;
        else if (kind === 'backpack') this.backpackOpen = false;
        else if (kind === 'job') {
          this.jobRingOpen = false;
          this.jobRingPreviewJob = null;
        }
        if (this.lastCtx) this.render(this.lastCtx);
      });
    });

    q('btn-toggle-prep-drawer')?.addEventListener('click', () => {
      this.prepDrawerOpen = !this.prepDrawerOpen;
      if (this.lastCtx) this.render(this.lastCtx);
    });

    // Prep events
    this.root.querySelectorAll('[data-toggle-deploy]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const uid = el.getAttribute('data-toggle-deploy');
        if (uid) this.cb.onToggleDeploy?.(uid);
      });
    });

    this.root.querySelectorAll('[data-prep-unit]').forEach((el) => {
      el.addEventListener('click', () => {
        const uid = el.getAttribute('data-prep-unit');
        if (uid) this.cb.onPrepSelectUnit(uid);
      });
    });

    const selectedPrepUnit =
      ctx.state.units.find((u) => u.id === ctx.prepSelectedUnitId) ??
      ctx.state.units.find((u) => u.team === 'player');
    const selectedPrepId = selectedPrepUnit?.id ?? '';

    q('btn-open-job-ring')?.addEventListener('click', () => {
      this.jobRingOpen = true;
      this.jobModalTab = 'tree';
      this.jobRingPreviewJob = selectedPrepUnit?.job ?? 'swordsman';
      if (this.lastCtx) this.render(this.lastCtx);
    });

    q('btn-tab-tree')?.addEventListener('click', () => {
      this.jobModalTab = 'tree';
      if (this.lastCtx) this.render(this.lastCtx);
    });

    q('btn-tab-ring')?.addEventListener('click', () => {
      this.jobModalTab = 'ring';
      if (this.lastCtx) this.render(this.lastCtx);
    });

    const closeJobRing = () => {
      this.jobRingOpen = false;
      this.jobRingPreviewJob = null;
      if (this.lastCtx) this.render(this.lastCtx);
    };
    q('btn-job-ring-cancel')?.addEventListener('click', closeJobRing);
    q('btn-job-ring-x')?.addEventListener('click', closeJobRing);

    q('btn-job-ring-confirm')?.addEventListener('click', () => {
      const targetJob = this.jobRingPreviewJob;
      this.jobRingOpen = false;
      this.jobRingPreviewJob = null;
      if (selectedPrepId && targetJob) {
        this.cb.onPrepChangeJob(selectedPrepId, targetJob);
      } else if (this.lastCtx) {
        this.render(this.lastCtx);
      }
    });

    this.root.querySelectorAll('[data-ring-job]').forEach((el) => {
      el.addEventListener('click', () => {
        const jid = el.getAttribute('data-ring-job') as JobId | null;
        if (jid) {
          this.jobRingPreviewJob = jid;
          if (this.lastCtx) this.render(this.lastCtx);
        }
      });
    });

    q('sel-job')?.addEventListener('change', (e) => {
      const val = (e.target as HTMLSelectElement).value as JobId;
      if (selectedPrepId) this.cb.onPrepChangeJob(selectedPrepId, val);
    });
    q('sel-subjob')?.addEventListener('change', (e) => {
      const val = (e.target as HTMLSelectElement).value as JobId | '';
      if (selectedPrepId) this.cb.onSetSubJob?.(selectedPrepId, val || undefined);
    });
    q('sel-reaction')?.addEventListener('change', (e) => {
      const val = (e.target as HTMLSelectElement).value;
      if (selectedPrepId) this.cb.onSetReaction?.(selectedPrepId, val || undefined);
    });
    q('sel-passive')?.addEventListener('change', (e) => {
      const val = (e.target as HTMLSelectElement).value;
      if (selectedPrepId) this.cb.onSetPassive?.(selectedPrepId, val || undefined);
    });
    q('sel-weapon')?.addEventListener('change', (e) => {
      const val = (e.target as HTMLSelectElement).value;
      if (selectedPrepId && val) this.cb.onPrepChangeWeapon(selectedPrepId, val);
    });
    q('sel-armor')?.addEventListener('change', (e) => {
      const val = (e.target as HTMLSelectElement).value;
      if (selectedPrepId && val) this.cb.onPrepChangeArmor(selectedPrepId, val);
    });
    q('btn-unequip-weapon')?.addEventListener('click', () => {
      if (selectedPrepId) this.cb.onPrepUnequipWeapon?.(selectedPrepId);
    });
    q('btn-unequip-armor')?.addEventListener('click', () => {
      if (selectedPrepId) this.cb.onPrepUnequipArmor?.(selectedPrepId);
    });

    // Battle actions
    q('btn-act-move')?.addEventListener('click', () => this.cb.onSelectActionMode('move'));
    q('btn-act-attack')?.addEventListener('click', () => this.cb.onSelectActionMode('attack'));
    q('btn-act-skill')?.addEventListener('click', () => this.cb.onSelectActionMode('skill'));
    q('btn-act-item')?.addEventListener('click', () => this.cb.onSelectActionMode('item'));
    q('btn-act-wait')?.addEventListener('click', () => this.cb.onSelectActionMode('facing'));
    q('btn-undo-move')?.addEventListener('click', () => this.cb.onUndoMove?.());
    q('btn-cancel-mode')?.addEventListener('click', () => this.cb.onSelectActionMode('idle'));
    q('btn-cancel-performing')?.addEventListener('click', () => this.cb.onCancelPerforming?.());
    q('btn-toggle-battle-log')?.addEventListener('click', () => {
      this.battleLogOpen = !this.battleLogOpen;
      if (this.lastCtx) this.render(this.lastCtx);
    });
    q('btn-close-battle-log')?.addEventListener('click', () => {
      this.battleLogOpen = false;
      if (this.lastCtx) this.render(this.lastCtx);
    });
    q('btn-dismiss-tip')?.addEventListener('click', () => {
      this.prologueTipDismissed = true;
      if (this.lastCtx) this.render(this.lastCtx);
    });
    this.root.querySelectorAll('[data-skill-filter]').forEach((el) => {
      el.addEventListener('click', () => {
        const f = el.getAttribute('data-skill-filter') as
          | 'all'
          | 'innate'
          | 'subjob'
          | 'equip'
          | 'mastered'
          | null;
        if (f) {
          this.skillFilter = f;
          if (this.lastCtx) this.render(this.lastCtx);
        }
      });
    });

    this.root.querySelectorAll('[data-skill-id]').forEach((el) => {
      el.addEventListener('click', () => {
        const sid = el.getAttribute('data-skill-id');
        if (sid) this.cb.onSelectSkill(sid);
      });
    });

    this.root.querySelectorAll('[data-item-id]').forEach((el) => {
      el.addEventListener('click', () => {
        const iid = el.getAttribute('data-item-id');
        if (iid) this.cb.onSelectItem(iid);
      });
    });

    this.root.querySelectorAll('[data-facing]').forEach((el) => {
      el.addEventListener('click', () => {
        const f = Number(el.getAttribute('data-facing')) as Facing;
        this.cb.onConfirmWaitFacing(f);
      });
    });

    // Modal
    q('btn-next-trial')?.addEventListener('click', () => this.cb.onNextTrialFloor?.());
    q('btn-next-stage')?.addEventListener('click', () => this.cb.onNextStage());
    q('btn-retry-stage')?.addEventListener('click', () => this.cb.onRetryStage());
    q('btn-restart-campaign')?.addEventListener('click', () => this.cb.onRestartCampaign());
  }
}
