import { RACES, WEAPONS } from '../data/gameData';
import type { BattleState, Facing, UnitState } from '../types/game';
import {
  canUnitAct,
  canUnitCastSkill,
  canUnitMove,
  getAvailableSkills,
  hasStatus,
  previewAction,
} from './combat';
import {
  computeFacingToward,
  getReachableTiles,
  getTargetableTiles,
  getTile,
  manhattan,
} from './grid';

export interface AIDecision {
  moveTo: { x: number; z: number } | null;
  action:
    | { type: 'attack'; targetX: number; targetZ: number }
    | { type: 'skill'; skillId: string; targetX: number; targetZ: number }
    | { type: 'wait' };
  endFacing: Facing;
}

export function decideAIAction(state: BattleState, aiUnit: UnitState): AIDecision {
  const isCharmed = hasStatus(aiUnit, 'charm');
  // Charmed unit treats its own original team as opponents!
  const opponents = state.units.filter((u) => {
    if (!u.alive || u.id === aiUnit.id) return false;
    return isCharmed ? u.team === aiUnit.team : u.team !== aiUnit.team;
  });

  if (opponents.length === 0 || hasStatus(aiUnit, 'sleep') || hasStatus(aiUnit, 'petrify') || hasStatus(aiUnit, 'performing')) {
    return { moveTo: null, action: { type: 'wait' }, endFacing: aiUnit.facing };
  }

  const canMove = canUnitMove(aiUnit);
  const canAct = canUnitAct(aiUnit);
  const reachable = canMove ? getReachableTiles(state.map, state.units, aiUnit) : [];
  const candidatePositions = [{ x: aiUnit.x, z: aiUnit.z }, ...reachable];

  if (!canAct) {
    // Can still reposition if only disabled (not immobilized)
    return { moveTo: null, action: { type: 'wait' }, endFacing: aiUnit.facing };
  }

  const weapon = WEAPONS[aiUnit.weaponId];
  const skills = getAvailableSkills(aiUnit).filter(
    (s) => aiUnit.stats.mp >= s.skill.mpCost && canUnitCastSkill(aiUnit, s.skill)
  );

  let bestScore = -Infinity;
  let bestDecision: AIDecision = {
    moveTo: null,
    action: { type: 'wait' },
    endFacing: aiUnit.facing,
  };

  for (const pos of candidatePositions) {
    const posTile = getTile(state.map, pos.x, pos.z);
    const heightBonus = (posTile?.height ?? 1) * 3;
    const simUnit: UnitState = { ...aiUnit, x: pos.x, z: pos.z };

    // 1. Evaluate basic attack (supports bare-handed when weaponId === '')
    const atkRangeMin = weapon ? weapon.rangeMin : 1;
    const atkRangeMax = weapon ? weapon.rangeMax : 1;
    const atkVRange = weapon ? weapon.vRange : 1;
    const isBow = weapon?.weaponType === 'bow';
    const atkTiles = getTargetableTiles(
      state.map,
      pos.x,
      pos.z,
      atkRangeMin,
      atkRangeMax,
      atkVRange,
      isBow
    );
    for (const opp of opponents) {
      if (!atkTiles.some((t) => t.x === opp.x && t.z === opp.z)) continue;
      const prev = previewAction(state, simUnit, opp);
      const killBonus = prev.expectedAmount >= opp.stats.hp ? 200 : 0;
      const backBonus = prev.facingRelation === 'back' ? 20 : prev.facingRelation === 'side' ? 10 : 0;
      const score = prev.expectedAmount * 2 + killBonus + backBonus + heightBonus;
      if (score > bestScore) {
        bestScore = score;
        bestDecision = {
          moveTo: pos.x === aiUnit.x && pos.z === aiUnit.z ? null : pos,
          action: { type: 'attack', targetX: opp.x, targetZ: opp.z },
          endFacing: computeFacingToward(pos.x, pos.z, opp.x, opp.z, aiUnit.facing),
        };
      }
    }

    // 2. Evaluate skills (avoid redundant/immune debuffs)
    for (const sInfo of skills) {
      const skl = sInfo.skill;
      if (skl.targetType !== 'enemy') continue;
      const sklTiles = getTargetableTiles(
        state.map,
        pos.x,
        pos.z,
        skl.rangeMin,
        skl.rangeMax,
        skl.vRange,
        skl.heightRangeBonus
      );
      for (const opp of opponents) {
        if (!sklTiles.some((t) => t.x === opp.x && t.z === opp.z)) continue;

        if (skl.damageType === 'debuff' && skl.statusEffect) {
          if (RACES[opp.race].immuneStatuses.includes(skl.statusEffect)) continue;
          if (hasStatus(opp, skl.statusEffect)) continue;
        }

        const prev = previewAction(state, simUnit, opp, skl.id);
        const killBonus = prev.expectedAmount >= opp.stats.hp ? 210 : 0;
        const debuffScore =
          skl.statusEffect && !hasStatus(opp, skl.statusEffect) && !RACES[opp.race].immuneStatuses.includes(skl.statusEffect)
            ? skl.damageType === 'debuff'
              ? 55
              : 24
            : 0;
        const score = prev.expectedAmount * 2.1 + killBonus + debuffScore + heightBonus - skl.mpCost * 0.3;
        if (score > bestScore) {
          bestScore = score;
          bestDecision = {
            moveTo: pos.x === aiUnit.x && pos.z === aiUnit.z ? null : pos,
            action: { type: 'skill', skillId: skl.id, targetX: opp.x, targetZ: opp.z },
            endFacing: computeFacingToward(pos.x, pos.z, opp.x, opp.z, aiUnit.facing),
          };
        }
      }
    }
  }

  // Advance toward nearest opponent if no target in range
  if (bestScore === -Infinity) {
    let minDist = Infinity;
    let bestMove: { x: number; z: number } | null = null;
    let nearestOpp = opponents[0];

    for (const pos of candidatePositions) {
      for (const opp of opponents) {
        const d = manhattan(pos, { x: opp.x, z: opp.z });
        if (d < minDist) {
          minDist = d;
          bestMove = pos.x === aiUnit.x && pos.z === aiUnit.z ? null : pos;
          nearestOpp = opp;
        }
      }
    }

    const finalX = bestMove?.x ?? aiUnit.x;
    const finalZ = bestMove?.z ?? aiUnit.z;
    bestDecision = {
      moveTo: bestMove,
      action: { type: 'wait' },
      endFacing: computeFacingToward(finalX, finalZ, nearestOpp.x, nearestOpp.z, aiUnit.facing),
    };
  }

  return bestDecision;
}
