import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import fs from 'node:fs';
import { buildSync } from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const tmpBundlePath = path.join(__dirname, '.tmp-core-bundle.mjs');

// Bundle TypeScript core + data modules to ESM for headless Node testing
buildSync({
  stdin: {
    contents: `
      export * from './src/data/gameData.ts';
      export * from './src/core/grid.ts';
      export * from './src/core/combat.ts';
      export * from './src/core/ai.ts';
    `,
    resolveDir: rootDir,
    loader: 'ts',
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: tmpBundlePath,
});

const core = await import(pathToFileURL(tmpBundlePath).href);
fs.unlinkSync(tmpBundlePath);

let passed = 0;
function runTest(name, fn) {
  fn();
  passed += 1;
  console.log(`✓ ${name}`);
}

// 1. 4-race / 22-job data integrity
runTest('4 races & 22 jobs data integrity', () => {
  const raceIds = Object.keys(core.RACES);
  assert.deepEqual(raceIds.sort(), ['automaton', 'beastfolk', 'elf', 'human']);

  const jobIds = Object.keys(core.JOBS);
  assert.equal(jobIds.length, 22);
  for (const jId of jobIds) {
    assert.ok(core.SKILLS[core.JOBS[jId].innateSkillId], `Job ${jId} innate skill exists`);
  }
  assert.ok(Object.keys(core.WEAPONS).length >= 8, 'At least 8 weapons defined');
  assert.ok(core.STAGES.length >= 5, 'At least 5 stages defined');
});

// 2. Walking vs Flying A* pathfinding (cannot land on chasm)
runTest('Walking vs Flying A* pathfinding & chasm landing guard', () => {
  // 5x1 bridge map: (0,0) grass h=1 -> (1,0) chasm -> (2,0) chasm -> (3,0) grass h=1 -> (4,0) wall
  const tiles = [
    { x: 0, z: 0, height: 1, terrain: 'grass', walkable: true, flyable: true, blocksLOS: false, moveCost: 1 },
    { x: 1, z: 0, height: 0, terrain: 'chasm', walkable: false, flyable: true, blocksLOS: false, moveCost: 1 },
    { x: 2, z: 0, height: 0, terrain: 'chasm', walkable: false, flyable: true, blocksLOS: false, moveCost: 1 },
    { x: 3, z: 0, height: 1, terrain: 'grass', walkable: true, flyable: true, blocksLOS: false, moveCost: 1 },
    { x: 4, z: 0, height: 4, terrain: 'wall', walkable: false, flyable: false, blocksLOS: true, moveCost: 99 },
  ];
  const map = {
    id: 'test_chasm',
    name: 'Test Chasm',
    width: 5,
    depth: 1,
    tiles,
    deploymentTiles: [{ x: 0, z: 0 }],
    enemies: [],
    introDialogue: [],
    rewardWeapons: [],
    rewardItems: {},
  };

  const walker = {
    id: 'u_walk',
    name: 'Walker',
    team: 'player',
    race: 'human',
    job: 'swordsman',
    x: 0,
    z: 0,
    facing: 1,
    canFly: false,
    stats: { hp: 100, maxHp: 100, mp: 20, maxMp: 20, atk: 20, mag: 10, def: 10, mdef: 10, spd: 10, move: 4, jump: 2 },
    weaponId: 'wpn_mithril_blade',
    armorId: 'arm_traveler',
    skillUsage: {},
    masteredSkills: [],
    statuses: [],
    ct: 0,
    hasMoved: false,
    hasActed: false,
    alive: true,
  };

  const flyer = { ...walker, id: 'u_fly', name: 'Flyer', race: 'elf', canFly: true };

  const walkReach = core.getReachableTiles(map, [walker], walker);
  assert.equal(walkReach.length, 0, 'Walker cannot cross chasm');

  const flyReach = core.getReachableTiles(map, [flyer], flyer);
  assert.deepEqual(flyReach, [{ x: 3, z: 0 }], 'Flyer crosses chasm and can ONLY land on walkable tile (3,0), never chasm or wall');

  const flyPath = core.findPath(map, [flyer], flyer, 3, 0);
  assert.equal(flyPath.length, 3, 'Flyer A* path crosses (1,0)->(2,0)->(3,0)');
  assert.deepEqual(flyPath[flyPath.length - 1], { x: 3, z: 0 });
});

// 3. Elevation & Backstab damage modifiers
runTest('Elevation (±5%/level, capped ±25%) & Backstab (1.35x) modifiers', () => {
  const high = core.getElevationMultiplier(8, 1); // +7 -> capped +25%
  assert.equal(high.multiplier, 1.25);

  const low = core.getElevationMultiplier(1, 8); // -7 -> capped -25%
  assert.equal(low.multiplier, 0.75);

  // Target at (2,2) facing East (+X, facing=1):
  // Attacker at (3,2) -> front (1.0x)
  // Attacker at (1,2) -> back (1.35x)
  // Attacker at (2,1) -> side (1.15x)
  assert.equal(core.getFacingRelation(3, 2, 2, 2, 1).relation, 'front');
  assert.equal(core.getFacingRelation(1, 2, 2, 2, 1).relation, 'back');
  assert.equal(core.getFacingRelation(1, 2, 2, 2, 1).multiplier, 1.35);
  assert.equal(core.getFacingRelation(2, 1, 2, 2, 1).relation, 'side');
  assert.equal(core.getFacingRelation(2, 1, 2, 2, 1).multiplier, 1.15);
});

// 4. Weapon x Job cross-skill unlock
runTest('Weapon x Job cross-skill unlock (same weapon unlocks different skills per job)', () => {
  const state = core.createInitialBattleState(0);
  const rein = state.units.find((u) => u.team === 'player' && u.race === 'human');
  assert.ok(rein, 'Human player unit exists');

  // Equip Sunfire Sword as Swordsman -> unlocks skl_arcane_slash
  core.switchUnitJob(state, rein.id, 'swordsman');
  assert.equal(core.equipWeapon(state, rein.id, 'wpn_sunfire_sword'), true);
  let skills = core.getAvailableSkills(rein).map((s) => s.skill.id);
  assert.ok(skills.includes('skl_arcane_slash'), 'Swordsman + Sunfire Sword unlocks skl_arcane_slash');
  assert.ok(!skills.includes('skl_armor_break'));

  // Unlock Thief for Rein (Stage 0 cleared + Hunter Lv.2), then switch to Thief with same Sunfire Sword -> unlocks skl_armor_break instead
  state.completedStages = [0];
  rein.jobLevels.hunter = 2;
  core.switchUnitJob(state, rein.id, 'thief');
  assert.equal(rein.job, 'thief', 'Rein switched to unlocked Thief');
  assert.equal(rein.weaponId, 'wpn_sunfire_sword', 'Sunfire Sword stays equipped on Thief');
  skills = core.getAvailableSkills(rein).map((s) => s.skill.id);
  assert.ok(skills.includes('skl_armor_break'), 'Thief + Sunfire Sword unlocks skl_armor_break');
});

// 5. N-cast permanent skill mastery & persistence after swapping weapons/jobs
runTest('N-cast permanent skill mastery & persistence across weapon/job swaps', () => {
  const state = core.createInitialBattleState(0);
  state.phase = 'battle';
  const rein = state.units.find((u) => u.team === 'player' && u.race === 'human'); // Human -> 2 casts required for base 3
  const enemy = state.units.find((u) => u.team === 'enemy');
  assert.ok(rein && enemy);

  core.switchUnitJob(state, rein.id, 'swordsman');
  core.equipWeapon(state, rein.id, 'wpn_sunfire_sword');
  enemy.stats.hp = 9999;
  enemy.stats.maxHp = 9999;
  rein.x = enemy.x - 1;
  rein.z = enemy.z;
  rein.stats.mp = 100;

  // Cast 1: progress (1/2)
  rein.hasActed = false;
  let events = core.executeSkill(state, rein.id, 'skl_arcane_slash', enemy.x, enemy.z);
  assert.ok(events.some((e) => e.type === 'mastery_progress'), 'First cast emits mastery_progress');
  assert.ok(!rein.masteredSkills.includes('skl_arcane_slash'));

  // Cast 2: mastered! (2/2)
  rein.hasActed = false;
  events = core.executeSkill(state, rein.id, 'skl_arcane_slash', enemy.x, enemy.z);
  assert.ok(events.some((e) => e.type === 'skill_mastered'), 'Second cast emits skill_mastered for Human');
  assert.ok(rein.masteredSkills.includes('skl_arcane_slash'));

  // Swap to a different weapon AND switch job to Mage -> skl_arcane_slash MUST persist!
  core.unequipWeapon(state, rein.id);
  core.switchUnitJob(state, rein.id, 'mage');
  const mageSkills = core.getAvailableSkills(rein);
  const persisted = mageSkills.find((s) => s.skill.id === 'skl_arcane_slash');
  assert.ok(persisted && persisted.isMastered, 'Mastered skill persists after swapping weapon & job');
});

// 6. Automaton immune to normal heal, healed by repair item
runTest('Automaton blocked from normal heal & healed by repair item', () => {
  const state = core.createInitialBattleState(0);
  state.phase = 'battle';
  const echo = state.units.find((u) => u.race === 'automaton');
  const ally = state.units.find((u) => u.team === 'player' && u.race !== 'automaton');
  assert.ok(echo && ally, 'Automaton and non-Automaton ally exist');

  echo.stats.hp = Math.max(1, echo.stats.maxHp - 60);
  const hpBefore = echo.stats.hp;

  // Normal heal preview should be blocked
  const healPreview = core.previewAction(state, ally, echo, 'skl_chakra_heal');
  assert.equal(healPreview.isBlocked, true, 'Normal heal skill blocked on Automaton');

  // Normal HP potion should not heal Automaton
  ally.hasActed = false;
  state.inventory.itm_hp_potion = 2;
  core.executeItem(state, ally.id, 'itm_hp_potion', echo.x, echo.z);
  assert.equal(echo.stats.hp, hpBefore, 'HP potion does not heal Automaton');

  // Repair core item heals Automaton
  ally.hasActed = false;
  state.inventory.itm_repair_core = 2;
  core.executeItem(state, ally.id, 'itm_repair_core', echo.x, echo.z);
  assert.ok(echo.stats.hp > hpBefore, 'Repair core item heals Automaton');
});

// 7. Job Tree & Prerequisite Unlock System
runTest('Job Tree: Tier 2/3 jobs start locked, switchUnitJob refuses locked jobs, JP/stage unlocks work, startingJob stays unlocked', () => {
  const state = core.createInitialBattleState(0);
  const rein = state.units.find((u) => u.team === 'player' && u.race === 'human'); // startingJob: swordsman Lv.1
  const sylvia = state.units.find((u) => u.team === 'player' && u.race === 'elf'); // startingJob: illusionist
  const echo = state.units.find((u) => u.team === 'player' && u.race === 'automaton'); // startingJob: mage
  assert.ok(rein && sylvia && echo);

  // 1) Tier 2/3 jobs start locked for Rein (swordsman Lv.1, Stage 0 not cleared)
  assert.equal(core.getJobUnlockStatus(state, rein, 'hunter').unlocked, false, 'hunter locked at swordsman Lv.1');
  assert.equal(core.getJobUnlockStatus(state, rein, 'thief').unlocked, false, 'thief locked initially');
  assert.equal(core.getJobUnlockStatus(state, rein, 'summoner').unlocked, false, 'summoner locked initially');

  // 2) switchUnitJob refuses switching to a locked job
  core.switchUnitJob(state, rein.id, 'thief');
  assert.equal(rein.job, 'swordsman', 'switchUnitJob refuses locked job thief');

  // 3) Earning JP levels up swordsman to Lv.2 and unlocks hunter; clearing Stage 0 + hunter Lv.2 unlocks thief
  state.phase = 'battle';
  const enemy = state.units.find((u) => u.team === 'enemy');
  assert.ok(enemy);
  enemy.stats.hp = 9999;
  enemy.stats.maxHp = 9999;
  rein.x = enemy.x - 1;
  rein.z = enemy.z;
  rein.stats.mp = 100;

  // Two skill casts grant 80 + 80 = 160 JP -> swordsman reaches Lv.2 (100 JP threshold)
  rein.hasActed = false;
  core.executeSkill(state, rein.id, 'skl_cross_slash', enemy.x, enemy.z);
  rein.hasActed = false;
  const evs = core.executeSkill(state, rein.id, 'skl_cross_slash', enemy.x, enemy.z);
  assert.ok((rein.jobLevels.swordsman ?? 1) >= 2, 'swordsman leveled up to Lv.2 via JP');
  assert.ok(evs.some((e) => e.text.includes('Lv.2') || e.text.includes('解鎖新職業')), 'Emits level-up / job-unlock event');
  assert.equal(core.getJobUnlockStatus(state, rein, 'hunter').unlocked, true, 'hunter unlocked at swordsman Lv.2');

  // Switch to hunter, level hunter to Lv.2, clear Stage 0 -> thief unlocks
  core.switchUnitJob(state, rein.id, 'hunter');
  assert.equal(rein.job, 'hunter');
  rein.jobLevels.hunter = 2;
  assert.equal(core.getJobUnlockStatus(state, rein, 'thief').unlocked, false, 'thief still locked before Stage 0 cleared');
  state.completedStages.push(0);
  assert.equal(core.getJobUnlockStatus(state, rein, 'thief').unlocked, true, 'thief unlocked after Stage 0 cleared + hunter Lv.2');

  // 4) startingJob remains unlocked for each unit (e.g., elf starting as illusionist, automaton as mage)
  assert.equal(core.getJobUnlockStatus(state, sylvia, sylvia.startingJob).unlocked, true, 'elf startingJob remains unlocked');
  assert.equal(core.getJobUnlockStatus(state, echo, echo.startingJob).unlocked, true, 'automaton startingJob remains unlocked');
});

// 8. Status Effect: sleep (blocks turn & physical hit wakes with +25% dmg)
runTest('Status Effect: sleep blocks action/move and physical hit wakes unit with +25% damage', () => {
  const state = core.createInitialBattleState(0);
  state.phase = 'battle';
  const rein = state.units.find((u) => u.team === 'player' && u.race === 'human');
  const enemy = state.units.find((u) => u.team === 'enemy');
  assert.ok(rein && enemy);

  rein.x = enemy.x - 1;
  rein.z = enemy.z;
  rein.facing = 1;
  enemy.facing = 1; // rein is behind or front consistent

  const normalDmg = core.previewAction(state, rein, enemy).expectedAmount;
  core.applyStatus(enemy, 'sleep', 2);
  assert.equal(core.canUnitMove(enemy), false, 'sleep blocks move');
  assert.equal(core.canUnitAct(enemy), false, 'sleep blocks act');

  const sleepDmg = core.previewAction(state, rein, enemy).expectedAmount;
  assert.ok(sleepDmg >= Math.round(normalDmg * 1.2), 'sleep grants ~+25% physical damage');

  enemy.stats.hp = 9999;
  enemy.stats.maxHp = 9999;
  rein.hasActed = false;
  core.executeBasicAttack(state, rein.id, enemy.x, enemy.z);
  assert.equal(core.hasStatus(enemy, 'sleep'), false, 'physical hit wakes sleeping unit');
});

// 9. Status Effect: silence, immobilize, disable
runTest('Status Effect: silence blocks MP skills, immobilize blocks move, disable blocks act', () => {
  const state = core.createInitialBattleState(0);
  const rein = state.units.find((u) => u.team === 'player' && u.race === 'human');
  assert.ok(rein);

  core.applyStatus(rein, 'silence', 2);
  assert.equal(core.canUnitCastSkill(rein, core.SKILLS.skl_cross_slash), false, 'silence blocks MP-cost skill');
  assert.equal(core.canUnitAct(rein), true, 'silence still allows basic attack');

  core.applyStatus(rein, 'immobilize', 2);
  assert.equal(core.canUnitMove(rein), false, 'immobilize blocks move');
  assert.equal(core.canUnitAct(rein), true, 'immobilize still allows basic attack');

  core.applyStatus(rein, 'disable', 2);
  assert.equal(core.canUnitAct(rein), false, 'disable blocks attack/skill/item');
});

// 10. Status Effect: performing pulses allies & breaks on silence/sleep
runTest('Status Effect: performing pulses allies on turn start and breaks on silence/sleep', () => {
  const state = core.createInitialBattleState(0);
  state.phase = 'battle';
  const bard = state.units.find((u) => u.team === 'player' && u.race === 'human');
  const ally = state.units.find((u) => u.team === 'player' && u.id !== bard.id);
  assert.ok(bard && ally);

  // Place ally within range 4 of bard and injure ally
  ally.x = bard.x + 1;
  ally.z = bard.z;
  ally.stats.hp = Math.max(1, ally.stats.maxHp - 30);
  const hpBefore = ally.stats.hp;

  // Give bard performing and set CT so bard acts next in advanceTurn
  core.applyStatus(bard, 'performing', 3);
  for (const u of state.units) u.ct = 0;
  bard.ct = 100;

  const evs = core.advanceTurn(state);
  assert.equal(state.activeUnitId, bard.id);
  assert.ok(ally.stats.hp > hpBefore, 'performing pulses heal to nearby ally');
  assert.equal(core.hasStatus(ally, 'haste'), true, 'performing pulses haste to nearby ally');
  assert.ok(evs.some((e) => e.text.includes('演奏') || e.text.includes('戰歌')), 'emits performing pulse event');

  // Breaking performing with silence & sleep
  const resSilence = core.applyStatus(bard, 'silence', 2);
  assert.equal(resSilence.brokePerforming, true, 'silence breaks performing');
  assert.equal(core.hasStatus(bard, 'performing'), false);

  core.applyStatus(bard, 'performing', 3);
  const resSleep = core.applyStatus(bard, 'sleep', 2);
  assert.equal(resSleep.brokePerforming, true, 'sleep breaks performing');
  assert.equal(core.hasStatus(bard, 'performing'), false);
});

// 11. Status Effect: charm flips AI allegiance & breaks on physical hit
runTest('Status Effect: charm flips AI targeting to original allies and breaks on physical hit', () => {
  const state = core.createInitialBattleState(0);
  state.phase = 'battle';
  const rein = state.units.find((u) => u.team === 'player' && u.race === 'human');
  const ally = state.units.find((u) => u.team === 'player' && u.id !== rein.id);
  assert.ok(rein && ally);

  // Put ally adjacent to rein and charm rein
  ally.x = rein.x + 1;
  ally.z = rein.z;
  core.applyStatus(rein, 'charm', 2);

  const decision = core.decideAIAction(state, rein);
  assert.notEqual(decision.action.type, 'wait', 'charmed player unit takes offensive action');
  if (decision.action.type === 'attack' || decision.action.type === 'skill') {
    const tgt = state.units.find((u) => u.x === decision.action.targetX && u.z === decision.action.targetZ);
    assert.equal(tgt?.team, 'player', 'charmed player unit targets original player ally');
  }

  // Physical hit from an enemy cures charm
  const enemy = state.units.find((u) => u.team === 'enemy');
  assert.ok(enemy);
  enemy.x = rein.x - 1;
  enemy.z = rein.z;
  enemy.hasActed = false;
  rein.stats.hp = 9999;
  rein.stats.maxHp = 9999;
  core.executeBasicAttack(state, enemy.id, rein.x, rein.z);
  assert.equal(core.hasStatus(rein, 'charm'), false, 'physical hit cures charm');
});

// 12. Status Effect: automaton immunities & cure_status clears debuffs while keeping buffs
runTest('Status Effect: automaton immunities & cure_status clears debuffs while keeping buffs', () => {
  const state = core.createInitialBattleState(0);
  state.phase = 'battle';
  const echo = state.units.find((u) => u.race === 'automaton');
  const rein = state.units.find((u) => u.team === 'player' && u.race === 'human');
  assert.ok(echo && rein);

  for (const st of ['poison', 'bleed', 'sleep', 'charm']) {
    const res = core.applyStatus(echo, st);
    assert.equal(res.applied, false, `automaton immune to ${st}`);
    assert.equal(res.immune, true, `automaton reports immune=true for ${st}`);
    assert.equal(core.hasStatus(echo, st), false);
  }

  // Apply buffs & debuffs to rein, then use cure_status item
  core.applyStatus(rein, 'haste', 3);
  core.applyStatus(rein, 'shield', 3);
  core.applyStatus(rein, 'poison', 3);
  core.applyStatus(rein, 'blind', 3);
  core.applyStatus(rein, 'silence', 3);

  rein.hasActed = false;
  state.inventory.itm_panacea = 2;
  core.executeItem(state, rein.id, 'itm_panacea', rein.x, rein.z);

  assert.equal(core.hasStatus(rein, 'poison'), false, 'cure_status removes poison');
  assert.equal(core.hasStatus(rein, 'blind'), false, 'cure_status removes blind');
  assert.equal(core.hasStatus(rein, 'silence'), false, 'cure_status removes silence');
  assert.equal(core.hasStatus(rein, 'haste'), true, 'cure_status keeps buff haste');
  assert.equal(core.hasStatus(rein, 'shield'), true, 'cure_status keeps buff shield');
});

// 13. INITIAL_INVENTORY starts empty (no free consumables)
runTest('INITIAL_INVENTORY starts empty (zero free consumables)', () => {
  assert.deepEqual(core.INITIAL_INVENTORY, {}, 'INITIAL_INVENTORY is empty');
  const state = core.createInitialBattleState(0);
  const totalItems = Object.values(state.inventory).reduce((sum, q) => sum + q, 0);
  assert.equal(totalItems, 0, 'New campaign starts with 0 consumables');
});

// 14. Killing an enemy drops its dropItems / dropWeaponId
runTest('Enemy kill immediately drops dropItems and dropWeaponId into player inventory', () => {
  const state = core.createInitialBattleState(0);
  state.phase = 'battle';
  const rein = state.units.find((u) => u.team === 'player' && u.race === 'human');
  // Find the Stage 0 enemy with dropWeaponId (imperial_archer -> wpn_hunter_bow + itm_panacea)
  const archerSpawn = state.map.enemies.find((e) => e.dropWeaponId === 'wpn_hunter_bow');
  const archer = archerSpawn ? state.units.find((u) => u.id === archerSpawn.id) : undefined;
  assert.ok(rein && archer);

  assert.equal(state.ownedWeapons.includes('wpn_hunter_bow'), false, 'wpn_hunter_bow not owned before kill');
  assert.equal(state.inventory.itm_panacea ?? 0, 0, 'itm_panacea is 0 before kill');

  rein.x = archer.x - 1;
  rein.z = archer.z;
  rein.facing = 1;
  archer.stats.hp = 1;
  rein.hasActed = false;

  const evs = core.executeBasicAttack(state, rein.id, archer.x, archer.z);
  assert.equal(archer.alive, false, 'archer defeated');
  assert.ok(state.ownedWeapons.includes('wpn_hunter_bow'), 'wpn_hunter_bow dropped on kill');
  assert.ok((state.inventory.itm_panacea ?? 0) >= 1, 'itm_panacea dropped on kill');
  assert.ok(evs.some((e) => e.text.includes('獲得戰利品')), 'drop event emitted');
});

// 15. Damage-share + Last-hit EXP & Level-Up 5-stat scaling
runTest('EXP: killer gets 60% + proportional 40%, assister gets proportional 40%, level-up scales HP/MP/ATK/DEF/SPD', () => {
  const state = core.createInitialBattleState(0);
  state.phase = 'battle';
  const rein = state.units.find((u) => u.team === 'player' && u.race === 'human');
  const ally = state.units.find((u) => u.team === 'player' && u.id !== rein.id);
  const enemy = state.units.find((u) => u.team === 'enemy');
  assert.ok(rein && ally && enemy);

  // Set predictable enemy expReward=100 and HP=100
  const enemySpawn = state.map.enemies.find((e) => e.id === enemy.id);
  assert.ok(enemySpawn);
  enemySpawn.expReward = 100;
  enemy.stats.hp = 100;
  enemy.stats.maxHp = 100;
  enemy.stats.def = 0;

  // Give ally 50 dmg, rein 50 dmg + last hit => ally should get 40% * 0.5 = 20 EXP; rein should get 60 + 20 = 80 EXP
  enemy.damageContributors = { [ally.id]: 50 };
  enemy.stats.hp = 50;
  rein.x = enemy.x - 1;
  rein.z = enemy.z;
  rein.facing = 1;
  rein.stats.atk = 50; // enough to one-shot remaining 50 HP
  rein.exp = 0;
  ally.exp = 0;
  rein.hasActed = false;

  core.executeBasicAttack(state, rein.id, enemy.x, enemy.z);
  assert.equal(enemy.alive, false);
  // Note: actual damage recorded for rein is 50 (or actual hit dmg if >50, wait: let's check both >= expected)
  assert.ok(ally.exp > 0 && ally.exp <= 20, `assister gained proportional 40% EXP share (got ${ally.exp})`);
  assert.ok(rein.exp >= 75 && rein.exp <= 95, `killer gained 60% + proportional 40% EXP (got ${rein.exp})`);

  // Test level-up stat scaling: reset rein stats to Lv.1 baseline, set enemy2 expReward=200 and solo kill by rein
  rein.stats = core.computeUnitStats(rein.race, rein.job, rein.weaponId, rein.armorId, rein.level);
  const enemy2 = state.units.find((u) => u.team === 'enemy' && u.alive);
  assert.ok(enemy2);
  const spawn2 = state.map.enemies.find((e) => e.id === enemy2.id);
  spawn2.expReward = 200;
  const beforeStats = { ...rein.stats };
  const lvBefore = rein.level;
  enemy2.damageContributors = {};
  enemy2.stats.hp = 1;
  rein.x = enemy2.x - 1;
  rein.z = enemy2.z;
  rein.hasActed = false;

  core.executeBasicAttack(state, rein.id, enemy2.x, enemy2.z);
  assert.ok(rein.level > lvBefore, 'unit leveled up');
  assert.ok(rein.stats.maxHp > beforeStats.maxHp, 'level-up increases maxHp');
  assert.ok(rein.stats.maxMp > beforeStats.maxMp, 'level-up increases maxMp');
  assert.ok(rein.stats.atk > beforeStats.atk, 'level-up increases atk');
  assert.ok(rein.stats.def > beforeStats.def, 'level-up increases def');
  assert.ok(rein.stats.spd > beforeStats.spd, 'level-up increases spd');
});

// 16. ATK affects both physical and magical skill damage
runTest('ATK scales both physical and magical skill damage', () => {
  const state = core.createInitialBattleState(0);
  const rein = state.units.find((u) => u.team === 'player' && u.race === 'human');
  const enemy = state.units.find((u) => u.team === 'enemy');
  assert.ok(rein && enemy);
  rein.x = enemy.x - 1;
  rein.z = enemy.z;
  rein.facing = 1;
  enemy.facing = 1;

  rein.stats.atk = 15;
  const physLow = core.previewAction(state, rein, enemy, 'skl_cross_slash').expectedAmount;
  const magLow = core.previewAction(state, rein, enemy, 'skl_fireball').expectedAmount;

  rein.stats.atk = 45;
  const physHigh = core.previewAction(state, rein, enemy, 'skl_cross_slash').expectedAmount;
  const magHigh = core.previewAction(state, rein, enemy, 'skl_fireball').expectedAmount;

  assert.ok(physHigh > physLow, 'higher ATK increases physical skill damage');
  assert.ok(magHigh > magLow, 'higher ATK increases magical skill damage');
});

// 17. All stage enemies define enemyVisual and cover all 6 villain kinds
runTest('All stage enemies define enemyVisual across all 6 villain sprites', () => {
  const seen = new Set();
  for (const stage of core.STAGES) {
    for (const enemy of stage.enemies) {
      assert.ok(enemy.enemyVisual, `Enemy ${enemy.id} in ${stage.id} has enemyVisual`);
      seen.add(enemy.enemyVisual);
    }
  }
  assert.equal(seen.size, 6, 'All 6 distinct EnemyVisualKind sprites are used across stages');
});

// 18. Zero starting gear & bare-handed combat safety
runTest('Zero starting weapons/armors/consumables and bare-handed combat safety', () => {
  assert.deepEqual(core.INITIAL_OWNED_WEAPONS, [], 'INITIAL_OWNED_WEAPONS is empty');
  assert.deepEqual(core.INITIAL_OWNED_ARMORS, [], 'INITIAL_OWNED_ARMORS is empty');
  assert.deepEqual(core.INITIAL_INVENTORY, {}, 'INITIAL_INVENTORY is empty');

  const state = core.startNewGame();
  assert.equal(state.phase, 'dialogue', 'startNewGame begins at Stage 0 dialogue');
  const players = state.units.filter((u) => u.team === 'player');
  for (const p of players) {
    assert.equal(p.weaponId, '', `${p.name} starts bare-handed (weaponId === '')`);
    assert.equal(p.armorId, '', `${p.name} starts unarmored (armorId === '')`);
  }

  // Bare-handed basic attack & preview work without null errors
  state.phase = 'battle';
  const rein = players.find((u) => u.race === 'human');
  const enemy = state.units.find((u) => u.team === 'enemy');
  assert.ok(rein && enemy);
  rein.x = enemy.x - 1;
  rein.z = enemy.z;
  rein.facing = 1;
  const preview = core.previewAction(state, rein, enemy);
  assert.ok(preview.expectedAmount > 0, 'Bare-handed preview computes positive damage');
  rein.hasActed = false;
  const evs = core.executeBasicAttack(state, rein.id, enemy.x, enemy.z);
  assert.ok(evs.some((e) => e.type === 'damage'), 'Bare-handed basic attack deals damage safely');
});

// 19. Equip & unequip weapon/armor slots recalculate stats cleanly
runTest('Equip & unequip weapon/armor slots recalculate stats cleanly', () => {
  const state = core.createInitialBattleState(0);
  const rein = state.units.find((u) => u.team === 'player' && u.race === 'human');
  assert.ok(rein);
  const bareAtk = rein.stats.atk;
  const bareDef = rein.stats.def;

  // Equip sword + leather armor
  assert.equal(core.equipWeapon(state, rein.id, 'wpn_iron_sword'), true);
  assert.equal(core.equipArmor(state, rein.id, 'arm_leather'), true);
  assert.ok(rein.stats.atk > bareAtk, 'Equipping wpn_iron_sword increases ATK');
  assert.ok(rein.stats.def > bareDef, 'Equipping arm_leather increases DEF');

  // Unequip both -> stats return to bare-handed baseline
  core.unequipWeapon(state, rein.id);
  core.unequipArmor(state, rein.id);
  assert.equal(rein.weaponId, '');
  assert.equal(rein.armorId, '');
  assert.equal(rein.stats.atk, bareAtk, 'Unequipping weapon restores bare ATK');
  assert.equal(rein.stats.def, bareDef, 'Unequipping armor restores bare DEF');
});

// 20. 3-slot Save / Load / Delete system (with in-memory localStorage mock)
runTest('3-slot saveToSlot / listSaveSlots / loadFromSlot / deleteSaveSlot / startNewGame', () => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); },
    clear: () => { store.clear(); },
  };

  assert.deepEqual(core.listSaveSlots(), [null, null, null], 'All 3 slots start empty');

  const state = core.startNewGame();
  state.phase = 'prep';
  state.ownedWeapons.push('wpn_iron_sword');
  state.inventory.itm_hp_potion = 3;
  const rein = state.units.find((u) => u.team === 'player' && u.race === 'human');
  assert.ok(rein);
  core.equipWeapon(state, rein.id, 'wpn_iron_sword');
  rein.level = 3;

  const summary = core.saveToSlot(state, 1);
  assert.equal(summary.slotId, 1);
  assert.equal(summary.maxLevel, 3);
  assert.equal(summary.itemCount, 3);

  const slots = core.listSaveSlots();
  assert.equal(slots[0], null);
  assert.ok(slots[1] && slots[1].maxLevel === 3);
  assert.equal(slots[2], null);

  const loaded = core.loadFromSlot(1);
  assert.ok(loaded, 'loadFromSlot(1) restores BattleState');
  assert.equal(loaded.inventory.itm_hp_potion, 3);
  assert.ok(loaded.ownedWeapons.includes('wpn_iron_sword'));
  const loadedRein = loaded.units.find((u) => u.id === rein.id);
  assert.equal(loadedRein?.level, 3);
  assert.equal(loadedRein?.weaponId, 'wpn_iron_sword');

  core.deleteSaveSlot(1);
  assert.equal(core.listSaveSlots()[1], null, 'deleteSaveSlot clears slot 1');
  assert.equal(core.loadFromSlot(1), null, 'loadFromSlot(1) returns null after delete');
});

