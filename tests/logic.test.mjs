// Headless checks for Lanternfall's rules. Run: node --test tests/
//
// These cover the invariants the design depends on: same seed, same sea;
// a card instance in exactly one zone; intents always telegraphed; the
// map always reaching the boss; a greedy bot surviving early fights.

import { test } from 'node:test';
import assert from 'node:assert/strict';

import { SeededRandom, streamFor } from '../game/js/rng.js';
import { CARDS, effectiveCard, rewardPoolCards } from '../game/js/cards.js';
import { ENEMIES, describeIntent, rollEncounter } from '../game/js/enemies.js';
import { RELICS } from '../game/js/relics.js';
import { EVENTS } from '../game/js/events.js';
import { countNodeTypes, generateMap } from '../game/js/mapgen.js';
import {
  applyEventChoice, createRun, generateCombatReward, generateShop,
  moveToNode,
} from '../game/js/state.js';
import {
  canPlayCard, countCardsInZones, createCombat, endPlayerTurn,
  livingEnemies, playCardFromHand,
} from '../game/js/combat.js';

test('content pools are as large as the game promises', () => {
  assert.ok(CARDS.length >= 36, `cards: ${CARDS.length}`);
  assert.ok(rewardPoolCards().length >= 33);
  assert.ok(ENEMIES.filter((e) => e.tier === 'normal').length >= 12);
  assert.ok(ENEMIES.filter((e) => e.tier === 'elite').length >= 3);
  assert.equal(ENEMIES.filter((e) => e.tier === 'boss').length, 1);
  assert.ok(RELICS.length >= 14);
  assert.ok(EVENTS.length >= 8);
  for (const card of CARDS) {
    assert.ok(card.plus, `${card.id} needs an upgrade`);
    assert.ok(card.text.length > 3, `${card.id} needs text`);
  }
});

test('same seed builds the same map, rewards and shop', () => {
  const a = createRun('EMBER-KEEPER-417');
  const b = createRun('EMBER-KEEPER-417');
  assert.deepEqual(
    a.map.nodes.map((n) => [n.id, n.type, n.next]),
    b.map.nodes.map((n) => [n.id, n.type, n.next]),
  );
  a.floor = 5;
  b.floor = 5;
  assert.deepEqual(generateCombatReward(a, 'combat'), generateCombatReward(b, 'combat'));
  assert.deepEqual(generateShop(a), generateShop(b));
});

test('every map reaches the boss and offers real choices', () => {
  for (let seed = 0; seed < 300; seed++) {
    const map = generateMap(streamFor(`SEED-${seed}`, 'map'));
    const counts = countNodeTypes(map);
    assert.equal(counts.boss, 1);
    assert.ok(counts.combat >= 8, `combats: ${counts.combat}`);
    assert.ok(counts.shop >= 1, 'a shop exists');
    assert.ok(counts.elite >= 1, 'an elite exists');
    // Walk every reachable node; the boss must be among them.
    const seen = new Set([map.startId]);
    const queue = [map.startId];
    while (queue.length) {
      const currentId = queue.pop();
      const node = map.nodes.find((n) => n.id === currentId);
      for (const next of node.next) {
        if (!seen.has(next)) {
          seen.add(next);
          queue.push(next);
        }
      }
    }
    assert.ok(seen.has(map.bossId), `seed ${seed} cannot reach the boss`);
    assert.equal(seen.size, map.nodes.length, `seed ${seed} has orphan rooms`);
  }
});

test('shuffle is unbiased enough (chi-square over 4-card orders)', () => {
  const random = new SeededRandom('shuffle-check');
  const counts = new Map();
  const trials = 24000;
  for (let i = 0; i < trials; i++) {
    const order = random.shuffledCopy([0, 1, 2, 3]).join('');
    counts.set(order, (counts.get(order) ?? 0) + 1);
  }
  assert.equal(counts.size, 24);
  const expected = trials / 24;
  let chiSquare = 0;
  for (const count of counts.values()) {
    chiSquare += (count - expected) ** 2 / expected;
  }
  assert.ok(chiSquare < 60, `chi-square ${chiSquare.toFixed(1)} suggests bias`);
});

