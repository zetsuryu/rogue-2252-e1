// Run state: everything that lives for one descent and dies with it.
//
// A run is a plain object (no classes, no DOM) so the logic can be
// tested headlessly in Node. The screen the player is looking at is
// kept beside the run in main.js; this module owns the rules of the
// journey between fights: rewards, shops, rests, events, relics.

import { streamFor } from './rng.js';
import {
  cardDefinition, cardShopPrice, makeCardInstance, rollRewardCards,
  rewardPoolCards, starterDeckIds,
} from './cards.js';
import { generateMap, mapNodeById } from './mapgen.js';
import { hasRelic, relicDefinition, relicShopPrice, rollRelicChoices } from './relics.js';
import { eventDefinition } from './events.js';

export const STARTING_HP = 72;
export const STARTING_GOLD = 99;
export const BASE_ENERGY = 3;
export const HAND_SIZE = 5;
export const HAND_CAP = 10;

/** A fresh run from a seed text. Same seed, same sea. */
export function createRun(seedText) {
  const run = {
    seedText,
    hp: STARTING_HP,
    maxHp: STARTING_HP,
    gold: STARTING_GOLD,
    deck: starterDeckIds().map((id) => makeCardInstance(id)),
    relics: [],
    map: generateMap(streamFor(seedText, 'map')),
    currentNodeId: null,
    visitedNodeIds: [],
    floor: 0,
    seenEventIds: [],
    phoenixUsed: false,
    removeCount: 0,
    stats: {
      combatsWon: 0,
      elitesSlain: 0,
      cardsPlayed: 0,
      damageDealt: 0,
      damageTaken: 0,
      goldEarned: 0,
      cardsAdded: 0,
      relicsFound: 0,
      turnsTaken: 0,
      biggestHit: 0,
    },
  };
  run.currentNodeId = run.map.startId;
  run.visitedNodeIds.push(run.map.startId);
  return run;
}

/** The node the keeper is standing on. */
export function currentNode(run) {
  return mapNodeById(run.map, run.currentNodeId);
}

/** Move to a connected node; returns the node or null if illegal. */
export function moveToNode(run, nodeId) {
  const here = currentNode(run);
  if (!here || !here.next.includes(nodeId)) return null;
  run.currentNodeId = nodeId;
  run.visitedNodeIds.push(nodeId);
  const node = currentNode(run);
  run.floor = node.floor;
  return node;
}