// 21. STAT_CAPS & Compendium data completeness
runTest('STAT_CAPS and Compendium data completeness', () => {
  for (const key of ['hp', 'mp', 'atk', 'mag', 'def', 'mdef', 'spd']) {
    assert.ok(typeof core.STAT_CAPS[key] === 'number' && core.STAT_CAPS[key] > 0, `STAT_CAPS.${key} > 0`);
  }
  assert.equal(Object.keys(core.RACES).length, 4);
  assert.equal(Object.keys(core.JOBS).length, 22);
  assert.equal(Object.keys(core.STATUS_DEFS).length, 14);
  assert.ok(Object.keys(core.SKILLS).length >= 14);
  assert.ok(Object.keys(core.WEAPONS).length >= 8);
  assert.ok(Object.keys(core.ARMORS).length >= 3);
  assert.ok(Object.keys(core.ITEMS).length >= 4);
});

// 22. 22 Jobs, Race-Exclusive Restrictions & Race-Specific Job Trees
runTest('22 jobs (10 general + 4x3 race-exclusive) & race-specific job trees', () => {
  const allJobs = Object.values(core.JOBS);
  const general = allJobs.filter((j) => !j.exclusiveRace);
  const exclusive = allJobs.filter((j) => Boolean(j.exclusiveRace));
  assert.equal(general.length, 10, '10 general jobs');
  assert.equal(exclusive.length, 12, '12 race-exclusive jobs (4x3)');

  for (const raceId of ['human', 'elf', 'beastfolk', 'automaton']) {
    const tree = core.getRaceJobTree(raceId);
    assert.equal(tree.length, 13, `${raceId} has 13 jobs in its race job tree`);
  }

  const state = core.createInitialBattleState(0);
  const rein = state.units.find((u) => u.team === 'player' && u.race === 'human');
  const zero = state.units.find((u) => u.team === 'player' && u.race === 'automaton');
  assert.ok(rein && zero);

  // Human blocked from Automaton-exclusive aether_gunner even if hunter Lv.2
  rein.jobLevels.hunter = 2;
  assert.equal(core.getJobUnlockStatus(state, rein, 'aether_gunner').unlocked, false, 'Human blocked from aether_gunner');
  core.switchUnitJob(state, rein.id, 'aether_gunner');
  assert.notEqual(rein.job, 'aether_gunner', 'switchUnitJob refuses exclusive job of another race');

  // Automaton starts as hunter Lv.1 -> leveling hunter to Lv.2 unlocks aether_gunner
  assert.equal(core.getJobUnlockStatus(state, zero, 'aether_gunner').unlocked, false, 'aether_gunner locked at hunter Lv.1');
  zero.jobLevels.hunter = 2;
  assert.equal(core.getJobUnlockStatus(state, zero, 'aether_gunner').unlocked, true, 'Automaton unlocks aether_gunner at hunter Lv.2');
});

