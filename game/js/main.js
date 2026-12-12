// Lanternfall entry point: screen flow, input, and fx playback.
//
// Rules live in state.js / combat.js; markup lives in render.js. This
// module owns the player's journey between screens and translates
// clicks and keys into rule calls. It also supports demo deep links
// (?scene=combat|map|reward|shop|event|title&seed=...) that open a
// rich, real game state — handy for screenshots and sharing.

import { dailySeedText, randomSeedText, streamFor } from './rng.js';
import { effectiveCard, makeCardInstance } from './cards.js';
import { makeEnemyInstance } from './enemies.js';
import { rollEvent } from './events.js';
import {
  applyEventChoice, buyShopCard, buyShopHeal, buyShopRelic, createRun,
  gainGold, gainRelic, generateCombatReward, generateShop, generateTreasure,
  healPlayer, moveToNode, removeCardFromDeck, restHealAmount, runSummary,
  upgradeCardInDeck,
} from './state.js';
import {
  createCombat, endPlayerTurn, livingEnemies, playCardFromHand,
  settleCombatVictory,
} from './combat.js';
import { appHtml } from './render.js';
import { isMuted, playSound, toggleMuted, unlockAudio } from './audio.js';

const stageElement = document.getElementById('stage');
const appElement = document.getElementById('app');

const state = {
  screen: 'title',
  seedInput: 'EMBER-KEEPER-417',
  run: null,
  combat: null,
  reward: null,
  shop: null,
  event: null,
  eventOutcomes: null,
  treasure: null,
  summary: null,
  overlay: null,
  selectedHandIndex: null,
  toast: null,
  muted: false,
  pendingFx: [],
};

let toastTimer = null;

function showToast(message) {
  state.toast = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    state.toast = null;
    render();
  }, 2600);
}

function render() {
  appElement.innerHTML = appHtml(state);
  playPendingFx();
}

/** Position floating combat text over the creatures it belongs to. */
function playPendingFx() {
  if (!state.pendingFx.length) return;
  const layer = document.getElementById('fx-layer');
  if (!layer) return;
  const stageRect = stageElement.getBoundingClientRect();
  const scale = stageRect.width / 1280;
  const events = state.pendingFx.splice(0);
  let shake = false;
  let hurt = false;

  events.forEach((event, index) => {
    if (event.kind === 'cardPlayed' || event.kind === 'turnEnd') return;
    const anchor = event.target === 'all'
      ? document.querySelector('.enemy-row')
      : document.querySelector(`[data-fx-anchor="${event.target}"]`);
    const x = anchor
      ? (anchor.getBoundingClientRect().left + anchor.getBoundingClientRect().width / 2 - stageRect.left) / scale
      : 640;
    const y = anchor
      ? (anchor.getBoundingClientRect().top - stageRect.top) / scale + 26
      : 180;
    const element = document.createElement('div');
    element.className = `fx-float fx-${event.kind}`;
    element.textContent = event.text;
    element.style.left = `${x + (index % 3 - 1) * 26}px`;
    element.style.top = `${y - Math.floor(index / 3) * 30}px`;
    element.style.animationDelay = `${index * 0.13}s`;
    element.style.opacity = '0';
    layer.appendChild(element);
    setTimeout(() => element.remove(), 1300 + index * 130);
    if (event.kind === 'playerHurt') {
      shake = true;
      hurt = true;
    }
    if (event.kind === 'hit' || event.kind === 'death') shake = true;
  });

  if (shake) {
    stageElement.classList.remove('shaking');
    void stageElement.offsetWidth;
    stageElement.classList.add('shaking');
  }
  if (hurt) {
    const flash = document.createElement('div');
    flash.className = 'flash-red';
    stageElement.appendChild(flash);
    setTimeout(() => flash.remove(), 500);
    const hero = document.querySelector('[data-hero-figure]');
    if (hero) hero.classList.add('hurt-flash');
  }
}

function collectCombatFx() {
  if (state.combat) state.pendingFx.push(...state.combat.fx.splice(0));
}

function soundForFx() {
  const kinds = new Set(state.pendingFx.map((event) => event.kind));
  if (kinds.has('death')) playSound('enemyDeath');
  else if (kinds.has('playerHurt')) playSound('playerHurt');
  else if (kinds.has('hit')) playSound('attackHit');
  else if (kinds.has('block')) playSound('blockGain');
  else if (kinds.has('heal')) playSound('healChime');
  else if (kinds.has('poison')) playSound('poisonTick');
  else if (kinds.has('gold')) playSound('goldClink');
}

/* ---------------- run flow ---------------- */

