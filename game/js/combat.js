// Combat: the turn-based heart of Lanternfall.
//
// Zones are explicit arrays (draw pile, hand, discard, exhaust) and a
// card instance lives in exactly one of them; while it resolves it sits
// in `limbo` so a draw effect can never reshuffle the card being played
// back into the deck. Enemy intents are rolled a turn ahead and shown
// to the player: every hit you take was announced first.
//
// Every visible consequence is appended to combat.fx as a small event
// ({ kind, target, text }) so render.js can animate damage numbers,
// flashes and shakes without the rules knowing about the DOM.

import { streamFor } from './rng.js';
import { effectiveCard } from './cards.js';
import { makeEnemyInstance, rollEncounter, rollEnemyIntent } from './enemies.js';
import { hasRelic } from './relics.js';
import { BASE_ENERGY, HAND_CAP, HAND_SIZE, healPlayer } from './state.js';

export const PLAYER_STATUSES = [
  'strength', 'dexterity', 'regen', 'thorns', 'weak', 'vulnerable', 'poison',
];

function emptyStatuses() {
  return {
    strength: 0, dexterity: 0, regen: 0, thorns: 0,
    weak: 0, vulnerable: 0, poison: 0, eternalFlame: 0,
  };
}

function pushFx(combat, kind, target, text, extra = {}) {
  combat.fx.push({ kind, target, text, ...extra });
}

/** Set up a fight: shuffle the deck, spawn enemies, apply relic openers. */
export function createCombat(run, nodeType) {
  const random = streamFor(run.seedText, 'combat', run.floor * 101 + run.stats.combatsWon);
  const enemyIds = rollEncounter(random, run.floor, nodeType);
  const combat = {
    nodeType,
    random,
    turn: 0,
    energy: 0,
    maxEnergy: BASE_ENERGY + (hasRelic(run, 'second_lantern') ? 1 : 0),
    drawPile: random.shuffledCopy(run.deck),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    limbo: null,
    enemies: enemyIds.map((id) => makeEnemyInstance(id, random, run.floor)),
    playerBlock: 0,
    statuses: emptyStatuses(),
    copyNextAttack: false,
    attacksThisTurn: 0,
    cardsPlayedThisCombat: 0,
    firstCardDiscountUsed: false,
    over: false,
    victory: false,
    fx: [],
    log: [],
  };
  if (hasRelic(run, 'ember_wick')) combat.statuses.strength += 2;
  if (hasRelic(run, 'tide_charm')) combat.playerBlock += 8;
  if (hasRelic(run, 'salt_crown')) {
    for (const enemy of combat.enemies) {
      if (enemy.tier !== 'normal') {
        enemy.statuses.weak += 2;
        enemy.statuses.vulnerable += 2;
      }
    }
  }
  combat.log.push(
    combat.enemies.length === 1
      ? `${combat.enemies[0].name} rises from the dark.`
      : `${combat.enemies.map((e) => e.name).join(' and ')} rise from the dark.`,
  );
  startPlayerTurn(run, combat, true);
  return combat;
}

export function livingEnemies(combat) {
  return combat.enemies.filter((enemy) => enemy.hp > 0);
}

export function enemyByUid(combat, uid) {
  return combat.enemies.find((enemy) => enemy.uid === uid) ?? null;
}

/** Draw n cards, reshuffling the discard when the draw pile runs dry. */
export function drawCards(run, combat, count) {
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) break;
      combat.drawPile = combat.random.shuffledCopy(combat.discardPile);
      combat.discardPile = [];
      combat.log.push('The discard pile is shuffled back in.');
    }
    const card = combat.drawPile.pop();
    if (combat.hand.length >= HAND_CAP) {
      combat.discardPile.push(card); // overdraw is discarded, and said so
      combat.log.push('Hand full — a card slips to the discard pile.');
    } else {
      combat.hand.push(card);
      drawn++;
    }
  }
  if (drawn) pushFx(combat, 'draw', 'player', `+${drawn}`);
  return drawn;
}