// 23. World Map Node Unlock Progression
runTest('World Map node unlock progression (main, tavern, side branches)', () => {
  const state = core.startNewGame();
  assert.equal(core.isWorldNodeUnlocked(state, 'node_stage_0'), true, 'Stage 0 unlocked at start');
  assert.equal(core.isWorldNodeUnlocked(state, 'node_tavern'), false, 'Tavern locked before Stage 0');
  assert.equal(core.isWorldNodeUnlocked(state, 'node_stage_1'), false, 'Stage 1 locked before Stage 0');
  assert.equal(core.isWorldNodeUnlocked(state, 'node_stage_2'), false, 'Side Stage 2 locked before Stage 0');

  state.completedStages.push(0);
  assert.equal(core.isWorldNodeUnlocked(state, 'node_tavern'), true, 'Tavern unlocked after Stage 0');
  assert.equal(core.isWorldNodeUnlocked(state, 'node_stage_1'), true, 'Stage 1 unlocked after Stage 0');
  assert.equal(core.isWorldNodeUnlocked(state, 'node_stage_2'), true, 'Side Stage 2 unlocked after Stage 0');
  assert.equal(core.isWorldNodeUnlocked(state, 'node_stage_3'), false, 'Side Stage 3 locked before Stage 1');
  assert.equal(core.isWorldNodeUnlocked(state, 'node_stage_4'), false, 'Stage 4 locked before Stage 1');

  state.completedStages.push(1);
  assert.equal(core.isWorldNodeUnlocked(state, 'node_stage_3'), true, 'Side Stage 3 unlocked after Stage 1');
  assert.equal(core.isWorldNodeUnlocked(state, 'node_stage_4'), true, 'Stage 4 unlocked after Stage 1');
});