function startRun(seedText) {
  const seed = (seedText || '').trim().toUpperCase() || randomSeedText();
  state.run = createRun(seed);
  state.combat = null;
  state.reward = null;
  state.shop = null;
  state.event = null;
  state.treasure = null;
  state.summary = null;
  state.overlay = null;
  state.selectedHandIndex = null;
  state.screen = 'map';
  showToast(`The descent begins — seed ${seed}`);
  playSound('turnBell');
  render();
}

function enterRoom(node) {
  const { run } = state;
  state.selectedHandIndex = null;
  switch (node.type) {
    case 'combat':
    case 'elite':
    case 'boss':
      state.combat = createCombat(run, node.type);
      state.screen = 'combat';
      collectCombatFx();
      break;
    case 'shop':
      state.shop = generateShop(run);
      state.screen = 'shop';
      break;
    case 'rest':
      state.screen = 'rest';
      break;
    case 'event': {
      const random = streamFor(run.seedText, 'event-roll', run.floor);
      state.event = rollEvent(random, run.seenEventIds);
      run.seenEventIds.push(state.event.id);
      state.eventOutcomes = null;
      state.screen = 'event';
      break;
    }
    case 'treasure':
      state.treasure = generateTreasure(run);
      gainGold(run, state.treasure.gold);
      state.screen = 'treasure';
      playSound('goldClink');
      break;
    default:
      state.screen = 'map';
  }
  render();
}

function finishCombatIfOver() {
  const { run, combat } = state;
  if (!combat || !combat.over) return false;
  if (!combat.victory) {
    state.summary = runSummary(run, false);
    state.screen = 'ending';
    playSound('defeatDrone');
    return true;
  }
  settleCombatVictory(run, combat);
  if (combat.nodeType === 'boss') {
    gainGold(run, 100);
    state.summary = runSummary(run, true);
    state.screen = 'ending';
    playSound('victoryChord');
    return true;
  }
  state.reward = generateCombatReward(run, combat.nodeType);
  gainGold(run, state.reward.gold);
  state.screen = 'reward';
  playSound('relicFanfare');
  return true;
}

function playHandCard(handIndex, targetUid = null) {
  const { run, combat } = state;
  const instance = combat.hand[handIndex];
  if (!instance) return;
  const card = effectiveCard(instance);
  const result = playCardFromHand(run, combat, handIndex, targetUid);
  if (!result.ok) {
    if (result.reason === 'needs-target') {
      state.selectedHandIndex = handIndex;
      playSound('uiClick');
    } else if (result.reason === 'not-enough-energy') {
      showToast('Not enough Energy for that card.');
      playSound('blockedHit');
    }
    render();
    return;
  }
  state.selectedHandIndex = null;
  collectCombatFx();
  playSound(card.type === 'attack' ? 'cardPlay' : 'cardDraw');
  soundForFx();
  finishCombatIfOver();
  render();
}

function endTurn() {
  const { run, combat } = state;
  if (!combat || combat.over) return;
  state.selectedHandIndex = null;
  endPlayerTurn(run, combat);
  collectCombatFx();
  playSound('turnBell');
  soundForFx();
  finishCombatIfOver();
  render();
}

/* ---------------- actions ---------------- */