function applyPoisonToEnemy(run, combat, enemy) {
  if (enemy.hp <= 0 || enemy.statuses.poison <= 0) return;
  const amount = enemy.statuses.poison;
  enemy.hp -= amount;
  enemy.statuses.poison -= 1;
  pushFx(combat, 'poison', enemy.uid, `-${amount}`);
  combat.log.push(`Poison eats at ${enemy.name} for ${amount}.`);
  checkEnemyDeath(run, combat, enemy);
}

function checkEnemyDeath(run, combat, enemy) {
  if (enemy.hp > 0 || enemy.dead) return;
  enemy.hp = 0;
  enemy.dead = true;
  pushFx(combat, 'death', enemy.uid, 'SLAIN');
  combat.log.push(`${enemy.name} sinks, lightless.`);
  if (enemy.tier === 'elite') run.stats.elitesSlain++;
  if (!livingEnemies(combat).length && !combat.over) {
    combat.over = true;
    combat.victory = true;
  }
}

/** Damage the keeper, through block, vulnerable, thorns and Phoenix Oil. */
export function damagePlayer(run, combat, rawAmount, sourceEnemy = null) {
  let amount = rawAmount;
  if (combat.statuses.vulnerable > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(combat.playerBlock, amount);
  combat.playerBlock -= blocked;
  const through = amount - blocked;
  if (through > 0) {
    run.hp -= through;
    run.stats.damageTaken += through;
    pushFx(combat, 'playerHurt', 'player', `-${through}`);
    combat.log.push(`You take ${through} damage${blocked ? ` (${blocked} blocked)` : ''}.`);
  } else if (amount > 0) {
    pushFx(combat, 'blocked', 'player', 'BLOCKED');
    combat.log.push(`Your block absorbs all ${amount}.`);
  }
  if (sourceEnemy && combat.statuses.thorns > 0 && sourceEnemy.hp > 0) {
    damageEnemy(run, combat, sourceEnemy, combat.statuses.thorns, { thorns: true });
  }
  if (run.hp <= 0) {
    if (hasRelic(run, 'phoenix_oil') && !run.phoenixUsed) {
      run.phoenixUsed = true;
      run.hp = Math.max(1, Math.floor(run.maxHp * 0.3));
      pushFx(combat, 'revive', 'player', 'PHOENIX OIL!');
      combat.log.push('Phoenix Oil flares — you refuse to go dark.');
    } else {
      run.hp = 0;
      combat.over = true;
      combat.victory = false;
    }
  }
  return through;
}

/** Damage one enemy, through its block, vulnerable and thorns. */
export function damageEnemy(run, combat, enemy, rawAmount, options = {}) {
  if (enemy.hp <= 0) return 0;
  let amount = rawAmount;
  if (!options.thorns && enemy.statuses.vulnerable > 0) {
    amount = Math.floor(amount * 1.5);
  }
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const through = amount - blocked;
  enemy.hp -= through;
  if (through > 0) {
    run.stats.damageDealt += through;
    run.stats.biggestHit = Math.max(run.stats.biggestHit, through);
    pushFx(combat, options.poison ? 'poison' : 'hit', enemy.uid, `-${through}`);
  } else if (amount > 0) {
    pushFx(combat, 'blocked', enemy.uid, 'BLOCKED');
  }
  if (!options.thorns && enemy.statuses.thorns > 0 && through >= 0 && enemy.hp > 0) {
    combat.log.push(`${enemy.name}'s thorns bite back.`);
    damagePlayer(run, combat, enemy.statuses.thorns, null);
  }
  checkEnemyDeath(run, combat, enemy);
  return through;
}

export function gainPlayerBlock(run, combat, amount) {
  const total = amount + combat.statuses.dexterity
    + (hasRelic(run, 'keepers_oath') ? 1 : 0);
  combat.playerBlock += total;
  pushFx(combat, 'block', 'player', `+${total} BLOCK`);
  return total;
}

function applyStatusToEnemy(combat, enemy, status, amount) {
  enemy.statuses[status] += amount;
  pushFx(combat, 'debuff', enemy.uid, `${status.toUpperCase()} +${amount}`);
}

/** Resolve one card's effect ops in order. */
export function applyCardEffects(run, combat, card, targetEnemy) {
  let totalUnblocked = 0;
  for (const effect of card.effects) {
    if (combat.over && effect.op !== 'heal') break;
    switch (effect.op) {
      case 'damage': {
        if (!targetEnemy) break;
        const times = effect.times ?? 1;
        for (let hit = 0; hit < times; hit++) {
          if (targetEnemy.hp <= 0) break;
          let amount = effect.n + combat.statuses.strength;
          if (combat.statuses.weak > 0) amount = Math.floor(amount * 0.75);
          totalUnblocked += damageEnemy(run, combat, targetEnemy, Math.max(0, amount));
        }
        if (effect.lifesteal && totalUnblocked > 0) {
          const healed = healPlayer(run, totalUnblocked);
          if (healed) pushFx(combat, 'heal', 'player', `+${healed} HP`);
        }
        break;
      }
      case 'damageAll': {
        for (const enemy of livingEnemies(combat)) {
          let amount = effect.n + combat.statuses.strength;
          if (combat.statuses.weak > 0) amount = Math.floor(amount * 0.75);
          damageEnemy(run, combat, enemy, Math.max(0, amount));
        }
        break;
      }
      case 'block':
        gainPlayerBlock(run, combat, effect.n);
        break;
      case 'draw':
        drawCards(run, combat, effect.n);
        break;
      case 'energy':
        combat.energy += effect.n;
        pushFx(combat, 'energy', 'player', `+${effect.n} ENERGY`);
        break;
      case 'strength':
      case 'dexterity':
      case 'regen':
      case 'thorns':
      case 'eternalFlame':
        combat.statuses[effect.op] += effect.n;
        pushFx(combat, 'buff', 'player', `${effect.op.toUpperCase()} +${effect.n}`);
        break;
      case 'weak':
      case 'vulnerable':
      case 'poison':
        if (targetEnemy && targetEnemy.hp > 0) {
          applyStatusToEnemy(combat, targetEnemy, effect.op, effect.n);
        }
        break;
      case 'weakAll':
      case 'vulnerableAll':
      case 'poisonAll': {
        const status = effect.op.replace('All', '');
        for (const enemy of livingEnemies(combat)) {
          applyStatusToEnemy(combat, enemy, status, effect.n);
        }
        break;
      }
      case 'heal': {
        const healed = healPlayer(run, effect.n);
        if (healed) pushFx(combat, 'heal', 'player', `+${healed} HP`);
        break;
      }
      case 'loseHp':
        run.hp = Math.max(1, run.hp - effect.n);
        pushFx(combat, 'playerHurt', 'player', `-${effect.n}`);
        break;
      case 'gold':
        run.gold += effect.n;
        run.stats.goldEarned += effect.n;
        pushFx(combat, 'gold', 'player', `+${effect.n} SHELLS`);
        break;
      case 'discardRandom': {
        for (let i = 0; i < effect.n && combat.hand.length; i++) {
          const index = combat.random.nextInt(0, combat.hand.length - 1);
          const [discarded] = combat.hand.splice(index, 1);
          combat.discardPile.push(discarded);
          combat.log.push(`${effectiveCard(discarded).displayName} is discarded.`);
        }
        break;
      }
      case 'copyNext':
        combat.copyNextAttack = true;
        pushFx(combat, 'buff', 'player', 'NEXT ATTACK ×2');
        break;
      default:
        break;
    }
  }
  return totalUnblocked;
}

/** Effective energy cost of a hand card right now (relic discounts). */
export function currentCardCost(run, combat, instance) {
  let cost = effectiveCard(instance).cost;
  if (hasRelic(run, 'kelp_sandals') && combat.cardsPlayedThisCombat === 0) {
    cost = Math.max(0, cost - 1);
  }
  return cost;
}

export function canPlayCard(run, combat, handIndex) {
  const instance = combat.hand[handIndex];
  if (!instance || combat.over) return false;
  return combat.energy >= currentCardCost(run, combat, instance);
}

/**
 * Play a card from hand. Targeted cards need a living enemy uid.
 * Returns { ok, reason } — on failure nothing has changed.
 */
export function playCardFromHand(run, combat, handIndex, targetUid = null) {
  const instance = combat.hand[handIndex];
  if (!instance) return { ok: false, reason: 'no-card' };
  if (combat.over) return { ok: false, reason: 'combat-over' };
  const card = effectiveCard(instance);
  const cost = currentCardCost(run, combat, instance);
  if (combat.energy < cost) return { ok: false, reason: 'not-enough-energy' };

  let targetEnemy = null;
  if (card.target === 'enemy') {
    targetEnemy = enemyByUid(combat, targetUid);
    if (!targetEnemy || targetEnemy.hp <= 0) {
      const living = livingEnemies(combat);
      if (living.length === 1) targetEnemy = living[0];
      else return { ok: false, reason: 'needs-target' };
    }
  }

  // Commit: pay, move to limbo, resolve, then file the card away.
  combat.energy -= cost;
  combat.hand.splice(handIndex, 1);
  combat.limbo = instance;
  combat.cardsPlayedThisCombat++;
  run.stats.cardsPlayed++;
  pushFx(combat, 'cardPlayed', 'player', card.displayName, { cardType: card.type });
  combat.log.push(`You play ${card.displayName}.`);

  const repeat = card.type === 'attack' && combat.copyNextAttack ? 2 : 1;
  if (repeat === 2) combat.copyNextAttack = false;
  for (let i = 0; i < repeat; i++) {
    applyCardEffects(run, combat, card, targetEnemy);
    if (targetEnemy && targetEnemy.hp <= 0) {
      targetEnemy = livingEnemies(combat)[0] ?? null;
    }
  }

  if (card.type === 'attack') {
    combat.attacksThisTurn++;
    if (hasRelic(run, 'mirror_shard') && combat.attacksThisTurn % 3 === 0) {
      drawCards(run, combat, 1);
      combat.log.push('The Mirror Shard glints: draw 1.');
    }
  }

  combat.limbo = null;
  if (card.exhaust || card.type === 'power') combat.exhaustPile.push(instance);
  else combat.discardPile.push(instance);
  return { ok: true, card };
}

/** Begin the keeper's turn: block fades, poison ticks, draw a hand. */
export function startPlayerTurn(run, combat, firstTurn = false) {
  combat.turn++;
  run.stats.turnsTaken++;
  combat.attacksThisTurn = 0;
  if (!firstTurn) combat.playerBlock = 0;
  combat.energy = combat.maxEnergy + combat.statuses.eternalFlame;
  if (firstTurn && hasRelic(run, 'storm_battery')) combat.energy += 1;

  if (combat.statuses.poison > 0) {
    const amount = combat.statuses.poison;
    run.hp = Math.max(1, run.hp - amount);
    combat.statuses.poison -= 1;
    pushFx(combat, 'poison', 'player', `-${amount}`);
    combat.log.push(`Poison burns you for ${amount}.`);
  }
  if (combat.statuses.regen > 0 && run.hp < run.maxHp) {
    const healed = healPlayer(run, combat.statuses.regen);
    if (healed) pushFx(combat, 'heal', 'player', `+${healed} HP`);
  }
  if (hasRelic(run, 'abyssal_pearl')) {
    for (const enemy of livingEnemies(combat)) {
      enemy.statuses.poison += 2;
    }
    if (livingEnemies(combat).length) {
      pushFx(combat, 'debuff', 'all', 'PEARL POISON +2');
    }
  }
  const drawCount = HAND_SIZE + (firstTurn && hasRelic(run, 'brass_compass') ? 1 : 0);
  drawCards(run, combat, drawCount);
  pushFx(combat, 'turnStart', 'player', `TURN ${combat.turn}`);
}

/** One enemy acts on its telegraphed intent, then rolls the next. */
export function enemyTakeTurn(run, combat, enemy) {
  if (enemy.hp <= 0 || combat.over) return;
  applyPoisonToEnemy(run, combat, enemy);
  if (enemy.hp <= 0 || combat.over) return;
  enemy.block = 0;
  const move = enemy.intent;
  pushFx(combat, 'enemyAct', enemy.uid, move.label);
  combat.log.push(`${enemy.name}: ${move.label}.`);
  switch (move.kind) {
    case 'attack': {
      const times = move.times ?? 1;
      for (let hit = 0; hit < times; hit++) {
        if (combat.over) break;
        let amount = move.n + enemy.statuses.strength;
        if (enemy.statuses.weak > 0) amount = Math.floor(amount * 0.75);
        damagePlayer(run, combat, Math.max(0, amount), enemy);
      }
      break;
    }
    case 'drain': {
      let amount = move.n + enemy.statuses.strength;
      if (enemy.statuses.weak > 0) amount = Math.floor(amount * 0.75);
      const through = damagePlayer(run, combat, Math.max(0, amount), enemy);
      if (through > 0 && enemy.hp > 0) {
        enemy.hp = Math.min(enemy.maxHp, enemy.hp + through);
        pushFx(combat, 'heal', enemy.uid, `+${through} HP`);
      }
      break;
    }
    case 'block':
      enemy.block += move.n;
      pushFx(combat, 'block', enemy.uid, `+${move.n} BLOCK`);
      break;
    case 'buff':
      enemy.statuses[move.status] += move.n;
      pushFx(combat, 'buff', enemy.uid, `${move.status.toUpperCase()} +${move.n}`);
      break;
    case 'debuff':
      combat.statuses[move.status] += move.n;
      pushFx(combat, 'debuff', 'player', `${move.status.toUpperCase()} +${move.n}`);
      break;
    default:
      break;
  }
  if (enemy.statuses.regen > 0 && enemy.hp > 0) {
    enemy.hp = Math.min(enemy.maxHp, enemy.hp + enemy.statuses.regen);
  }
  if (enemy.statuses.weak > 0) enemy.statuses.weak -= 1;
  if (enemy.statuses.vulnerable > 0) enemy.statuses.vulnerable -= 1;
  if (enemy.hp > 0) enemy.intent = rollEnemyIntent(enemy, combat.random);
}

/**
 * End the keeper's turn: hand is discarded (retain stays, ethereal
 * exhausts), statuses tick down, then every enemy acts in order.
 */
export function endPlayerTurn(run, combat) {
  if (combat.over) return;
  const kept = [];
  for (const instance of combat.hand) {
    const card = effectiveCard(instance);
    if (card.retain) kept.push(instance);
    else if (card.ethereal && !instance.upgraded) combat.exhaustPile.push(instance);
    else combat.discardPile.push(instance);
  }
  combat.hand = kept;
  if (combat.statuses.weak > 0) combat.statuses.weak -= 1;
  if (combat.statuses.vulnerable > 0) combat.statuses.vulnerable -= 1;
  combat.copyNextAttack = false;
  pushFx(combat, 'turnEnd', 'player', 'ENEMY TURN');

  for (const enemy of combat.enemies) {
    if (combat.over) break;
    enemyTakeTurn(run, combat, enemy);
  }
  if (!combat.over) startPlayerTurn(run, combat);
}

/** After victory: relic aftercare, counted once by the caller. */
export function settleCombatVictory(run, combat) {
  run.stats.combatsWon++;
  if (hasRelic(run, 'keepers_oath')) healPlayer(run, 4);
  combat.log.push('The water stills. You are still lit.');
}

/** Zone invariant check used by tests: every deck card exactly once. */
export function countCardsInZones(combat) {
  const uids = [
    ...combat.drawPile, ...combat.hand, ...combat.discardPile,
    ...combat.exhaustPile, ...(combat.limbo ? [combat.limbo] : []),
  ].map((card) => card.uid);
  return { total: uids.length, unique: new Set(uids).size };
}