// 24. Tavern Shop Purchase (buyFromTavern)
runTest('Tavern buyFromTavern deducts gold, adds weapon/armor/item, rejects insufficient gold', () => {
  const state = core.startNewGame();
  state.gold = 200;

  const swordEntry = core.TAVERN_CATALOG.find((e) => e.kind === 'weapon' && e.id === 'wpn_iron_sword');
  const armorEntry = core.TAVERN_CATALOG.find((e) => e.kind === 'armor' && e.id === 'arm_leather');
  const itemEntry = core.TAVERN_CATALOG.find((e) => e.kind === 'item' && e.id === 'itm_hp_potion');
  const expensiveEntry = core.TAVERN_CATALOG.find((e) => e.price > 200);
  assert.ok(swordEntry && armorEntry && itemEntry && expensiveEntry);

  // Reject when insufficient gold
  const failRes = core.buyFromTavern(state, expensiveEntry);
  assert.equal(failRes.ok, false, 'Rejects purchase when gold is insufficient');
  assert.equal(state.gold, 200);

  // Buy weapon (90G)
  assert.equal(core.buyFromTavern(state, swordEntry).ok, true);
  assert.equal(state.gold, 200 - swordEntry.price);
  assert.ok(state.ownedWeapons.includes('wpn_iron_sword'));

  // Buy armor (80G) -> remaining 30G
  assert.equal(core.buyFromTavern(state, armorEntry).ok, true);
  assert.equal(state.gold, 200 - swordEntry.price - armorEntry.price);
  assert.ok(state.ownedArmors.includes('arm_leather'));

  // Give +50G and buy potion (40G)
  state.gold += 50;
  assert.equal(core.buyFromTavern(state, itemEntry).ok, true);
  assert.equal(state.inventory.itm_hp_potion, 1);
});

