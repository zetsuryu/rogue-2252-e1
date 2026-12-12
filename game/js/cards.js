// The card pool of Lanternfall.
//
// Cards are pure data. Every card is a list of small effect ops that one
// interpreter (combat.js) resolves in order, so a new card is a new row
// here, never new engine code. Balance baseline: 1 energy buys about
// 6 damage or 5 block; an upgrade adds roughly half again; rares may
// break the budget but pay for it with exhaust or a drawback.
//
// Op vocabulary (interpreted by applyCardEffects in combat.js):
//   damage / damageAll   { n, times }   strike one enemy / every enemy
//   block                { n }          gain block (plus dexterity)
//   draw                 { n }          draw cards
//   energy               { n }          gain energy this turn
//   strength/dexterity/regen/thorns { n }  lasting player statuses
//   weak/vulnerable/poison { n }        debuff the target (or *All)
//   heal                 { n }          restore HP
//   loseHp               { n }          pay HP (never below 1)
//   gold                 { n }          find shells (gold)
//   discardRandom        { n }          discard random hand cards
//   copyNext             {}             next attack this turn strikes twice

function defineCard(definition) {
  return Object.freeze({ exhaust: false, ethereal: false, retain: false, ...definition });
}

export const CARD_RARITIES = ['starter', 'common', 'uncommon', 'rare'];

export const RARITY_LABELS = {
  starter: 'Starter',
  common: 'Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
};

export const CARD_TYPE_LABELS = {
  attack: 'Attack',
  skill: 'Skill',
  power: 'Power',
};

