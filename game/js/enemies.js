// The creatures of the drowned sea.
//
// Every enemy telegraphs its next move as an intent (attack, block,
// buff, debuff) so a fight is a planning puzzle, never a dice ambush.
// Move kinds understood by combat.js:
//   attack { n, times }  strike the keeper
//   block  { n }         gain block
//   buff   { status, n } gain strength / regen / thorns
//   debuff { status, n } apply weak / vulnerable / poison to the keeper
//   drain  { n }         strike and heal for unblocked damage

function defineEnemy(definition) {
  return Object.freeze(definition);
}

export const ENEMIES = [
  defineEnemy({
    id: 'brine_crab', name: 'Brine Crab', tier: 'normal', art: 'crab',
    hp: [24, 30], hue: 14, scale: 1,
    flavor: 'It guards a doorway that drowned a century ago.',
    moves: [
      { kind: 'attack', n: 7, label: 'Pincer Snap', weight: 3 },
      { kind: 'block', n: 8, label: 'Shell Up', weight: 2 },
      { kind: 'attack', n: 4, times: 2, label: 'Double Click', weight: 2 },
    ],
  }),
  defineEnemy({
    id: 'gloom_jelly', name: 'Gloom Jelly', tier: 'normal', art: 'jelly',
    hp: [20, 26], hue: 285, scale: 1,
    flavor: 'Its bell tolls in a register only teeth can hear.',
    moves: [
      { kind: 'debuff', status: 'weak', n: 2, label: 'Dimming Pulse', weight: 2 },
      { kind: 'attack', n: 6, label: 'Sting Drift', weight: 3 },
      { kind: 'buff', status: 'regen', n: 2, label: 'Re-knit', weight: 1 },
    ],
  }),
  defineEnemy({
    id: 'lantern_eel', name: 'Lantern Eel', tier: 'normal', art: 'eel',
    hp: [22, 28], hue: 95, scale: 1,
    flavor: 'It swallowed a signal lamp and never gave it back.',
    moves: [
      { kind: 'attack', n: 8, label: 'Coil Strike', weight: 3 },
      { kind: 'debuff', status: 'vulnerable', n: 2, label: 'False Light', weight: 2 },
      { kind: 'attack', n: 5, times: 2, label: 'Twin Bite', weight: 2 },
    ],
  }),
  defineEnemy({
    id: 'urchin_knight', name: 'Urchin Knight', tier: 'normal', art: 'urchin',
    hp: [30, 38], hue: 255, scale: 1,
    flavor: 'Sworn to a reef that no longer answers.',
    moves: [
      { kind: 'buff', status: 'thorns', n: 3, label: 'Raise Spines', weight: 2 },
      { kind: 'attack', n: 9, label: 'Spine Lance', weight: 3 },
      { kind: 'block', n: 10, label: 'Bristle Guard', weight: 2 },
    ],
  }),
  defineEnemy({
    id: 'silt_seahorse', name: 'Silt Seahorse', tier: 'normal', art: 'seahorse',
    hp: [18, 24], hue: 45, scale: 0.92,
    flavor: 'It ferries drowned letters between the towers.',
    moves: [
      { kind: 'attack', n: 5, label: 'Tail Flick', weight: 3 },
      { kind: 'buff', status: 'strength', n: 2, label: 'Gather Current', weight: 2 },
      { kind: 'attack', n: 10, label: 'Charged Ram', weight: 2 },
    ],
  }),
  defineEnemy({
    id: 'clam_oracle', name: 'Clam Oracle', tier: 'normal', art: 'clam',
    hp: [34, 42], hue: 320, scale: 1.05,
    flavor: 'Every prophecy it gives is about the tide. All are true.',
    moves: [
      { kind: 'block', n: 12, label: 'Close the Shell', weight: 3 },
      { kind: 'debuff', status: 'poison', n: 3, label: 'Bitter Pearl', weight: 2 },
      { kind: 'attack', n: 8, label: 'Pearl Spit', weight: 2 },
    ],
  }),
  defineEnemy({
    id: 'angler_mimic', name: 'Angler Mimic', tier: 'normal', art: 'angler',
    hp: [36, 44], hue: 200, scale: 1.08,
    flavor: 'Its lure is shaped exactly like your lantern. Almost.',
    moves: [
      { kind: 'attack', n: 12, label: 'Jaw Snap', weight: 3 },
      { kind: 'debuff', status: 'weak', n: 2, label: 'Hypnotic Glow', weight: 2 },
      { kind: 'drain', n: 8, label: 'Feeding Bite', weight: 2 },
    ],
  }),
  defineEnemy({
    id: 'ray_veil', name: 'Veil Ray', tier: 'normal', art: 'ray',
    hp: [28, 36], hue: 230, scale: 1.1,
    flavor: 'A shadow that learned to swim, then to hunt.',
    moves: [
      { kind: 'attack', n: 6, times: 2, label: 'Wing Slashes', weight: 3 },
      { kind: 'debuff', status: 'vulnerable', n: 2, label: 'Eclipse', weight: 2 },
      { kind: 'attack', n: 11, label: 'Dive', weight: 2 },
    ],
  }),
  defineEnemy({
    id: 'coral_golem', name: 'Coral Golem', tier: 'normal', art: 'golem',
    hp: [44, 54], hue: 350, scale: 1.15,
    flavor: 'Built by the reef to keep the stairs. The stairs are gone.',
    moves: [
      { kind: 'attack', n: 14, label: 'Reef Slam', weight: 3 },
      { kind: 'block', n: 14, label: 'Calcify', weight: 2 },
      { kind: 'buff', status: 'strength', n: 2, label: 'Grow', weight: 1 },
    ],
  }),
  defineEnemy({
    id: 'squid_scribe', name: 'Squid Scribe', tier: 'normal', art: 'squid',
    hp: [30, 38], hue: 275, scale: 1.05,
    flavor: 'It writes your name in ink, then crosses it out.',
    moves: [
      { kind: 'debuff', status: 'poison', n: 4, label: 'Ink the Water', weight: 2 },
      { kind: 'attack', n: 4, times: 3, label: 'Quill Flurry', weight: 3 },
      { kind: 'block', n: 9, label: 'Ink Veil', weight: 2 },
    ],
  }),
  defineEnemy({
    id: 'turtle_bastion', name: 'Turtle Bastion', tier: 'normal', art: 'turtle',
    hp: [52, 62], hue: 140, scale: 1.18,
    flavor: 'A fortress that outlived its war by three hundred years.',
    moves: [
      { kind: 'block', n: 16, label: 'Withdraw', weight: 3 },
      { kind: 'attack', n: 12, label: 'Bastion Bite', weight: 3 },
      { kind: 'buff', status: 'thorns', n: 2, label: 'Barnacle Coat', weight: 1 },
    ],
  }),
  defineEnemy({
    id: 'shark_bellringer', name: 'Shark Bellringer', tier: 'normal', art: 'shark',
    hp: [40, 50], hue: 210, scale: 1.15,
    flavor: 'It rings the drowned bell with its teeth, once per kill.',
    moves: [
      { kind: 'attack', n: 15, label: 'Bell Toll Bite', weight: 3 },
      { kind: 'buff', status: 'strength', n: 3, label: 'Blood in Water', weight: 2 },
      { kind: 'attack', n: 7, times: 2, label: 'Circling Strikes', weight: 2 },
    ],
  }),

  // ---- Elites -------------------------------------------------------
  defineEnemy({
    id: 'drowned_captain', name: 'The Drowned Captain', tier: 'elite', art: 'captain',
    hp: [86, 96], hue: 175, scale: 1.3,
    flavor: 'He still gives orders. The sea still obeys some of them.',
    moves: [
      { kind: 'attack', n: 16, label: 'Cutlass of Tides', weight: 3 },
      { kind: 'buff', status: 'strength', n: 3, label: 'Rally the Deep', weight: 2 },
      { kind: 'block', n: 18, label: 'Ghostly Guard', weight: 2 },
      { kind: 'debuff', status: 'weak', n: 2, label: 'Dread Command', weight: 2 },
    ],
  }),
  defineEnemy({
    id: 'mother_of_pearls', name: 'Mother of Pearls', tier: 'elite', art: 'clam',
    hp: [78, 88], hue: 315, scale: 1.35,
    flavor: 'Every pearl inside her was once a wish. She keeps them all.',
    moves: [
      { kind: 'block', n: 20, label: 'Pearl Aegis', weight: 2 },
      { kind: 'attack', n: 6, times: 3, label: 'Pearl Volley', weight: 3 },
      { kind: 'buff', status: 'regen', n: 4, label: 'Lustre', weight: 2 },
      { kind: 'debuff', status: 'vulnerable', n: 3, label: 'Glare', weight: 2 },
    ],
  }),
  defineEnemy({
    id: 'storm_kraken', name: 'Storm Kraken', tier: 'elite', art: 'kraken',
    hp: [95, 108], hue: 260, scale: 1.4,
    flavor: 'The storm above is just its reflection, thinking.',
    moves: [
      { kind: 'attack', n: 7, times: 3, label: 'Tentacle Barrage', weight: 3 },
      { kind: 'attack', n: 20, label: 'Crushing Coil', weight: 2 },
      { kind: 'debuff', status: 'poison', n: 5, label: 'Storm Ink', weight: 2 },
    ],
  }),

  // ---- Boss ---------------------------------------------------------
  defineEnemy({
    id: 'the_unlit', name: 'THE UNLIT', tier: 'boss', art: 'unlit',
    hp: [168, 168], hue: 265, scale: 1.65,
    flavor: 'What waits where the light has never reached. It is patient.',
    moves: [
      { kind: 'attack', n: 18, label: 'Extinguish', weight: 3 },
      { kind: 'attack', n: 8, times: 3, label: 'Three Dark Hands', weight: 2 },
      { kind: 'debuff', status: 'weak', n: 2, label: 'Swallow the Glow', weight: 2 },
      { kind: 'buff', status: 'strength', n: 3, label: 'Deeper Dark', weight: 2 },
      { kind: 'block', n: 24, label: 'Veil of Night', weight: 1 },
    ],
  }),
];