const actions = {
  'start-run': () => {
    const input = document.querySelector('[data-seed-input]');
    startRun(input ? input.value : state.seedInput);
  },
  'random-seed': () => {
    state.seedInput = randomSeedText();
    playSound('bubblePop');
    render();
  },
  'daily-seed': () => {
    state.seedInput = dailySeedText();
    playSound('bubblePop');
    render();
  },
  'back-to-title': () => {
    state.screen = 'title';
    state.run = null;
    render();
  },
  'restart-same-seed': () => startRun(state.summary?.seedText ?? state.seedInput),
  'toggle-mute': () => {
    state.muted = toggleMuted();
    showToast(state.muted ? 'Sound off' : 'Sound on');
    render();
  },
  'open-deck': () => {
    if (!state.run) return;
    state.overlay = { kind: 'deck' };
    playSound('cardDraw');
    render();
  },
  'open-help': () => {
    state.overlay = { kind: 'help' };
    render();
  },
  'close-overlay': () => {
    state.overlay = null;
    render();
  },
  'overlay-backdrop': (element, event) => {
    if (event.target === element) {
      state.overlay = null;
      render();
    }
  },
  'map-node': (element) => {
    const node = moveToNode(state.run, element.dataset.nodeId);
    if (node) {
      playSound('bubblePop');
      enterRoom(node);
    }
  },
  'hand-card': (element) => {
    playHandCard(Number(element.dataset.handIndex));
  },
  'target-enemy': (element) => {
    if (state.selectedHandIndex === null) return;
    playHandCard(state.selectedHandIndex, Number(element.dataset.enemyUid));
  },
  'end-turn': () => endTurn(),
  'reward-card': (element) => {
    const { reward } = state;
    if (reward.cardTaken) return;
    const cardId = reward.cardIds[Number(element.dataset.index)];
    state.run.deck.push(makeCardInstance(cardId));
    state.run.stats.cardsAdded++;
    reward.cardTaken = true;
    showToast('Card added to your deck.');
    playSound('cardPlay');
    render();
  },
  'reward-skip': () => {
    state.reward.cardTaken = true;
    showToast('You keep the deck lean.');
    render();
  },
  'reward-relic': (element) => {
    const relicId = state.reward.relicIds[Number(element.dataset.index)];
    gainRelic(state.run, relicId);
    state.reward.relicTaken = true;
    showToast('Relic claimed.');
    playSound('relicFanfare');
    render();
  },
  'reward-continue': () => {
    state.screen = 'map';
    state.combat = null;
    render();
  },
  'leave-room': () => {
    state.screen = 'map';
    state.event = null;
    state.eventOutcomes = null;
    render();
  },
  'shop-card': (element) => {
    if (buyShopCard(state.run, state.shop, Number(element.dataset.index))) {
      playSound('goldClink');
      showToast('Card added to your deck.');
    } else {
      showToast('Not enough Shells.');
      playSound('blockedHit');
    }
    render();
  },
  'shop-relic': (element) => {
    if (buyShopRelic(state.run, state.shop, Number(element.dataset.index))) {
      playSound('relicFanfare');
      showToast('Relic claimed.');
    } else {
      showToast('Not enough Shells.');
    }
    render();
  },
  'shop-heal': () => {
    if (buyShopHeal(state.run, state.shop)) playSound('healChime');
    render();
  },
  'shop-remove': () => {
    state.overlay = { kind: 'deck', pickMode: 'remove', pickContext: 'shop' };
    render();
  },
  'rest-heal': () => {
    const healed = healPlayer(state.run, restHealAmount(state.run));
    showToast(`You rest. Healed ${healed} HP.`);
    playSound('healChime');
    state.screen = 'map';
    render();
  },
  'rest-upgrade': () => {
    state.overlay = { kind: 'deck', pickMode: 'upgrade', pickContext: 'rest' };
    render();
  },
  'event-choice': (element) => {
    const result = applyEventChoice(
      state.run, state.event.id, Number(element.dataset.index),
    );
    state.eventOutcomes = result.outcomes;
    playSound('bubblePop');
    render();
    if (result.needsRemoveChoice) {
      state.overlay = { kind: 'deck', pickMode: 'remove', pickContext: 'event' };
      render();
    }
  },
  'treasure-relic': (element) => {
    const relicId = state.treasure.relicIds[Number(element.dataset.index)];
    gainRelic(state.run, relicId);
    state.treasure.relicTaken = true;
    playSound('relicFanfare');
    render();
  },
  'pick-card': (element) => {
    const uid = Number(element.dataset.cardUid);
    const { pickMode, pickContext } = state.overlay ?? {};
    if (pickMode === 'remove') {
      if (pickContext === 'shop') {
        if (state.run.gold < state.shop.removePrice) {
          showToast('Not enough Shells.');
          state.overlay = null;
          render();
          return;
        }
        gainGold(state.run, -state.shop.removePrice);
        state.shop.removeSold = true;
      }
      const removed = removeCardFromDeck(state.run, uid);
      if (removed) {
        state.run.removeCount++;
        showToast(`${effectiveCard(removed).displayName} drifts away.`);
      }
    } else if (pickMode === 'upgrade') {
      if (upgradeCardInDeck(state.run, uid)) {
        showToast('The flame takes hold — card upgraded.');
        playSound('relicFanfare');
        if (pickContext === 'rest') state.screen = 'map';
      }
    }
    state.overlay = null;
    render();
  },
};

document.addEventListener('click', (event) => {
  unlockAudio();
  const element = event.target.closest('[data-action]');
  if (!element || element.disabled) return;
  const action = actions[element.dataset.action];
  if (action) action(element, event);
});

document.addEventListener('keydown', (event) => {
  const tag = event.target?.tagName;
  if (tag === 'INPUT') {
    if (event.key === 'Enter') actions['start-run']();
    return;
  }
  unlockAudio();
  const key = event.key.toLowerCase();
  if (key === 'escape') {
    if (state.overlay) state.overlay = null;
    else state.selectedHandIndex = null;
    render();
    return;
  }
  if (key === 'm') {
    actions['toggle-mute']();
    return;
  }
  if (key === 'd' && state.run) {
    state.overlay = state.overlay?.kind === 'deck' ? null : { kind: 'deck' };
    render();
    return;
  }
  if (state.screen === 'title' && (key === 'enter' || key === ' ')) {
    event.preventDefault();
    actions['start-run']();
    return;
  }
  if (state.screen !== 'combat' || state.overlay) return;
  if (key === 'e' || key === ' ') {
    event.preventDefault();
    endTurn();
    return;
  }
  const handIndex = Number(key) - 1;
  if (handIndex >= 0 && handIndex < 9 && state.combat?.hand[handIndex]) {
    playHandCard(handIndex);
  }
});