export function healPlayer(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

export function damagePlayerOutsideCombat(run, amount) {
  run.hp = Math.max(1, run.hp - amount); // events wound, they do not kill
  return run.hp;
}

export function gainGold(run, amount) {
  run.gold = Math.max(0, run.gold + amount);
  if (amount > 0) run.stats.goldEarned += amount;
  return run.gold;
}

export function addCardToDeck(run, cardId, upgraded = false) {
  const instance = makeCardInstance(cardId, upgraded);
  run.deck.push(instance);
  run.stats.cardsAdded++;
  return instance;
}

export function removeCardFromDeck(run, uid) {
  const index = run.deck.findIndex((card) => card.uid === uid);
  if (index === -1) return null;
  return run.deck.splice(index, 1)[0];
}

export function upgradeCardInDeck(run, uid) {
  const card = run.deck.find((candidate) => candidate.uid === uid);
  if (!card || card.upgraded) return false;
  card.upgraded = true;
  return true;
}

/** Upgrade a random unupgraded card; returns its name or null. */
export function upgradeRandomCard(run, random) {
  const candidates = run.deck.filter((card) => !card.upgraded);
  if (!candidates.length) return null;
  const card = random.pick(candidates);
  card.upgraded = true;
  return cardDefinition(card.defId).name;
}

/** Gain a relic and apply its immediate (non-combat) effects. */
export function gainRelic(run, relicId) {
  if (hasRelic(run, relicId)) return false;
  run.relics.push(relicId);
  run.stats.relicsFound++;
  if (relicId === 'barnacle_heart') {
    run.maxHp += 12;
    healPlayer(run, 12);
  }
  if (relicId === 'pearl_purse') gainGold(run, 30);
  return true;
}

/** Post-combat reward: shells, a choice of cards, maybe a relic. */
export function generateCombatReward(run, nodeType) {
  const random = streamFor(run.seedText, 'reward', run.floor * 31 + run.stats.combatsWon);
  const baseGold = nodeType === 'elite'
    ? random.nextInt(38, 58)
    : nodeType === 'boss'
      ? random.nextInt(90, 120)
      : random.nextInt(14, 30);
  const gold = baseGold + (hasRelic(run, 'pearl_purse') ? 8 : 0);
  return {
    gold,
    cardIds: rollRewardCards(random, run.floor, 3),
    relicIds: nodeType === 'elite' || nodeType === 'boss'
      ? rollRelicChoices(random, run, 2, 'elite')
      : [],
    cardTaken: false,
    relicTaken: false,
  };
}

/** A treasure room: a relic choice and a pile of shells. */
export function generateTreasure(run) {
  const random = streamFor(run.seedText, 'treasure', run.floor);
  return {
    gold: random.nextInt(35, 70),
    relicIds: rollRelicChoices(random, run, 2, 'treasure'),
    relicTaken: false,
  };
}

/** The shop's stock for this floor. Prices honour the Drowned Key. */
export function generateShop(run) {
  const random = streamFor(run.seedText, 'shop', run.floor * 17 + run.visitedNodeIds.length);
  const discount = hasRelic(run, 'drowned_key') ? 0.8 : 1;
  const cardIds = [];
  const pool = rewardPoolCards();
  let guard = 0;
  while (cardIds.length < 5 && guard++ < 200) {
    const card = random.pick(pool);
    if (!cardIds.includes(card.id)) cardIds.push(card.id);
  }
  const cards = cardIds.map((cardId) => ({
    cardId,
    price: Math.round(cardShopPrice(cardId, random) * discount),
    sold: false,
  }));
  const relics = rollRelicChoices(random, run, 2, 'shop').map((relicId) => ({
    relicId,
    price: Math.round(relicShopPrice(relicId, random) * discount),
    sold: false,
  }));
  return {
    cards,
    relics,
    healPrice: Math.round(55 * discount),
    healAmount: 22,
    healSold: false,
    removePrice: Math.round((75 + run.removeCount * 25) * discount),
    removeSold: false,
  };
}

export function buyShopCard(run, shop, index) {
  const item = shop.cards[index];
  if (!item || item.sold || run.gold < item.price) return false;
  gainGold(run, -item.price);
  item.sold = true;
  addCardToDeck(run, item.cardId);
  return true;
}

export function buyShopRelic(run, shop, index) {
  const item = shop.relics[index];
  if (!item || item.sold || run.gold < item.price) return false;
  gainGold(run, -item.price);
  item.sold = true;
  gainRelic(run, item.relicId);
  return true;
}

export function buyShopHeal(run, shop) {
  if (shop.healSold || run.gold < shop.healPrice || run.hp >= run.maxHp) return false;
  gainGold(run, -shop.healPrice);
  shop.healSold = true;
  healPlayer(run, shop.healAmount);
  return true;
}

/** How much a rest heals: 30% of max HP, rounded up. */
export function restHealAmount(run) {
  return Math.ceil(run.maxHp * 0.3);
}

/**
 * Apply an event choice. Returns a list of outcome lines for the UI and
 * flags when the player must pick a card to remove.
 */
export function applyEventChoice(run, eventId, choiceIndex) {
  const event = eventDefinition(eventId);
  const choice = event.choices[choiceIndex];
  const random = streamFor(run.seedText, 'event', run.floor * 13 + choiceIndex);
  const outcomes = [];
  let needsRemoveChoice = false;

  for (const effect of choice.effects) {
    switch (effect.op) {
      case 'gold':
        gainGold(run, effect.n);
        outcomes.push(effect.n >= 0 ? `Gained ${effect.n} Shells.` : `Paid ${-effect.n} Shells.`);
        break;
      case 'heal':
        outcomes.push(`Healed ${healPlayer(run, effect.n)} HP.`);
        break;
      case 'damage':
        damagePlayerOutsideCombat(run, effect.n);
        outcomes.push(`Took ${effect.n} damage.`);
        break;
      case 'maxHp':
        run.maxHp += effect.n;
        healPlayer(run, effect.n);
        outcomes.push(`Max HP rose by ${effect.n}.`);
        break;
      case 'upgradeRandom': {
        const name = upgradeRandomCard(run, random);
        outcomes.push(name ? `${name} was upgraded.` : 'Nothing left to upgrade.');
        break;
      }
      case 'removeChoice':
        needsRemoveChoice = true;
        outcomes.push('Choose a card to let go.');
        break;
      case 'relic': {
        const [relicId] = rollRelicChoices(random, run, 1, 'treasure');
        if (relicId) {
          gainRelic(run, relicId);
          outcomes.push(`Gained the ${relicDefinition(relicId).name}.`);
        } else {
          gainGold(run, 60);
          outcomes.push('No relics remain; gained 60 Shells instead.');
        }
        break;
      }
      case 'cardRarity': {
        const pool = rewardPoolCards().filter(
          (card) => card.rarity === effect.rarity
            || (effect.rarity === 'uncommon' && card.rarity === 'rare'),
        );
        const card = random.pick(pool);
        addCardToDeck(run, card.id);
        outcomes.push(`Added ${card.name} to your deck.`);
        break;
      }
      case 'gamble': {
        gainGold(run, -effect.stake);
        if (random.chance(effect.chance)) {
          gainGold(run, effect.prize);
          outcomes.push(`The crab bows. You win ${effect.prize} Shells.`);
        } else {
          outcomes.push('The crab clicks happily. The sea keeps your stake.');
        }
        break;
      }
      default:
        break;
    }
  }
  if (!outcomes.length) outcomes.push('You move on, lantern high.');
  return { outcomes, needsRemoveChoice };
}

/** Score-ish summary for the victory / defeat screens. */
export function runSummary(run, victory) {
  const score = Math.round(
    run.floor * 100
    + run.stats.combatsWon * 60
    + run.stats.elitesSlain * 150
    + run.stats.relicsFound * 80
    + run.deck.length * 5
    + run.gold
    + (victory ? 1000 + run.hp * 4 : 0),
  );
  return {
    victory,
    seedText: run.seedText,
    floor: run.floor,
    hp: run.hp,
    maxHp: run.maxHp,
    gold: run.gold,
    deckSize: run.deck.length,
    relicCount: run.relics.length,
    score,
    ...run.stats,
  };
}

/** Deck composition counts for the deck overlay header. */
export function deckComposition(run) {
  const counts = { attack: 0, skill: 0, power: 0, upgraded: 0 };
  for (const card of run.deck) {
    counts[cardDefinition(card.defId).type]++;
    if (card.upgraded) counts.upgraded++;
  }
  return counts;
}