export const ENEMY_BY_ID = new Map(ENEMIES.map((enemy) => [enemy.id, enemy]));

export function enemyDefinition(enemyId) {
  const definition = ENEMY_BY_ID.get(enemyId);
  if (!definition) throw new Error(`unknown enemy id: ${enemyId}`);
  return definition;
}

export function enemiesOfTier(tier) {
  return ENEMIES.filter((enemy) => enemy.tier === tier);
}

/** Which normal enemies can appear on a floor (the sea gets meaner). */
export function normalPoolForFloor(floor) {
  const normals = enemiesOfTier('normal');
  if (floor <= 2) return normals.slice(0, 5);
  if (floor <= 5) return normals.slice(0, 8);
  if (floor <= 8) return normals.slice(2, 11);
  return normals.slice(4);
}

/** Build one combat encounter for a node: ids plus a little scaling. */
export function rollEncounter(random, floor, nodeType) {
  if (nodeType === 'boss') return ['the_unlit'];
  if (nodeType === 'elite') {
    const elite = random.pick(enemiesOfTier('elite'));
    return floor >= 8 && random.chance(0.5)
      ? [elite.id, random.pick(normalPoolForFloor(floor)).id]
      : [elite.id];
  }
  const pool = normalPoolForFloor(floor);
  if (floor <= 1) return [random.pick(pool).id];
  const count = random.pickWeighted([[1, 3], [2, 5], [3, floor >= 6 ? 2 : 0.6]]);
  const ids = [];
  for (let i = 0; i < count; i++) ids.push(random.pick(pool).id);
  return ids;
}