// 25. All 22 jobs have 5 progressive jobSkills (Lv.1..Lv.5)
runTest('All 22 jobs have 5 progressive jobSkills (Lv.1-Lv.5) unlocking as jobLevels increase', () => {
  for (const [jId, job] of Object.entries(core.JOBS)) {
    assert.equal(job.jobSkills.length, 5, `${jId} has 5 jobSkills`);
    const levels = job.jobSkills.map((s) => s.level);
    assert.deepEqual(levels, [1, 2, 3, 4, 5], `${jId} jobSkills span Lv.1..5`);
    for (const entry of job.jobSkills) {
      assert.ok(core.SKILLS[entry.skillId], `${jId} skill ${entry.skillId} exists`);
    }
  }

  const state = core.createInitialBattleState(0);
  const rein = state.units.find((u) => u.team === 'player' && u.race === 'human');
  assert.ok(rein);
  rein.job = 'swordsman';
  rein.jobLevels.swordsman = 1;
  let innateAt1 = core.getAvailableSkills(rein).filter((s) => s.source === 'innate').map((s) => s.skill.id);
  assert.equal(innateAt1.length, 1, 'Lv.1 unlocks 1 job skill');

  rein.jobLevels.swordsman = 2;
  let innateAt2 = core.getAvailableSkills(rein).filter((s) => s.source === 'innate').map((s) => s.skill.id);
  assert.equal(innateAt2.length, 2, 'Lv.2 unlocks 2 job skills');

  rein.jobLevels.swordsman = 5;
  let innateAt5 = core.getAvailableSkills(rein).filter((s) => s.source === 'innate').map((s) => s.skill.id);
  assert.equal(innateAt5.length, 5, 'Lv.5 unlocks all 5 job skills');
});

// 26. 10 Weapons & 10 Armors each with valid skills, and armor skill mastery persists after unequipping
runTest('10 Weapons & 10 Armors each have valid skills; armor skill mastery persists after unequip', () => {
  const weapons = Object.values(core.WEAPONS);
  const armors = Object.values(core.ARMORS);
  assert.equal(weapons.length, 10, 'Exactly 10 weapons');
  assert.equal(armors.length, 10, 'Exactly 10 armors');

  for (const w of weapons) {
    const mapped = Object.values(w.jobSkillMap);
    assert.ok(mapped.length > 0 || w.defaultSkillId, `${w.id} has weapon skill`);
    for (const sId of mapped) {
      assert.ok(core.SKILLS[sId], `${w.id} mapped skill ${sId} exists`);
    }
    if (w.defaultSkillId) assert.ok(core.SKILLS[w.defaultSkillId], `${w.id} defaultSkillId exists`);
  }

  for (const a of armors) {
    assert.ok(a.armorSkillId && core.SKILLS[a.armorSkillId], `${a.id} has valid armorSkillId`);
  }

  // Equip arm_leather on Human Rein, cast its armorSkillId (skl_arm_guard) twice to master, then unequip
  const state = core.createInitialBattleState(0);
  state.phase = 'battle';
  const rein = state.units.find((u) => u.team === 'player' && u.race === 'human');
  assert.ok(rein);
  core.equipArmor(state, rein.id, 'arm_leather');
  const armorSkillId = core.ARMORS.arm_leather.armorSkillId;
  assert.ok(core.getAvailableSkills(rein).some((s) => s.skill.id === armorSkillId && s.source === 'armor'));

  rein.stats.mp = 100;
  rein.hasActed = false;
  core.executeSkill(state, rein.id, armorSkillId, rein.x, rein.z);
  // Clear shield so second cast is also a valid buff application
  rein.statuses = [];
  rein.hasActed = false;
  const evs = core.executeSkill(state, rein.id, armorSkillId, rein.x, rein.z);
  assert.ok(evs.some((e) => e.type === 'skill_mastered'), 'Armor skill mastered in 2 casts for Human');
  assert.ok(rein.masteredSkills.includes(armorSkillId));

  core.unequipArmor(state, rein.id);
  assert.equal(rein.armorId, '');
  const afterUnequip = core.getAvailableSkills(rein).find((s) => s.skill.id === armorSkillId);
  assert.ok(afterUnequip && afterUnequip.isMastered, 'Mastered armor skill persists after unequipping armor');
});

