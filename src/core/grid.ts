import type { Facing, MapData, TileData, UnitState } from '../types/game';

export interface GridPos {
  x: number;
  z: number;
}

export function getTile(map: MapData, x: number, z: number): TileData | undefined {
  if (x < 0 || z < 0 || x >= map.width || z >= map.depth) return undefined;
  return map.tiles[z * map.width + x];
}

export function getUnitAt(units: UnitState[], x: number, z: number, ignoreUnitId?: string): UnitState | undefined {
  return units.find((u) => u.alive && u.id !== ignoreUnitId && u.x === x && u.z === z);
}

export function manhattan(a: GridPos, b: GridPos): number {
  return Math.abs(a.x - b.x) + Math.abs(a.z - b.z);
}

/**
 * 判斷兩個相鄰格子間是否可移動
 * - 飛行單位：可跨越深淵與高度差，僅不可進入 flyable=false (高牆)
 * - 步行單位：不可進入 walkable=false，且相鄰格高度差需 <= unit.stats.jump，不可穿過敵方單位
 */
export function canTraverseStep(
  _map: MapData,
  units: UnitState[],
  mover: UnitState,
  from: TileData,
  to: TileData
): boolean {
  if (mover.canFly) {
    return to.flyable;
  }
  if (!to.walkable) return false;
  if (Math.abs(to.height - from.height) > mover.stats.jump) return false;
  const occupant = getUnitAt(units, to.x, to.z, mover.id);
  if (occupant && occupant.team !== mover.team) return false;
  return true;
}

/**
 * 判斷單位是否可「停留」在該格子上（飛行單位也不可停在深淵/牆體/其他單位上）
 */
export function canStandOn(_map: MapData, units: UnitState[], mover: UnitState, tile: TileData): boolean {
  if (!tile.walkable) return false;
  const occupant = getUnitAt(units, tile.x, tile.z, mover.id);
  return !occupant;
}

/**
 * Dijkstra Flood-Fill 計算所有可移動停留格
 */
export function getReachableTiles(map: MapData, units: UnitState[], mover: UnitState): GridPos[] {
  const start = getTile(map, mover.x, mover.z);
  if (!start) return [];

  const maxMove = mover.stats.move;
  const key = (x: number, z: number) => `${x},${z}`;
  const dist = new Map<string, number>();
  const queue: Array<{ x: number; z: number; cost: number }> = [{ x: mover.x, z: mover.z, cost: 0 }];
  dist.set(key(mover.x, mover.z), 0);

  const dirs = [
    { dx: 0, dz: -1 },
    { dx: 1, dz: 0 },
    { dx: 0, dz: 1 },
    { dx: -1, dz: 0 },
  ];

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const curr = queue.shift()!;
    const currTile = getTile(map, curr.x, curr.z)!;

    for (const d of dirs) {
      const nx = curr.x + d.dx;
      const nz = curr.z + d.dz;
      const nextTile = getTile(map, nx, nz);
      if (!nextTile) continue;
      if (!canTraverseStep(map, units, mover, currTile, nextTile)) continue;

      const stepCost = mover.canFly ? 1 : nextTile.moveCost;
      const nextCost = curr.cost + stepCost;
      if (nextCost > maxMove) continue;

      const k = key(nx, nz);
      const prev = dist.get(k);
      if (prev === undefined || nextCost < prev) {
        dist.set(k, nextCost);
        queue.push({ x: nx, z: nz, cost: nextCost });
      }
    }
  }

  const results: GridPos[] = [];
  for (const k of dist.keys()) {
    const [xs, zs] = k.split(',');
    const x = Number(xs);
    const z = Number(zs);
    if (x === mover.x && z === mover.z) continue;
    const t = getTile(map, x, z);
    if (t && canStandOn(map, units, mover, t)) {
      results.push({ x, z });
    }
  }
  return results;
}

/**
 * A* 尋路：回傳從起點到終點的格子路徑（含終點，不含起點）
 */