let nextEnemyUid = 1;

/** A live enemy instance with rolled HP and a first intent. */
export function makeEnemyInstance(enemyId, random, floor) {
  const definition = enemyDefinition(enemyId);
  const depthBonus = definition.tier === 'normal' ? Math.max(0, floor - 4) * 2 : 0;
  const maxHp = random.nextInt(definition.hp[0], definition.hp[1]) + depthBonus;
  const enemy = {
    uid: nextEnemyUid++,
    defId: enemyId,
    name: definition.name,
    art: definition.art,
    hue: definition.hue,
    scale: definition.scale,
    tier: definition.tier,
    flavor: definition.flavor,
    hp: maxHp,
    maxHp,
    block: 0,
    statuses: { strength: 0, weak: 0, vulnerable: 0, poison: 0, regen: 0, thorns: 0 },
    intent: null,
    moveHistory: [],
  };
  enemy.intent = rollEnemyIntent(enemy, random);
  return enemy;
}

/** Pick the next telegraphed move; avoid the same move three times running. */
export function rollEnemyIntent(enemy, random) {
  const definition = enemyDefinition(enemy.defId);
  let move = random.pickWeighted(definition.moves.map((m) => [m, m.weight]));
  const recent = enemy.moveHistory.slice(-2);
  if (recent.length === 2 && recent.every((label) => label === move.label)) {
    const others = definition.moves.filter((m) => m.label !== move.label);
    if (others.length) move = random.pickWeighted(others.map((m) => [m, m.weight]));
  }
  enemy.moveHistory.push(move.label);
  return { ...move };
}

/** Human-readable intent: icon key plus the number the player must plan for. */
export function describeIntent(enemy) {
  const move = enemy.intent;
  if (!move) return { icon: 'unknown', headline: '?', detail: 'It waits.' };
  const strength = enemy.statuses.strength;
  switch (move.kind) {
    case 'attack': {
      const perHit = Math.max(0, move.n + strength);
      const times = move.times ?? 1;
      return {
        icon: 'attack',
        headline: times > 1 ? `${perHit}×${times}` : `${perHit}`,
        detail: `${move.label}: attacks for ${perHit}${times > 1 ? `, ${times} times` : ''}.`,
      };
    }
    case 'drain':
      return {
        icon: 'drain',
        headline: `${Math.max(0, move.n + strength)}`,
        detail: `${move.label}: attacks and heals for unblocked damage.`,
      };
    case 'block':
      return { icon: 'block', headline: `${move.n}`, detail: `${move.label}: gains ${move.n} Block.` };
    case 'buff':
      return {
        icon: 'buff',
        headline: `+${move.n}`,
        detail: `${move.label}: gains ${move.n} ${move.status}.`,
      };
    case 'debuff':
      return {
        icon: 'debuff',
        headline: `${move.n}`,
        detail: `${move.label}: applies ${move.n} ${move.status} to you.`,
      };
    default:
      return { icon: 'unknown', headline: '?', detail: move.label };
  }
}