// 27. Stage 0 enemy statScale difficulty rebalance
runTest('Stage 0 enemies have reduced scaled HP/ATK via map.statScale', () => {
  const stage0 = core.STAGES[0];
  assert.ok(stage0.statScale && stage0.statScale.hp < 1 && stage0.statScale.atk < 1, 'Stage 0 has <1.0 statScale');
  const state = core.createInitialBattleState(0);
  const spawn0 = stage0.enemies[0];
  const enemy0 = state.units.find((u) => u.id === spawn0.id);
  assert.ok(enemy0);

  const unscaled = core.computeUnitStats(spawn0.race, spawn0.job, spawn0.weaponId, spawn0.armorId);
  assert.ok(enemy0.stats.maxHp < unscaled.maxHp, `Stage 0 enemy HP (${enemy0.stats.maxHp}) < unscaled (${unscaled.maxHp})`);
  assert.ok(enemy0.stats.atk < unscaled.atk, `Stage 0 enemy ATK (${enemy0.stats.atk}) < unscaled (${unscaled.atk})`);
});

// 28. Sub-Job skills, Reaction (rx_counter) & Passive (pas_move_plus, pas_mp_saver)
runTest('Sub-Job skills, Reaction (rx_counter) & Passive (pas_move_plus, pas_mp_saver)', () => {
  const state = core.createInitialBattleState(0);
  state.phase = 'battle';
  const rein = state.units.find((u) => u.team === 'player' && u.race === 'human');
  const enemy = state.units.find((u) => u.team === 'enemy');
  assert.ok(rein && enemy);

  // Sub-Job: set subJob='mage' (unlocked Tier 1) -> getAvailableSkills includes 'subjob' skill
  core.setUnitSubJob(state, rein.id, 'mage');
  assert.equal(rein.subJob, 'mage');
  const subSkills = core.getAvailableSkills(rein).filter((s) => s.source === 'subjob');
  assert.ok(subSkills.length >= 1, 'Sub-Job adds subjob-sourced skills');

  // Passive: pas_move_plus adds +1 Move; pas_mp_saver reduces MP cost by 25%
  const baseMove = rein.stats.move;
  core.setUnitPassive(state, rein.id, 'pas_move_plus');
  assert.equal(rein.stats.move, baseMove + 1, 'pas_move_plus grants Move +1');

  core.setUnitPassive(state, rein.id, 'pas_mp_saver');
  const fireball = core.SKILLS.skl_fireball;
  assert.equal(core.getEffectiveMpCost(rein, fireball), Math.max(1, Math.floor(fireball.mpCost * 0.75)), 'pas_mp_saver reduces MP cost by 25%');

  // Reaction: rx_counter counters when enemy attacks adjacent player unit
  core.setUnitReaction(state, rein.id, 'rx_counter');
  rein.x = enemy.x - 1;
  rein.z = enemy.z;
  rein.facing = 1;
  rein.stats.hp = 9999;
  rein.stats.maxHp = 9999;
  const enemyHpBefore = enemy.stats.hp;
  enemy.hasActed = false;
  const evs = core.executeBasicAttack(state, enemy.id, rein.x, rein.z);
  assert.ok(enemy.stats.hp < enemyHpBefore, 'rx_counter deals counter damage to adjacent attacker');
  assert.ok(evs.some((e) => e.text.includes('反擊')), 'rx_counter emits counter event');
});

// 29. undoLastMove restores coordinates & hasMoved = false
runTest('undoLastMove restores coordinates, facing, and hasMoved = false', () => {
  const state = core.createInitialBattleState(0);
  state.phase = 'battle';
  const rein = state.units.find((u) => u.team === 'player' && u.race === 'human');
  assert.ok(rein);
  const origX = rein.x;
  const origZ = rein.z;
  const origFacing = rein.facing;

  core.executeMove(state, rein.id, origX + 1, origZ);
  assert.equal(rein.x, origX + 1);
  assert.equal(rein.hasMoved, true);

  const undone = core.undoLastMove(state, rein.id);
  assert.equal(undone, true, 'undoLastMove returns true');
  assert.equal(rein.x, origX, 'x restored');
  assert.equal(rein.z, origZ, 'z restored');
  assert.equal(rein.facing, origFacing, 'facing restored');
  assert.equal(rein.hasMoved, false, 'hasMoved reset to false');
});

// 30. Water Electro-Conduction & Knockback Wall-Slam
runTest('Water Electro-Conduction chain damage & Knockback Wall-Slam bonus damage', () => {
  // Build a controlled 5x3 map: (1,1) water, (2,1) water, (3,1) stone, (4,1) wall
  const tiles = [];
  for (let z = 0; z < 3; z++) {
    for (let x = 0; x < 5; x++) {
      let terrain = 'stone';
      let walkable = true;
      let flyable = true;
      let height = 1;
      if ((x === 1 || x === 2) && z === 1) terrain = 'water';
      if (x === 4 && z === 1) {
        terrain = 'wall';
        walkable = false;
        flyable = false;
        height = 4;
      }
      tiles.push({ x, z, height, terrain, walkable, flyable, blocksLOS: terrain === 'wall', moveCost: 1 });
    }
  }
  const state = core.createInitialBattleState(0);
  state.phase = 'battle';
  state.map = { ...state.map, width: 5, depth: 3, tiles };

  const caster = state.units.find((u) => u.team === 'player' && u.race === 'human');
  const e1 = state.units.find((u) => u.team === 'enemy');
  const e2 = state.units.find((u) => u.team === 'enemy' && u.id !== e1.id);
  assert.ok(caster && e1 && e2);

  // Place caster on stone (0,1), e1 on water (1,1), e2 on water (2,1)
  caster.x = 0; caster.z = 1; caster.stats.mp = 100; caster.hasActed = false;
  e1.x = 1; e1.z = 1; e1.stats.hp = 500; e1.stats.maxHp = 500;
  e2.x = 2; e2.z = 1; e2.stats.hp = 500; e2.stats.maxHp = 500;

  // Find a lightning skill (element === 'lightning')
  const lightningSkill = Object.values(core.SKILLS).find((s) => s.element === 'lightning');
  assert.ok(lightningSkill, 'Lightning skill exists');
  const e2Before = e2.stats.hp;
  const elecEvs = core.executeSkill(state, caster.id, lightningSkill.id, e1.x, e1.z);
  assert.ok(e2.stats.hp < e2Before, 'Water electro-conduction chains damage to adjacent unit on water');
  assert.ok(elecEvs.some((e) => e.text.includes('水中感電')), 'Emits electro-conduction event');

  // Knockback Wall-Slam: caster at (2,1), e1 at (3,1) next to wall at (4,1)
  caster.x = 2; caster.z = 1; caster.hasActed = false;
  e1.x = 3; e1.z = 1; e1.alive = true; e1.stats.hp = 500; e1.stats.maxHp = 500;
  e2.x = 0; e2.z = 0;
  const kbSkill = Object.values(core.SKILLS).find((s) => s.knockback === true);
  assert.ok(kbSkill, 'Knockback skill exists');
  const kbEvs = core.executeSkill(state, caster.id, kbSkill.id, e1.x, e1.z);
  assert.ok(kbEvs.some((e) => e.text.includes('撞牆')), 'Knockback into wall emits wall-slam bonus damage event');
});