export function findPath(
  map: MapData,
  units: UnitState[],
  mover: UnitState,
  goalX: number,
  goalZ: number
): GridPos[] {
  const goalTile = getTile(map, goalX, goalZ);
  if (!goalTile || !canStandOn(map, units, mover, goalTile)) return [];

  const key = (x: number, z: number) => `${x},${z}`;
  const startKey = key(mover.x, mover.z);
  const goalKey = key(goalX, goalZ);

  const open: Array<{ x: number; z: number; g: number; f: number }> = [
    { x: mover.x, z: mover.z, g: 0, f: manhattan({ x: mover.x, z: mover.z }, { x: goalX, z: goalZ }) },
  ];
  const gScore = new Map<string, number>([[startKey, 0]]);
  const cameFrom = new Map<string, GridPos>();

  const dirs = [
    { dx: 0, dz: -1 },
    { dx: 1, dz: 0 },
    { dx: 0, dz: 1 },
    { dx: -1, dz: 0 },
  ];

  while (open.length > 0) {
    open.sort((a, b) => a.f - b.f);
    const curr = open.shift()!;
    const currKey = key(curr.x, curr.z);
    if (currKey === goalKey) {
      const path: GridPos[] = [];
      let trace: GridPos | undefined = { x: goalX, z: goalZ };
      while (trace && key(trace.x, trace.z) !== startKey) {
        path.unshift(trace);
        trace = cameFrom.get(key(trace.x, trace.z));
      }
      return path;
    }

    const currTile = getTile(map, curr.x, curr.z)!;
    for (const d of dirs) {
      const nx = curr.x + d.dx;
      const nz = curr.z + d.dz;
      const nextTile = getTile(map, nx, nz);
      if (!nextTile) continue;
      if (!canTraverseStep(map, units, mover, currTile, nextTile)) continue;

      const stepCost = mover.canFly ? 1 : nextTile.moveCost;
      const tentativeG = curr.g + stepCost;
      if (tentativeG > mover.stats.move) continue;

      const nk = key(nx, nz);
      const prevG = gScore.get(nk);
      if (prevG === undefined || tentativeG < prevG) {
        cameFrom.set(nk, { x: curr.x, z: curr.z });
        gScore.set(nk, tentativeG);
        open.push({
          x: nx,
          z: nz,
          g: tentativeG,
          f: tentativeG + manhattan({ x: nx, z: nz }, { x: goalX, z: goalZ }),
        });
      }
    }
  }
  return [];
}

/**
 * 計算高低差對射程的加成與可攻擊格列表
 */
export function getTargetableTiles(
  map: MapData,
  fromX: number,
  fromZ: number,
  rangeMin: number,
  rangeMax: number,
  vRange: number,
  heightRangeBonus: boolean
): GridPos[] {
  const origin = getTile(map, fromX, fromZ);
  if (!origin) return [];

  const result: GridPos[] = [];
  for (const tile of map.tiles) {
    const dist = Math.abs(tile.x - fromX) + Math.abs(tile.z - fromZ);
    const deltaH = origin.height - tile.height;
    let effectiveMax = rangeMax;
    if (heightRangeBonus) {
      if (deltaH >= 2) effectiveMax += Math.min(2, Math.floor(deltaH / 2));
      else if (deltaH <= -3) effectiveMax = Math.max(rangeMin, rangeMax - 1);
    }
    if (dist < rangeMin || dist > effectiveMax) continue;
    if (Math.abs(deltaH) > vRange) continue;
    result.push({ x: tile.x, z: tile.z });
  }
  return result;
}

/**
 * 計算高低差傷害倍率：每層 ±5%，上限 ±25%
 */
export function getElevationMultiplier(attackerHeight: number, targetHeight: number): {
  diff: number;
  multiplier: number;
  label: string;
} {
  const diff = attackerHeight - targetHeight;
  const multiplier = Math.max(0.75, Math.min(1.25, 1 + diff * 0.05));
  let label = '平地對等';
  if (diff > 0) label = `高地優勢 +${diff}層 (${Math.round((multiplier - 1) * 100)}%)`;
  else if (diff < 0) label = `低地劣勢 ${diff}層 (${Math.round((multiplier - 1) * 100)}%)`;
  return { diff, multiplier, label };
}

/**
 * 計算水平面面向關係（正面 / 側面 / 背面）
 * Facing: 0: North (-Z), 1: East (+X), 2: South (+Z), 3: West (-X)
 */
export function getFacingRelation(
  attackerX: number,
  attackerZ: number,
  targetX: number,
  targetZ: number,
  targetFacing: Facing
): {
  relation: 'front' | 'side' | 'back';
  multiplier: number;
  label: string;
} {
  const vx = attackerX - targetX;
  const vz = attackerZ - targetZ;
  if (vx === 0 && vz === 0) {
    return { relation: 'front', multiplier: 1.0, label: '正面 (1.0x)' };
  }

  const fVec =
    targetFacing === 0
      ? { x: 0, z: -1 }
      : targetFacing === 1
      ? { x: 1, z: 0 }
      : targetFacing === 2
      ? { x: 0, z: 1 }
      : { x: -1, z: 0 };

  const dot = vx * fVec.x + vz * fVec.z;
  const cross = Math.abs(vx * fVec.z - vz * fVec.x);

  if (dot > 0 && dot >= cross) {
    return { relation: 'front', multiplier: 1.0, label: '正面攻擊 (1.0x)' };
  }
  if (dot < 0 && Math.abs(dot) > cross) {
    return { relation: 'back', multiplier: 1.35, label: '背面背刺 (1.35x)' };
  }
  return { relation: 'side', multiplier: 1.15, label: '側面夾擊 (1.15x)' };
}

export function computeFacingToward(fromX: number, fromZ: number, toX: number, toZ: number, fallback: Facing): Facing {
  const dx = toX - fromX;
  const dz = toZ - fromZ;
  if (dx === 0 && dz === 0) return fallback;
  if (Math.abs(dx) >= Math.abs(dz)) {
    return dx > 0 ? 1 : 3;
  }
  return dz > 0 ? 2 : 0;
}
