// Story events: small choices with teeth.
//
// Each choice lists effect ops that state.js applies (heal, gold, card,
// relic, upgrade, remove, maxHp, damage...). The text the player reads
// always names the price before they pay it — the sea is cruel, not sly.

function defineEvent(definition) {
  return Object.freeze(definition);
}

export const EVENTS = [
  defineEvent({
    id: 'singing_wreck',
    title: 'The Singing Wreck',
    art: 'wreck', hue: 210,
    body: 'A brig rests on the seabed, upright, sails still set. From its hold comes a slow, sweet singing — the cargo of music boxes, still winding down after a hundred years.',
    choices: [
      {
        label: 'Pry open the hold',
        detail: 'Gain 60 Shells. Take 6 damage from splintered brass.',
        effects: [{ op: 'gold', n: 60 }, { op: 'damage', n: 6 }],
      },
      {
        label: 'Listen, and learn the tune',
        detail: 'Upgrade a random card.',
        effects: [{ op: 'upgradeRandom' }],
      },
      {
        label: 'Sail on',
        detail: 'Nothing happens.',
        effects: [],
      },
    ],
  }),
  defineEvent({
    id: 'drowned_shrine',
    title: 'Shrine of the Ninth Tide',
    art: 'shrine', hue: 265,
    body: 'Nine candles burn underwater, fed by something that is not air. The ninth is taller than you. A bowl waits for an offering.',
    choices: [
      {
        label: 'Offer 40 Shells',
        detail: 'Pay 40 Shells. Heal 18 HP.',
        requiresGold: 40,
        effects: [{ op: 'gold', n: -40 }, { op: 'heal', n: 18 }],
      },
      {
        label: 'Offer a memory',
        detail: 'Remove a card from your deck.',
        effects: [{ op: 'removeChoice' }],
      },
      {
        label: 'Bow and leave',
        detail: 'Gain 4 max HP.',
        effects: [{ op: 'maxHp', n: 4 }],
      },
    ],
  }),
  defineEvent({
    id: 'pearl_diver',
    title: 'The Pearl Diver',
    art: 'diver', hue: 175,
    body: 'An old diver hangs in the blue, unbothered, holding a pearl the size of a plum. "For the keeper," she mouths. "If the keeper can pay the sea\'s price."',
    choices: [
      {
        label: 'Pay 75 Shells for the pearl',
        detail: 'Pay 75 Shells. Gain a relic.',
        requiresGold: 75,
        effects: [{ op: 'gold', n: -75 }, { op: 'relic' }],
      },
      {
        label: 'Trade a card for it',
        detail: 'Remove a card. Gain a relic.',
        effects: [{ op: 'removeChoice' }, { op: 'relic' }],
      },
      {
        label: 'Shake your head',
        detail: 'She shrugs and sinks away.',
        effects: [],
      },
    ],
  }),
  defineEvent({
    id: 'glass_garden',
    title: 'The Glass Garden',
    art: 'garden', hue: 150,
    body: 'Flowers of spun glass grow from a drowned greenhouse, chiming in the current. Some blooms are red. Some are gold. The red ones look sharp.',
    choices: [
      {
        label: 'Pick a gold bloom',
        detail: 'Gain a random uncommon or rare card.',
        effects: [{ op: 'cardRarity', rarity: 'uncommon' }],
      },
      {
        label: 'Pick a red bloom',
        detail: 'Take 8 damage. Gain 8 max HP.',
        effects: [{ op: 'damage', n: 8 }, { op: 'maxHp', n: 8 }],
      },
      {
        label: 'Rest among the chimes',
        detail: 'Heal 12 HP.',
        effects: [{ op: 'heal', n: 12 }],
      },
    ],
  }),
  defineEvent({
    id: 'message_bottle',
    title: 'A Bottle, Addressed to You',
    art: 'bottle', hue: 45,
    body: 'The bottle bumps gently against your lantern. Inside: a chart of these waters, drawn in a hand you almost recognise. Your own, older.',
    choices: [
      {
        label: 'Study the chart',
        detail: 'Upgrade 2 random cards.',
        effects: [{ op: 'upgradeRandom' }, { op: 'upgradeRandom' }],
      },
      {
        label: 'Sell it to the current',
        detail: 'Gain 45 Shells.',
        effects: [{ op: 'gold', n: 45 }],
      },
    ],
  }),
  defineEvent({
    id: 'sleeping_leviathan',
    title: 'The Sleeping Leviathan',
    art: 'whale', hue: 220,
    body: 'Its eye is a door. Its breath moves the whole trench. Barnacles on its flank spell, in no language, a warning and an invitation.',
    choices: [
      {
        label: 'Climb its flank for treasure',
        detail: 'Take 10 damage. Gain a relic.',
        effects: [{ op: 'damage', n: 10 }, { op: 'relic' }],
      },
      {
        label: 'Sing it deeper asleep',
        detail: 'Heal 20 HP.',
        effects: [{ op: 'heal', n: 20 }],
      },
      {
        label: 'Back away slowly',
        detail: 'Gain 30 Shells from its shed scales.',
        effects: [{ op: 'gold', n: 30 }],
      },
    ],
  }),
  defineEvent({
    id: 'gambling_crab',
    title: 'The Gambling Crab',
    art: 'crab', hue: 14,
    body: 'A crab in a waistcoat deals shells onto a flat rock. "Double or nothing, keeper. The house is the sea, and the sea always—" it clicks a claw, "—sometimes loses."',
    choices: [
      {
        label: 'Bet 50 Shells',
        detail: '50% chance to gain 110 Shells.',
        requiresGold: 50,
        effects: [{ op: 'gamble', stake: 50, prize: 110, chance: 0.5 }],
      },
      {
        label: 'Bet your blood instead',
        detail: 'Take 7 damage. 60% chance to gain 90 Shells.',
        effects: [{ op: 'damage', n: 7 }, { op: 'gamble', stake: 0, prize: 90, chance: 0.6 }],
      },
      {
        label: 'Decline politely',
        detail: 'It bows with all its legs.',
        effects: [],
      },
    ],
  }),
  defineEvent({
    id: 'frozen_wave',
    title: 'The Frozen Wave',
    art: 'wave', hue: 195,
    body: 'A wave hangs mid-crash, turned to clear ice by some old argument between winter and the sea. Something glints inside the crest.',
    choices: [
      {
        label: 'Chip it free',
        detail: 'Gain a rare card. Take 5 damage.',
        effects: [{ op: 'cardRarity', rarity: 'rare' }, { op: 'damage', n: 5 }],
      },
      {
        label: 'Melt a path through',
        detail: 'Remove a card from your deck.',
        effects: [{ op: 'removeChoice' }],
      },
      {
        label: 'Admire it and move on',
        detail: 'Heal 6 HP.',
        effects: [{ op: 'heal', n: 6 }],
      },
    ],
  }),
];

export const EVENT_BY_ID = new Map(EVENTS.map((event) => [event.id, event]));

export function eventDefinition(eventId) {
  const definition = EVENT_BY_ID.get(eventId);
  if (!definition) throw new Error(`unknown event id: ${eventId}`);
  return definition;
}

/** Pick an event the run has not seen yet, if any remain. */
export function rollEvent(random, seenEventIds) {
  const fresh = EVENTS.filter((event) => !seenEventIds.includes(event.id));
  return random.pick(fresh.length ? fresh : EVENTS);
}