// 31. KO 3-turn countdown & revival with itm_phoenix_down
runTest('KO 3-turn countdown & revival with itm_phoenix_down', () => {
  const state = core.createInitialBattleState(0);
  state.phase = 'battle';
  const rein = state.units.find((u) => u.team === 'player' && u.race === 'human');
  const ally = state.units.find((u) => u.team === 'player' && u.id !== rein.id);
  const enemy = state.units.find((u) => u.team === 'enemy');
  assert.ok(rein && ally && enemy);

  rein.stats.hp = 1;
  enemy.x = rein.x + 1;
  enemy.z = rein.z;
  enemy.hasActed = false;
  core.executeBasicAttack(state, enemy.id, rein.x, rein.z);

  assert.equal(rein.alive, false, 'KO sets alive = false');
  assert.equal(rein.koCountdown, 3, 'KO sets koCountdown = 3 for player unit');

  // Revive using itm_phoenix_down
  ally.x = rein.x - 1;
  ally.z = rein.z;
  ally.hasActed = false;
  state.inventory.itm_phoenix_down = 1;
  const revEvs = core.executeItem(state, ally.id, 'itm_phoenix_down', rein.x, rein.z);
  assert.equal(rein.alive, true, 'Phoenix Down revives KO unit');
  assert.equal(rein.koCountdown, undefined, 'koCountdown cleared on revival');
  assert.ok(rein.stats.hp > 0, 'Revived unit has positive HP');
  assert.ok(revEvs.some((e) => e.text.includes('復活')), 'Emits revival event');
});

// 32. Tavern Hero Recruitment & 7-stage World Map completeness
runTest('Tavern recruitHeroFromTavern & 7-stage World Map completeness', () => {
  assert.equal(core.STAGES.length, 7, 'STAGES has 7 stages');
  const stageIndicesInMap = new Set(
    core.WORLD_MAP_NODES.filter((n) => n.stageIndex !== undefined).map((n) => n.stageIndex)
  );
  for (let i = 0; i < 7; i++) {
    assert.ok(stageIndicesInMap.has(i), `WORLD_MAP_NODES covers Stage ${i}`);
  }

  const state = core.startNewGame();
  const recruit = core.TAVERN_RECRUITS[0];
  assert.ok(recruit, 'At least 1 tavern recruit defined');
  const countBefore = state.units.filter((u) => u.team === 'player').length;

  state.gold = recruit.cost + 50;
  const res = core.recruitHeroFromTavern(state, recruit.id);
  assert.equal(res.ok, true, 'recruitHeroFromTavern succeeds with enough gold');
  assert.equal(state.gold, 50, 'Gold deducted');
  assert.equal(state.units.filter((u) => u.team === 'player').length, countBefore + 1, 'Recruited hero added to party');

  // Duplicate recruit should fail
  state.gold = 9999;
  const dupRes = core.recruitHeroFromTavern(state, recruit.id);
  assert.equal(dupRes.ok, false, 'Cannot recruit same hero twice');
});

// 33. defeat_boss & survive victory conditions in checkBattleEnd
runTest('Victory conditions: defeat_boss wins immediately on boss death; survive wins at surviveTurns', () => {
  // Stage 1: defeat_boss
  const s1 = core.createInitialBattleState(1);
  s1.phase = 'battle';
  const vc1 = s1.map.victoryCondition;
  assert.ok(vc1 && vc1.type === 'defeat_boss' && vc1.bossId, 'Stage 1 has defeat_boss victoryCondition');
  const boss = s1.units.find((u) => u.id === vc1.bossId);
  const grunt = s1.units.find((u) => u.team === 'enemy' && u.id !== vc1.bossId);
  assert.ok(boss && grunt && grunt.alive);

  boss.alive = false;
  boss.stats.hp = 0;
  const ev1 = [];
  core.checkBattleEnd(s1, ev1);
  assert.equal(s1.phase, 'victory', 'defeat_boss triggers victory immediately even if other enemies remain alive');

  // Stage 3: survive
  const s3 = core.createInitialBattleState(3);
  s3.phase = 'battle';
  const vc3 = s3.map.victoryCondition;
  assert.ok(vc3 && vc3.type === 'survive' && vc3.surviveTurns, 'Stage 3 has survive victoryCondition');
  s3.turnCount = vc3.surviveTurns - 1;
  core.checkBattleEnd(s3, []);
  assert.equal(s3.phase, 'battle', 'survive does not trigger before surviveTurns');
  s3.turnCount = vc3.surviveTurns;
  core.checkBattleEnd(s3, []);
  assert.equal(s3.phase, 'victory', 'survive triggers victory at surviveTurns');
});

// 34. toggleUnitDeployment (min 1 / max 4 cap, benched units excluded from combat)
runTest('toggleUnitDeployment enforces min 1 / max 4 cap and excludes benched units from battle', () => {
  const state = core.startNewGame();
  const recruit = core.TAVERN_RECRUITS[0];
  state.gold = recruit.cost + 100;
  core.recruitHeroFromTavern(state, recruit.id);

  const players = state.units.filter((u) => u.team === 'player');
  assert.equal(players.length, 5, '5 total player units after recruiting');
  const deployedCount = () => state.units.filter((u) => u.team === 'player' && u.deployed !== false).length;
  assert.equal(deployedCount(), 4, '5th recruited hero starts benched (max 4 deployed)');

  // Trying to deploy the 5th while 4 are already deployed should fail
  const benched = players.find((u) => u.deployed === false);
  assert.ok(benched);
  assert.equal(core.toggleUnitDeployment(state, benched.id).ok, false, 'Cannot exceed max 4 deployed');

  // Bench one active unit -> 3 deployed -> now deploying benched succeeds -> 4 deployed
  const active = players.find((u) => u.deployed !== false);
  assert.ok(active);
  assert.equal(core.toggleUnitDeployment(state, active.id).ok, true, 'Can bench 1 active unit');
  assert.equal(deployedCount(), 3);
  assert.equal(core.toggleUnitDeployment(state, benched.id).ok, true, 'Can deploy benched unit when < 4');
  assert.equal(deployedCount(), 4);

  // Bench 3 units down to 1 -> cannot bench the last remaining deployed unit (min 1)
  const actives = state.units.filter((u) => u.team === 'player' && u.deployed !== false);
  core.toggleUnitDeployment(state, actives[0].id);
  core.toggleUnitDeployment(state, actives[1].id);
  core.toggleUnitDeployment(state, actives[2].id);
  assert.equal(deployedCount(), 1);
  assert.equal(core.toggleUnitDeployment(state, actives[3].id).ok, false, 'Cannot bench last deployed unit (min 1)');

  // Benched unit should not get turns in startBattle
  core.startBattle(state);
  const turnOrder = core.getTurnOrderPreview(state, 10);
  const benchedIds = new Set(state.units.filter((u) => u.team === 'player' && u.deployed === false).map((u) => u.id));
  for (const u of turnOrder) {
    assert.equal(benchedIds.has(u.id), false, 'Benched unit is excluded from battle turn order');
  }
});

// 35. battleLog recording (capped at 15) & getLatestSaveSlotId
runTest('battleLog records events (capped at 15) & getLatestSaveSlotId returns most recent slot', () => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); },
    clear: () => { store.clear(); },
  };

  assert.equal(core.getLatestSaveSlotId(), null, 'getLatestSaveSlotId is null when all slots empty');

  const state = core.startNewGame();
  state.phase = 'battle';
  const rein = state.units.find((u) => u.team === 'player' && u.race === 'human');
  const enemy = state.units.find((u) => u.team === 'enemy');
  assert.ok(rein && enemy);
  rein.x = enemy.x - 1;
  rein.z = enemy.z;
  enemy.stats.hp = 9999;
  enemy.stats.maxHp = 9999;

  for (let i = 0; i < 20; i++) {
    rein.hasActed = false;
    core.executeBasicAttack(state, rein.id, enemy.x, enemy.z);
  }
  assert.ok(state.battleLog.length > 0 && state.battleLog.length <= 15, `battleLog recorded and capped at 15 (len=${state.battleLog.length})`);

  // Save to slot 0 with older timestamp, slot 2 with newer timestamp
  core.saveToSlot(state, 0);
  const key0 = [...store.keys()][0];
  assert.ok(key0, 'slot 0 key stored');
  const raw0 = JSON.parse(store.get(key0));
  raw0.savedAtMs = 1000;
  store.set(key0, JSON.stringify(raw0));
  core.saveToSlot(state, 2);
  assert.equal(core.getLatestSaveSlotId(), 2, 'getLatestSaveSlotId returns newest saved slot (2)');
});