test('combat keeps every card in exactly one zone', () => {
  const run = createRun('ZONE-CHECK-1');
  run.floor = 3;
  const combat = createCombat(run, 'combat');
  const deckSize = run.deck.length;
  for (let turn = 0; turn < 12 && !combat.over; turn++) {
    let guard = 0;
    while (guard++ < 20) {
      const index = combat.hand.findIndex((_, i) => canPlayCard(run, combat, i));
      if (index === -1) break;
      const target = livingEnemies(combat)[0];
      const result = playCardFromHand(run, combat, index, target?.uid);
      assert.ok(result.ok, `play failed: ${result.reason}`);
      const zones = countCardsInZones(combat);
      assert.equal(zones.total, deckSize);
      assert.equal(zones.unique, deckSize, 'a card is in two zones');
    }
    if (!combat.over) endPlayerTurn(run, combat);
    const zones = countCardsInZones(combat);
    assert.equal(zones.total, deckSize);
    assert.equal(zones.unique, deckSize);
  }
});

test('enemies always telegraph a readable intent', () => {
  const random = streamFor('INTENT-CHECK', 'combat');
  for (let floor = 1; floor <= 13; floor++) {
    const ids = rollEncounter(random, floor, floor === 13 ? 'boss' : 'combat');
    assert.ok(ids.length >= 1 && ids.length <= 3);
  }
  const run = createRun('INTENT-CHECK');
  run.floor = 6;
  const combat = createCombat(run, 'elite');
  for (const enemy of combat.enemies) {
    const intent = describeIntent(enemy);
    assert.ok(intent.headline.length >= 1);
    assert.ok(intent.detail.includes(enemy.intent.label));
  }
});

test('a greedy bot wins the first fight on most seeds', () => {
  let wins = 0;
  const trials = 60;
  for (let i = 0; i < trials; i++) {
    const run = createRun(`BOT-${i}`);
    run.floor = 1;
    const combat = createCombat(run, 'combat');
    let turns = 0;
    while (!combat.over && turns++ < 30) {
      let guard = 0;
      while (guard++ < 20 && !combat.over) {
        // Play attacks first, then anything affordable.
        let index = combat.hand.findIndex(
          (card, i) => canPlayCard(run, combat, i)
            && effectiveCard(card).type === 'attack',
        );
        if (index === -1) {
          index = combat.hand.findIndex((_, i) => canPlayCard(run, combat, i));
        }
        if (index === -1) break;
        playCardFromHand(run, combat, index, livingEnemies(combat)[0]?.uid);
      }
      if (!combat.over) endPlayerTurn(run, combat);
    }
    if (combat.victory) wins++;
  }
  assert.ok(wins >= trials * 0.85, `bot won only ${wins}/${trials} first fights`);
});

test('events and room movement never corrupt the run', () => {
  const run = createRun('EVENT-CHECK');
  run.gold = 200;
  for (const event of EVENTS) {
    for (let choice = 0; choice < event.choices.length; choice++) {
      const fresh = createRun('EVENT-CHECK');
      fresh.gold = 200;
      fresh.floor = 4;
      const { outcomes } = applyEventChoice(fresh, event.id, choice);
      assert.ok(outcomes.length >= 1);
      assert.ok(fresh.hp >= 1 && fresh.hp <= fresh.maxHp);
      assert.ok(fresh.gold >= 0);
    }
  }
  const here = run.map.nodes.find((n) => n.id === run.currentNodeId);
  assert.equal(moveToNode(run, 'boss'), null, 'cannot teleport to the boss');
  const next = moveToNode(run, here.next[0]);
  assert.ok(next && next.floor === 1);
});