/* ---------------- stage scaling ---------------- */

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 480);
  stageElement.style.transform = `scale(${scale})`;
}

window.addEventListener('resize', fitStage);
fitStage();

/* ---------------- demo deep links ---------------- */

function enrichDemoRun(run) {
  run.hp = 54;
  run.gold = 187;
  run.floor = 7;
  for (const relicId of ['brass_compass', 'ember_wick', 'tide_charm', 'mirror_shard']) {
    gainRelic(run, relicId);
  }
  for (const cardId of ['storm_lantern', 'salt_bite', 'brine_blood', 'riptide_blade', 'pressure_wave']) {
    run.deck.push(makeCardInstance(cardId));
  }
  return run;
}

function setupDemoCombat(seed) {
  const run = enrichDemoRun(createRun(seed));
  state.run = run;
  const combat = createCombat(run, 'combat');
  const random = streamFor(seed, 'demo-combat');
  combat.enemies = [
    makeEnemyInstance('angler_mimic', random, 7),
    makeEnemyInstance('gloom_jelly', random, 7),
    makeEnemyInstance('brine_crab', random, 7),
  ];
  combat.enemies[0].hp = 31;
  combat.enemies[0].intent = { kind: 'attack', n: 12, label: 'Jaw Snap' };
  combat.enemies[0].statuses.vulnerable = 2;
  combat.enemies[1].hp = 18;
  combat.enemies[1].intent = { kind: 'debuff', status: 'weak', n: 2, label: 'Dimming Pulse' };
  combat.enemies[1].statuses.poison = 3;
  combat.enemies[2].hp = 24;
  combat.enemies[2].block = 8;
  combat.enemies[2].intent = { kind: 'attack', n: 4, times: 2, label: 'Double Click' };
  combat.hand = [
    makeCardInstance('storm_lantern'),
    makeCardInstance('lantern_strike', true),
    makeCardInstance('tide_guard'),
    makeCardInstance('salt_bite'),
    makeCardInstance('brine_blood'),
  ];
  combat.drawPile = run.deck.slice(0, 7);
  combat.discardPile = run.deck.slice(7, 10);
  combat.exhaustPile = [makeCardInstance('second_wind')];
  combat.energy = 3;
  combat.maxEnergy = 3;
  combat.playerBlock = 9;
  combat.statuses.strength = 2;
  combat.statuses.dexterity = 1;
  combat.turn = 3;
  combat.log = ['The Angler Mimic bares teeth like a closing gate.'];
  combat.fx = [];
  state.combat = combat;
  state.screen = 'combat';
}

function setupDemoMap(seed) {
  const run = enrichDemoRun(createRun(seed));
  state.run = run;
  // Walk six rooms so the travelled path glows on the chart.
  for (let step = 0; step < 6; step++) {
    const here = run.map.nodes.find((node) => node.id === run.currentNodeId);
    const options = here.next
      .map((id) => run.map.nodes.find((node) => node.id === id))
      .sort((a, b) => Math.abs(a.lane - 1.5) - Math.abs(b.lane - 1.5));
    if (!options.length) break;
    moveToNode(run, options[step % options.length].id);
  }
  run.floor = 6;
  state.screen = 'map';
}

function setupDemoReward(seed) {
  const run = enrichDemoRun(createRun(seed));
  run.floor = 5;
  state.run = run;
  state.combat = { nodeType: 'elite' };
  state.reward = {
    gold: 52,
    cardIds: ['sunken_sun', 'tempest_crown', 'riptide_blade'],
    relicIds: ['second_lantern', 'abyssal_pearl'],
    cardTaken: false,
    relicTaken: false,
  };
  state.screen = 'reward';
}

function setupDemoShop(seed) {
  const run = enrichDemoRun(createRun(seed));
  state.run = run;
  state.shop = generateShop(run);
  state.screen = 'shop';
}

function setupDemoEvent(seed) {
  const run = enrichDemoRun(createRun(seed));
  state.run = run;
  state.event = rollEvent(streamFor(seed, 'demo-event'), []);
  state.eventOutcomes = null;
  state.screen = 'event';
}

function bootFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const seed = (params.get('seed') || state.seedInput).toUpperCase();
  state.seedInput = seed;
  state.muted = isMuted();
  switch (params.get('scene')) {
    case 'combat': setupDemoCombat(seed); break;
    case 'map': setupDemoMap(seed); break;
    case 'reward': setupDemoReward(seed); break;
    case 'shop': setupDemoShop(seed); break;
    case 'event': setupDemoEvent(seed); break;
    default: state.screen = 'title';
  }
  render();
}

bootFromQuery();
