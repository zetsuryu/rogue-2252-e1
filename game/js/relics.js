// Relics: lasting treasures with real, checkable effects.
//
// Each relic names the hook it listens to; combat.js and state.js ask
// `hasRelic(run, id)` at exactly those moments. No relic is a stat stick
// with a poem attached — every line of text below is a rule.

function defineRelic(definition) {
  return Object.freeze(definition);
}

export const RELICS = [
  defineRelic({
    id: 'brass_compass', name: 'Brass Compass', icon: 'compass', hue: 42,
    rarity: 'common',
    text: 'At the start of each combat, draw 1 extra card.',
  }),
  defineRelic({
    id: 'ember_wick', name: 'Ember Wick', icon: 'flame', hue: 24,
    rarity: 'common',
    text: 'At the start of each combat, gain 2 Strength.',
  }),
  defineRelic({
    id: 'tide_charm', name: 'Tide Charm', icon: 'wave', hue: 195,
    rarity: 'common',
    text: 'At the start of each combat, gain 8 Block.',
  }),
  defineRelic({
    id: 'pearl_purse', name: 'Pearl Purse', icon: 'coin', hue: 50,
    rarity: 'common',
    text: 'Gain 30 Shells now. Combat rewards give +8 Shells.',
  }),
  defineRelic({
    id: 'kelp_sandals', name: 'Kelp Sandals', icon: 'kelp', hue: 130,
    rarity: 'common',
    text: 'The first card you play each combat costs 1 less Energy.',
  }),
  defineRelic({
    id: 'barnacle_heart', name: 'Barnacle Heart', icon: 'heart', hue: 350,
    rarity: 'uncommon',
    text: 'Raise max HP by 12 and heal 12.',
  }),
  defineRelic({
    id: 'storm_battery', name: 'Storm Battery', icon: 'spark', hue: 55,
    rarity: 'uncommon',
    text: 'Gain 1 extra Energy on the first turn of each combat.',
  }),
  defineRelic({
    id: 'mirror_shard', name: 'Mirror Shard', icon: 'mirror', hue: 280,
    rarity: 'uncommon',
    text: 'Whenever you play 3 Attacks in one turn, draw 1 card.',
  }),
  defineRelic({
    id: 'salt_crown', name: 'Salt Crown', icon: 'crown', hue: 200,
    rarity: 'uncommon',
    text: 'Elites and the boss start combat with 2 Weak and 2 Vulnerable.',
  }),
  defineRelic({
    id: 'drowned_key', name: 'Drowned Key', icon: 'key', hue: 45,
    rarity: 'uncommon',
    text: 'Shop prices are 20% lower.',
  }),
  defineRelic({
    id: 'phoenix_oil', name: 'Phoenix Oil', icon: 'drop', hue: 18,
    rarity: 'rare',
    text: 'The first time you would die, revive at 30% HP instead. Once.',
  }),
  defineRelic({
    id: 'second_lantern', name: 'Second Lantern', icon: 'lantern', hue: 38,
    rarity: 'rare',
    text: 'Gain 1 extra Energy every turn.',
  }),
  defineRelic({
    id: 'abyssal_pearl', name: 'Abyssal Pearl', icon: 'pearl', hue: 300,
    rarity: 'rare',
    text: 'At the start of your turn, apply 2 Poison to ALL enemies.',
  }),
  defineRelic({
    id: 'keepers_oath', name: "Keeper's Oath", icon: 'anchor', hue: 220,
    rarity: 'rare',
    text: 'Whenever you gain Block, gain 1 more. Heal 4 after each combat.',
  }),
];

export const RELIC_BY_ID = new Map(RELICS.map((relic) => [relic.id, relic]));

export function relicDefinition(relicId) {
  const definition = RELIC_BY_ID.get(relicId);
  if (!definition) throw new Error(`unknown relic id: ${relicId}`);
  return definition;
}

export function hasRelic(run, relicId) {
  return run.relics.includes(relicId);
}

/** Relics the player does not own yet, optionally of one rarity. */
export function unownedRelics(run, rarity = null) {
  return RELICS.filter(
    (relic) => !run.relics.includes(relic.id) && (rarity === null || relic.rarity === rarity),
  );
}

/** Offer relic choices: elites skew rare, treasure is generous. */
export function rollRelicChoices(random, run, count, source) {
  const pool = unownedRelics(run);
  if (!pool.length) return [];
  const weighted = pool.map((relic) => {
    let weight = { common: 5, uncommon: 3, rare: 1 }[relic.rarity];
    if (source === 'elite') weight = { common: 2, uncommon: 4, rare: 2 }[relic.rarity];
    if (source === 'treasure') weight = { common: 3, uncommon: 4, rare: 2 }[relic.rarity];
    return [relic.id, weight];
  });
  const chosen = [];
  const remaining = [...weighted];
  while (chosen.length < count && remaining.length) {
    const id = random.pickWeighted(remaining);
    chosen.push(id);
    remaining.splice(remaining.findIndex(([candidate]) => candidate === id), 1);
  }
  return chosen;
}

export function relicShopPrice(relicId, random) {
  const base = { common: 110, uncommon: 160, rare: 240 }[relicDefinition(relicId).rarity];
  return Math.round(base * (0.9 + random.nextFloat() * 0.2));
}