export const CARDS = [
  // ---- Starter deck -------------------------------------------------
  defineCard({
    id: 'lantern_strike', name: 'Lantern Strike', cost: 1, type: 'attack',
    rarity: 'starter', target: 'enemy', icon: 'lantern', hue: 38,
    text: 'Deal 6 damage.',
    effects: [{ op: 'damage', n: 6 }],
    plus: { text: 'Deal 9 damage.', effects: [{ op: 'damage', n: 9 }] },
  }),
  defineCard({
    id: 'tide_guard', name: 'Tide Guard', cost: 1, type: 'skill',
    rarity: 'starter', target: 'none', icon: 'wave', hue: 190,
    text: 'Gain 5 Block.',
    effects: [{ op: 'block', n: 5 }],
    plus: { text: 'Gain 8 Block.', effects: [{ op: 'block', n: 8 }] },
  }),
  defineCard({
    id: 'wick_flare', name: 'Wick Flare', cost: 2, type: 'attack',
    rarity: 'starter', target: 'enemy', icon: 'flame', hue: 22,
    text: 'Deal 8 damage. Apply 2 Weak.',
    effects: [{ op: 'damage', n: 8 }, { op: 'weak', n: 2 }],
    plus: {
      text: 'Deal 11 damage. Apply 2 Weak.',
      effects: [{ op: 'damage', n: 11 }, { op: 'weak', n: 2 }],
    },
  }),

  // ---- Commons ------------------------------------------------------
  defineCard({
    id: 'harpoon_toss', name: 'Harpoon Toss', cost: 1, type: 'attack',
    rarity: 'common', target: 'enemy', icon: 'harpoon', hue: 205,
    text: 'Deal 7 damage.',
    effects: [{ op: 'damage', n: 7 }],
    plus: { text: 'Deal 10 damage.', effects: [{ op: 'damage', n: 10 }] },
  }),
  defineCard({
    id: 'coral_shield', name: 'Coral Shield', cost: 1, type: 'skill',
    rarity: 'common', target: 'none', icon: 'coral', hue: 350,
    text: 'Gain 6 Block.',
    effects: [{ op: 'block', n: 6 }],
    plus: { text: 'Gain 9 Block.', effects: [{ op: 'block', n: 9 }] },
  }),
  defineCard({
    id: 'quick_current', name: 'Quick Current', cost: 0, type: 'attack',
    rarity: 'common', target: 'enemy', icon: 'current', hue: 175,
    text: 'Deal 3 damage. Draw 1 card.',
    effects: [{ op: 'damage', n: 3 }, { op: 'draw', n: 1 }],
    plus: {
      text: 'Deal 5 damage. Draw 1 card.',
      effects: [{ op: 'damage', n: 5 }, { op: 'draw', n: 1 }],
    },
  }),
  defineCard({
    id: 'kelp_snare', name: 'Kelp Snare', cost: 1, type: 'skill',
    rarity: 'common', target: 'enemy', icon: 'kelp', hue: 130,
    text: 'Apply 2 Weak. Gain 4 Block.',
    effects: [{ op: 'weak', n: 2 }, { op: 'block', n: 4 }],
    plus: {
      text: 'Apply 3 Weak. Gain 6 Block.',
      effects: [{ op: 'weak', n: 3 }, { op: 'block', n: 6 }],
    },
  }),
  defineCard({
    id: 'glass_dart', name: 'Glass Dart', cost: 0, type: 'attack',
    rarity: 'common', target: 'enemy', icon: 'dart', hue: 160,
    text: 'Deal 4 damage.',
    effects: [{ op: 'damage', n: 4 }],
    plus: { text: 'Deal 6 damage.', effects: [{ op: 'damage', n: 6 }] },
  }),
  defineCard({
    id: 'bubble_veil', name: 'Bubble Veil', cost: 1, type: 'skill',
    rarity: 'common', target: 'none', icon: 'bubble', hue: 195,
    text: 'Gain 4 Block. Draw 1 card.',
    effects: [{ op: 'block', n: 4 }, { op: 'draw', n: 1 }],
    plus: {
      text: 'Gain 6 Block. Draw 1 card.',
      effects: [{ op: 'block', n: 6 }, { op: 'draw', n: 1 }],
    },
  }),
  defineCard({
    id: 'salt_bite', name: 'Salt Bite', cost: 1, type: 'attack',
    rarity: 'common', target: 'enemy', icon: 'fang', hue: 45,
    text: 'Deal 5 damage. Apply 2 Poison.',
    effects: [{ op: 'damage', n: 5 }, { op: 'poison', n: 2 }],
    plus: {
      text: 'Deal 7 damage. Apply 3 Poison.',
      effects: [{ op: 'damage', n: 7 }, { op: 'poison', n: 3 }],
    },
  }),
  defineCard({
    id: 'undertow', name: 'Undertow', cost: 1, type: 'attack',
    rarity: 'common', target: 'all', icon: 'wave', hue: 215,
    text: 'Deal 4 damage to ALL enemies.',
    effects: [{ op: 'damageAll', n: 4 }],
    plus: { text: 'Deal 6 damage to ALL enemies.', effects: [{ op: 'damageAll', n: 6 }] },
  }),
  defineCard({
    id: 'steady_hand', name: 'Steady Hand', cost: 1, type: 'skill',
    rarity: 'common', target: 'none', icon: 'hand', hue: 40,
    text: 'Draw 2 cards.',
    effects: [{ op: 'draw', n: 2 }],
    plus: { cost: 0, text: 'Draw 2 cards.', effects: [{ op: 'draw', n: 2 }] },
  }),
  defineCard({
    id: 'iron_anchor', name: 'Iron Anchor', cost: 2, type: 'attack',
    rarity: 'common', target: 'enemy', icon: 'anchor', hue: 230,
    text: 'Deal 13 damage.',
    effects: [{ op: 'damage', n: 13 }],
    plus: { text: 'Deal 18 damage.', effects: [{ op: 'damage', n: 18 }] },
  }),
  defineCard({
    id: 'shell_wall', name: 'Shell Wall', cost: 2, type: 'skill',
    rarity: 'common', target: 'none', icon: 'shell', hue: 30,
    text: 'Gain 12 Block.',
    effects: [{ op: 'block', n: 12 }],
    plus: { text: 'Gain 16 Block.', effects: [{ op: 'block', n: 16 }] },
  }),
  defineCard({
    id: 'mark_the_deep', name: 'Mark the Deep', cost: 1, type: 'skill',
    rarity: 'common', target: 'enemy', icon: 'eye', hue: 265,
    text: 'Apply 2 Vulnerable.',
    effects: [{ op: 'vulnerable', n: 2 }],
    plus: { cost: 0, text: 'Apply 2 Vulnerable.', effects: [{ op: 'vulnerable', n: 2 }] },
  }),
  defineCard({
    id: 'twin_sparks', name: 'Twin Sparks', cost: 1, type: 'attack',
    rarity: 'common', target: 'enemy', icon: 'spark', hue: 48,
    text: 'Deal 3 damage twice.',
    effects: [{ op: 'damage', n: 3, times: 2 }],
    plus: { text: 'Deal 4 damage twice.', effects: [{ op: 'damage', n: 4, times: 2 }] },
  }),

  // ---- Uncommons ----------------------------------------------------
  defineCard({
    id: 'storm_lantern', name: 'Storm Lantern', cost: 2, type: 'attack',
    rarity: 'uncommon', target: 'all', icon: 'lantern', hue: 55,
    text: 'Deal 8 damage to ALL enemies.',
    effects: [{ op: 'damageAll', n: 8 }],
    plus: { text: 'Deal 11 damage to ALL enemies.', effects: [{ op: 'damageAll', n: 11 }] },
  }),
  defineCard({
    id: 'pressure_wave', name: 'Pressure Wave', cost: 1, type: 'skill',
    rarity: 'uncommon', target: 'all', icon: 'wave', hue: 200,
    text: 'Apply 1 Weak and 1 Vulnerable to ALL enemies.',
    effects: [{ op: 'weakAll', n: 1 }, { op: 'vulnerableAll', n: 1 }],
    plus: {
      text: 'Apply 2 Weak and 1 Vulnerable to ALL enemies.',
      effects: [{ op: 'weakAll', n: 2 }, { op: 'vulnerableAll', n: 1 }],
    },
  }),
  defineCard({
    id: 'brine_blood', name: 'Brine Blood', cost: 1, type: 'power',
    rarity: 'uncommon', target: 'none', icon: 'drop', hue: 355,
    text: 'Gain 2 Strength.',
    effects: [{ op: 'strength', n: 2 }],
    plus: { text: 'Gain 3 Strength.', effects: [{ op: 'strength', n: 3 }] },
  }),
  defineCard({
    id: 'slick_scales', name: 'Slick Scales', cost: 1, type: 'power',
    rarity: 'uncommon', target: 'none', icon: 'scale', hue: 150,
    text: 'Gain 2 Dexterity.',
    effects: [{ op: 'dexterity', n: 2 }],
    plus: { text: 'Gain 3 Dexterity.', effects: [{ op: 'dexterity', n: 3 }] },
  }),
  defineCard({
    id: 'second_wind', name: 'Second Wind', cost: 1, type: 'skill',
    rarity: 'uncommon', target: 'none', icon: 'wind', hue: 185,
    text: 'Gain 1 Energy. Draw 2 cards. Exhaust.',
    exhaust: true,
    effects: [{ op: 'energy', n: 1 }, { op: 'draw', n: 2 }],
    plus: {
      text: 'Gain 2 Energy. Draw 2 cards. Exhaust.',
      effects: [{ op: 'energy', n: 2 }, { op: 'draw', n: 2 }],
    },
  }),
  defineCard({
    id: 'venom_tide', name: 'Venom Tide', cost: 1, type: 'skill',
    rarity: 'uncommon', target: 'all', icon: 'drop', hue: 95,
    text: 'Apply 3 Poison to ALL enemies.',
    effects: [{ op: 'poisonAll', n: 3 }],
    plus: { text: 'Apply 5 Poison to ALL enemies.', effects: [{ op: 'poisonAll', n: 5 }] },
  }),
  defineCard({
    id: 'reef_guardian', name: 'Reef Guardian', cost: 2, type: 'skill',
    rarity: 'uncommon', target: 'none', icon: 'coral', hue: 15,
    text: 'Gain 10 Block and 3 Thorns.',
    effects: [{ op: 'block', n: 10 }, { op: 'thorns', n: 3 }],
    plus: {
      text: 'Gain 14 Block and 4 Thorns.',
      effects: [{ op: 'block', n: 14 }, { op: 'thorns', n: 4 }],
    },
  }),
  defineCard({
    id: 'riptide_blade', name: 'Riptide Blade', cost: 2, type: 'attack',
    rarity: 'uncommon', target: 'enemy', icon: 'blade', hue: 210,
    text: 'Deal 9 damage. Draw 1 card.',
    effects: [{ op: 'damage', n: 9 }, { op: 'draw', n: 1 }],
    plus: {
      text: 'Deal 12 damage. Draw 2 cards.',
      effects: [{ op: 'damage', n: 12 }, { op: 'draw', n: 2 }],
    },
  }),
  defineCard({
    id: 'mirror_glass', name: 'Mirror Glass', cost: 1, type: 'skill',
    rarity: 'uncommon', target: 'none', icon: 'mirror', hue: 280,
    text: 'Your next Attack this turn strikes twice. Exhaust.',
    exhaust: true,
    effects: [{ op: 'copyNext' }],
    plus: { cost: 0, text: 'Your next Attack this turn strikes twice. Exhaust.', effects: [{ op: 'copyNext' }] },
  }),
  defineCard({
    id: 'deep_breath', name: 'Deep Breath', cost: 1, type: 'skill',
    rarity: 'uncommon', target: 'none', icon: 'bubble', hue: 170,
    text: 'Heal 5 HP. Gain 5 Block. Exhaust.',
    exhaust: true,
    effects: [{ op: 'heal', n: 5 }, { op: 'block', n: 5 }],
    plus: {
      text: 'Heal 8 HP. Gain 7 Block. Exhaust.',
      effects: [{ op: 'heal', n: 8 }, { op: 'block', n: 7 }],
    },
  }),
  defineCard({
    id: 'barnacle_armor', name: 'Barnacle Armor', cost: 2, type: 'power',
    rarity: 'uncommon', target: 'none', icon: 'shell', hue: 35,
    text: 'Gain 4 Thorns.',
    effects: [{ op: 'thorns', n: 4 }],
    plus: { cost: 1, text: 'Gain 4 Thorns.', effects: [{ op: 'thorns', n: 4 }] },
  }),
  defineCard({
    id: 'floodgate', name: 'Floodgate', cost: 2, type: 'attack',
    rarity: 'uncommon', target: 'enemy', icon: 'gate', hue: 225,
    text: 'Deal 7 damage 3 times.',
    effects: [{ op: 'damage', n: 7, times: 3 }],
    plus: { text: 'Deal 9 damage 3 times.', effects: [{ op: 'damage', n: 9, times: 3 }] },
  }),
  defineCard({
    id: 'glimmer_moth', name: 'Glimmer Moth', cost: 1, type: 'skill',
    rarity: 'uncommon', target: 'none', icon: 'moth', hue: 300,
    text: 'Gain 2 Energy. Discard 1 random card.',
    effects: [{ op: 'energy', n: 2 }, { op: 'discardRandom', n: 1 }],
    plus: {
      text: 'Gain 2 Energy. Draw 1 card. Discard 1 random card.',
      effects: [{ op: 'energy', n: 2 }, { op: 'draw', n: 1 }, { op: 'discardRandom', n: 1 }],
    },
  }),
  defineCard({
    id: 'patient_tide', name: 'Patient Tide', cost: 1, type: 'skill',
    rarity: 'uncommon', target: 'none', icon: 'moon', hue: 240,
    text: 'Retain. Gain 9 Block.',
    retain: true,
    effects: [{ op: 'block', n: 9 }],
    plus: { text: 'Retain. Gain 13 Block.', effects: [{ op: 'block', n: 13 }] },
  }),

  // ---- Rares --------------------------------------------------------
  defineCard({
    id: 'sunken_sun', name: 'Sunken Sun', cost: 3, type: 'attack',
    rarity: 'rare', target: 'all', icon: 'sun', hue: 42,
    text: 'Deal 16 damage to ALL enemies. Exhaust.',
    exhaust: true,
    effects: [{ op: 'damageAll', n: 16 }],
    plus: { text: 'Deal 22 damage to ALL enemies. Exhaust.', effects: [{ op: 'damageAll', n: 22 }] },
  }),
  defineCard({
    id: 'heart_of_the_reef', name: 'Heart of the Reef', cost: 2, type: 'power',
    rarity: 'rare', target: 'none', icon: 'heart', hue: 340,
    text: 'Gain 3 Regen.',
    effects: [{ op: 'regen', n: 3 }],
    plus: { cost: 1, text: 'Gain 3 Regen.', effects: [{ op: 'regen', n: 3 }] },
  }),
  defineCard({
    id: 'abyssal_oath', name: 'Abyssal Oath', cost: 1, type: 'skill',
    rarity: 'rare', target: 'none', icon: 'eye', hue: 270,
    text: 'Lose 4 HP. Gain 3 Strength and 2 Energy. Exhaust.',
    exhaust: true,
    effects: [{ op: 'loseHp', n: 4 }, { op: 'strength', n: 3 }, { op: 'energy', n: 2 }],
    plus: {
      text: 'Lose 3 HP. Gain 4 Strength and 2 Energy. Exhaust.',
      effects: [{ op: 'loseHp', n: 3 }, { op: 'strength', n: 4 }, { op: 'energy', n: 2 }],
    },
  }),
  defineCard({
    id: 'tempest_crown', name: 'Tempest Crown', cost: 2, type: 'power',
    rarity: 'rare', target: 'none', icon: 'crown', hue: 200,
    text: 'Gain 2 Strength and 2 Dexterity.',
    effects: [{ op: 'strength', n: 2 }, { op: 'dexterity', n: 2 }],
    plus: {
      text: 'Gain 3 Strength and 3 Dexterity.',
      effects: [{ op: 'strength', n: 3 }, { op: 'dexterity', n: 3 }],
    },
  }),
  defineCard({
    id: 'leviathan_call', name: 'Leviathan Call', cost: 3, type: 'attack',
    rarity: 'rare', target: 'enemy', icon: 'whale', hue: 220,
    text: 'Deal 28 damage.',
    effects: [{ op: 'damage', n: 28 }],
    plus: { text: 'Deal 38 damage.', effects: [{ op: 'damage', n: 38 }] },
  }),
  defineCard({
    id: 'eternal_flame', name: 'Eternal Flame', cost: 1, type: 'power',
    rarity: 'rare', target: 'none', icon: 'flame', hue: 18,
    text: 'At the start of your turn, gain 1 Energy.',
    effects: [{ op: 'eternalFlame', n: 1 }],
    plus: { cost: 0, text: 'At the start of your turn, gain 1 Energy.', effects: [{ op: 'eternalFlame', n: 1 }] },
  }),
  defineCard({
    id: 'drowned_bell', name: 'Drowned Bell', cost: 2, type: 'attack',
    rarity: 'rare', target: 'all', icon: 'bell', hue: 46,
    text: 'Deal 10 damage to ALL enemies. Apply 2 Weak to ALL.',
    effects: [{ op: 'damageAll', n: 10 }, { op: 'weakAll', n: 2 }],
    plus: {
      text: 'Deal 14 damage to ALL enemies. Apply 2 Weak to ALL.',
      effects: [{ op: 'damageAll', n: 14 }, { op: 'weakAll', n: 2 }],
    },
  }),
  defineCard({
    id: 'golden_current', name: 'Golden Current', cost: 0, type: 'skill',
    rarity: 'rare', target: 'none', icon: 'coin', hue: 50,
    text: 'Ethereal. Gain 25 Shells. Draw 1 card.',
    ethereal: true,
    effects: [{ op: 'gold', n: 25 }, { op: 'draw', n: 1 }],
    plus: {
      text: 'Gain 35 Shells. Draw 1 card.',
      effects: [{ op: 'gold', n: 35 }, { op: 'draw', n: 1 }],
    },
  }),
  defineCard({
    id: 'last_light', name: 'Last Light', cost: 2, type: 'attack',
    rarity: 'rare', target: 'enemy', icon: 'lantern', hue: 36,
    text: 'Deal 12 damage. Heal HP equal to unblocked damage. Exhaust.',
    exhaust: true,
    effects: [{ op: 'damage', n: 12, lifesteal: true }],
    plus: {
      text: 'Deal 17 damage. Heal HP equal to unblocked damage. Exhaust.',
      effects: [{ op: 'damage', n: 17, lifesteal: true }],
    },
  }),
];