// 36. v2.6 Tactical Weather modifiers (fire/lightning/move/bow range)
runTest('Weather tactical modifiers scale fire/lightning damage, snow move, and sunny bow range', () => {
  const state = core.createInitialBattleState(0);
  const mage = state.units.find((u) => u.team === 'player' && u.job === 'mage');
  const hunter = state.units.find((u) => u.team === 'player' && u.job === 'hunter');
  const knight = state.units.find((u) => u.team === 'player' && u.job === 'swordsman');
  const enemy = state.units.find((u) => u.team === 'enemy');
  assert.ok(mage && hunter && knight && enemy);

  state.weather = 'sunny_breeze';
  const sunFire = core.previewAction(state, mage, enemy, 'skl_fireball');
  assert.equal(core.getEffectiveBowRangeBonus(state, hunter), 1, 'Sunny breeze grants +1 bow range');
  assert.equal(core.getEffectiveMoveForUnit(state, knight), knight.stats.move);

  state.weather = 'rain_storm';
  const rainFire = core.previewAction(state, mage, enemy, 'skl_fireball');
  assert.ok(sunFire.expectedAmount > rainFire.expectedAmount, 'Sunny fire damage > rainy fire damage');

  state.weather = 'snowfall';
  assert.equal(core.getEffectiveMoveForUnit(state, knight), Math.max(2, knight.stats.move - 1), 'Snowfall reduces grounded move by 1');
  assert.equal(core.getEffectiveMoveForUnit(state, mage), mage.stats.move, 'Flying mage ignores snowfall move penalty');
});

// 37. v2.6 Interactive Map Objects: Treasure Chest & Explosive Powder Barrel
runTest('Map interactables: stepping on chest grants loot, attacking barrel detonates 3x3 blast', () => {
  const state = core.createInitialBattleState(0);
  state.phase = 'battle';
  const hero = state.units.find((u) => u.team === 'player');
  const enemy = state.units.find((u) => u.team === 'enemy');
  assert.ok(hero && enemy && state.mapObjects && state.mapObjects.length >= 2);

  const chest = state.mapObjects.find((o) => o.kind === 'chest');
  const barrel = state.mapObjects.find((o) => o.kind === 'barrel');
  assert.ok(chest && barrel);

  const goldBefore = state.gold;
  hero.x = chest.x;
  hero.z = chest.z;
  const chestEvs = core.checkMapObjectOnMove(state, hero);
  assert.ok(chest.triggered, 'Chest marked triggered');
  assert.ok(state.gold > goldBefore, 'Chest awarded gold');
  assert.ok(chestEvs.length > 0, 'Chest emitted loot event');

  // Position enemy adjacent to barrel and attack barrel tile
  enemy.x = barrel.x - 1;
  enemy.z = barrel.z;
  const hpBefore = enemy.stats.hp;
  hero.x = barrel.x + 1;
  hero.z = barrel.z;
  hero.hasActed = false;
  core.executeBasicAttack(state, hero.id, barrel.x, barrel.z);
  assert.ok(barrel.triggered, 'Barrel detonated on attack');
  assert.ok(enemy.stats.hp < hpBefore, 'Adjacent enemy took barrel blast damage');
});

// 38. v2.6 Enemy Danger Zone & Multi-Stage Walkable Roof Buildings
runTest('getEnemyDangerTiles computes threat area and stages 0/2/4/5 include walkable roof buildings', () => {
  const state = core.createInitialBattleState(0);
  const danger = core.getEnemyDangerTiles(state);
  assert.ok(danger.length > 0, 'Enemy danger zone is non-empty');
  for (const idx of [0, 2, 4, 5]) {
    const hasRoof = core.STAGES[idx].tiles.some((t) => t.terrain === 'roof' && t.walkable);
    assert.ok(hasRoof, `Stage ${idx} has walkable 3D roof buildings`);
  }
});

// 39. v2.7 Chain / Assist Attacks (+25% bonus damage + ally JP/EXP + assistUnitId event)
runTest('Chain / Assist attack triggers when an adjacent ally flanks the target', () => {
  const state = core.createInitialBattleState(0);
  state.phase = 'battle';
  const attacker = state.units.find((u) => u.team === 'player' && u.race === 'human');
  const ally = state.units.find((u) => u.team === 'player' && u.id !== attacker.id);
  const enemy = state.units.find((u) => u.team === 'enemy');
  assert.ok(attacker && ally && enemy);

  // Move all other units away so only attacker + ally are adjacent to enemy
  state.units.forEach((u) => {
    if (u.id !== attacker.id && u.id !== ally.id && u.id !== enemy.id) {
      u.x = 0;
      u.z = 0;
    }
  });
  enemy.x = 5;
  enemy.z = 5;
  enemy.stats.hp = 500;
  enemy.stats.maxHp = 500;
  attacker.x = 4;
  attacker.z = 5;
  // First preview WITHOUT adjacent ally
  ally.x = 1;
  ally.z = 1;
  const soloPrev = core.previewAction(state, attacker, enemy);
  assert.equal(soloPrev.assistAllyId, undefined, 'No assist when ally is far away');

  // Now move ally adjacent to enemy (5, 4)
  ally.x = 5;
  ally.z = 4;
  const chainPrev = core.previewAction(state, attacker, enemy);
  assert.equal(chainPrev.assistAllyId, ally.id, 'Preview detects adjacent assisting ally');
  assert.ok(chainPrev.assistBonusDamage > 0, 'Preview includes positive assist bonus damage');
  assert.ok(chainPrev.expectedAmount > soloPrev.expectedAmount, 'Chain preview damage > solo damage');

  const allyJpBefore = ally.jobJp[ally.job] ?? 0;
  const allyExpBefore = ally.exp;
  attacker.hasActed = false;
  const evs = core.executeBasicAttack(state, attacker.id, enemy.x, enemy.z);
  const chainEv = evs.find((e) => e.assistUnitId === ally.id);
  assert.ok(chainEv, 'executeBasicAttack emits Chain Assist event with assistUnitId');
  assert.ok((ally.jobJp[ally.job] ?? 0) >= allyJpBefore + 20 || (ally.jobLevels[ally.job] ?? 1) > 1, 'Assisting ally earned +20 JP');
  assert.ok(ally.exp > allyExpBefore || ally.level > 1, 'Assisting ally earned EXP');
});

// 40. v2.7 Astral Trial Tower (endless floor generation, boss on floor 3, floor progression)
runTest('Astral Trial Tower generates scaling floors, boss on 3rd floor, and increments trialFloor on victory', () => {
  const baseState = core.startNewGame();
  baseState.completedStages.push(0);
  assert.equal(core.isWorldNodeUnlocked(baseState, 'node_trial_tower'), true, 'Trial Tower unlocks after Stage 0');

  const state = core.loadTrialFloorIntoState(baseState, 1);
  assert.equal(state.isTrialMode, true, 'isTrialMode enabled');
  assert.equal(state.trialFloor, 1, 'Starts on Floor 1');
  assert.ok(state.map.tiles.some((t) => t.terrain === 'roof' && t.walkable), 'Trial map includes walkable 3D roof');
  assert.ok(state.mapObjects && state.mapObjects.length >= 2, 'Trial map spawns chest and barrel');

  // Defeat all enemies on Floor 1 -> victory increments trialFloor to 2
  const hero = state.units.find((u) => u.team === 'player');
  const enemies = state.units.filter((u) => u.team === 'enemy');
  assert.ok(hero && enemies.length >= 3);
  enemies.forEach((e, i) => {
    if (i > 0) {
      e.alive = false;
      e.stats.hp = 0;
    } else {
      e.stats.hp = 1;
      hero.x = e.x - 1;
      hero.z = e.z;
    }
  });
  state.phase = 'battle';
  hero.hasActed = false;
  core.executeBasicAttack(state, hero.id, enemies[0].x, enemies[0].z);
  assert.equal(state.phase, 'victory', 'Clearing all Trial Tower enemies triggers victory');
  assert.equal(state.trialFloor, 2, 'Trial Tower victory increments trialFloor to 2');

  // Floor 3 spawns a Trial Boss
  const floor3 = core.loadTrialFloorIntoState(state, 3);
  assert.ok(
    floor3.units.some((u) => u.team === 'enemy' && u.id.includes('boss')),
    'Every 3rd Trial floor spawns a Boss unit'
  );
});

console.log(`\nAll ${passed} headless core tests passed!`);