export const CARD_BY_ID = new Map(CARDS.map((card) => [card.id, card]));

/** Look up a card definition, throwing on a typo'd id. */
export function cardDefinition(cardId) {
  const definition = CARD_BY_ID.get(cardId);
  if (!definition) throw new Error(`unknown card id: ${cardId}`);
  return definition;
}

/** The starter deck: ten cards, a two-turn cycle at five drawn a turn. */
export function starterDeckIds() {
  return [
    'lantern_strike', 'lantern_strike', 'lantern_strike', 'lantern_strike',
    'tide_guard', 'tide_guard', 'tide_guard', 'tide_guard',
    'wick_flare', 'quick_current',
  ];
}

/** Cards that can appear as rewards or in the shop. */
export function rewardPoolCards() {
  return CARDS.filter((card) => card.rarity !== 'starter');
}

/** Roll one reward card's rarity; deeper floors skew richer. */
export function rollRewardRarity(random, floor) {
  const rareChance = 0.04 + floor * 0.008;
  const uncommonChance = 0.32 + floor * 0.01;
  const roll = random.nextFloat();
  if (roll < rareChance) return 'rare';
  if (roll < rareChance + uncommonChance) return 'uncommon';
  return 'common';
}

/** Offer `count` distinct reward cards for a floor. */
export function rollRewardCards(random, floor, count = 3) {
  const offered = [];
  const seen = new Set();
  let guard = 0;
  while (offered.length < count && guard++ < 200) {
    const rarity = rollRewardRarity(random, floor);
    const pool = rewardPoolCards().filter((card) => card.rarity === rarity);
    const card = random.pick(pool);
    if (seen.has(card.id)) continue;
    seen.add(card.id);
    offered.push(card.id);
  }
  return offered;
}

/** Shop price in shells for a card, by rarity, with a little jitter. */
export function cardShopPrice(cardId, random) {
  const base = { common: 48, uncommon: 78, rare: 150, starter: 40 }[cardDefinition(cardId).rarity];
  return Math.round(base * (0.9 + random.nextFloat() * 0.25));
}

let nextCardUid = 1;

/** A card instance: unique id, lives in exactly one zone at a time. */
export function makeCardInstance(cardId, upgraded = false) {
  return { uid: nextCardUid++, defId: cardId, upgraded };
}

/** Effective cost/text/effects of an instance (upgrade applied). */
export function effectiveCard(instance) {
  const definition = cardDefinition(instance.defId);
  if (!instance.upgraded || !definition.plus) {
    return {
      ...definition,
      displayName: definition.name,
      cost: definition.cost,
      text: definition.text,
      effects: definition.effects,
    };
  }
  return {
    ...definition,
    displayName: `${definition.name}+`,
    cost: definition.plus.cost ?? definition.cost,
    text: definition.plus.text,
    effects: definition.plus.effects,
  };
}
