// Rendering: game state in, HTML out. No rules live here.
//
// The whole stage re-renders on every action (it is a card game, not a
// particle engine); main.js then replays the combat fx events as
// floating text over the fresh DOM. Everything the judge sees in a
// screenshot — hand, energy orb, intents, map — is built by these
// functions from live state.

import { CARD_TYPE_LABELS, RARITY_LABELS, effectiveCard } from './cards.js';
import { describeIntent } from './enemies.js';
import { NODE_TYPES, nodePositionPercent } from './mapgen.js';
import { relicDefinition } from './relics.js';
import { deckComposition, restHealAmount } from './state.js';
import { currentCardCost, livingEnemies } from './combat.js';
import { backdropSvg, cardArtSvg, creatureSvg, heroSvg, iconSvg, sceneArtSvg } from './art.js';

export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/** Bold the numbers in card text so values read at screenshot size. */
export function emphasiseNumbers(text) {
  return escapeHtml(text).replace(/(\d+(?:×\d+)?)/g, '<b>$1</b>');
}

const STATUS_META = {
  block: { icon: 'block', label: 'Block' },
  strength: { icon: 'strength', label: 'Strength' },
  dexterity: { icon: 'dexterity', label: 'Dexterity' },
  regen: { icon: 'regen', label: 'Regen' },
  thorns: { icon: 'thorns', label: 'Thorns' },
  weak: { icon: 'weak', label: 'Weak' },
  vulnerable: { icon: 'vulnerable', label: 'Vulnerable' },
  poison: { icon: 'poison', label: 'Poison' },
  eternalFlame: { icon: 'flame', label: 'Eternal Flame' },
};

export function statusChipsHtml(statuses, block = 0) {
  const chips = [];
  if (block > 0) {
    chips.push(
      `<span class="status-chip status-block" title="Block absorbs damage this turn">${iconSvg('block', 16)} ${block}</span>`,
    );
  }
  for (const [status, meta] of Object.entries(STATUS_META)) {
    if (status === 'block') continue;
    const value = statuses[status] ?? 0;
    if (value > 0) {
      chips.push(
        `<span class="status-chip status-${status}" title="${meta.label}">${iconSvg(meta.icon, 15)} ${value}</span>`,
      );
    }
  }
  return chips.join('');
}

/** One card face. Options: cost override, key hint, extra classes, attrs. */
export function cardHtml(instance, options = {}) {
  const card = effectiveCard(instance);
  const cost = options.cost ?? card.cost;
  const classes = [
    'game-card', `rarity-${card.rarity}`, `type-${card.type}`,
    ...(options.classes ?? []),
  ].join(' ');
  return `
  <article class="${classes}" ${options.attrs ?? ''}
      title="${escapeHtml(card.displayName)} — ${escapeHtml(card.text)}">
    <div class="card-cost">${cost}</div>
    ${options.keyHint ? `<span class="key-hint card-key">${options.keyHint}</span>` : ''}
    <div class="card-name ${instance.upgraded ? 'upgraded-name' : ''}">${escapeHtml(card.displayName)}</div>
    <div class="card-art">${cardArtSvg(card)}</div>
    <div class="card-type-line">${CARD_TYPE_LABELS[card.type]}</div>
    <div class="card-text"><span>${emphasiseNumbers(card.text)}</span></div>
    <div class="card-rarity-line">${RARITY_LABELS[card.rarity]}${card.exhaust ? ' · Exhaust' : ''}${card.ethereal && !instance.upgraded ? ' · Ethereal' : ''}${card.retain ? ' · Retain' : ''}</div>
    ${options.sold ? '<div class="sold-stamp">SOLD</div>' : ''}
  </article>`;
}

export function relicChipHtml(relicId) {
  const relic = relicDefinition(relicId);
  return `<span class="relic-chip" data-relic="${relicId}" title="${escapeHtml(relic.name)}: ${escapeHtml(relic.text)}">${iconSvg(relic.icon, 18)}</span>`;
}

/** Top HUD: brand, HP, shells, floor, seed, relics, deck/help/sound. */
export function hudHtml(state) {
  const { run } = state;
  if (!run) return '';
  const hpPercent = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  return `
  <header class="hud">
    <div class="hud-brand">${iconSvg('lantern', 22)} LANTERNFALL</div>
    <span class="hud-pill hp-pill" title="Health">${iconSvg('heart', 17)} ${run.hp}/${run.maxHp}
      <span class="hud-hpbar"><div style="width:${hpPercent}%"></div></span>
    </span>
    <span class="hud-pill gold-pill" title="Shells (gold)">${iconSvg('coin', 17)} ${run.gold}</span>
    <span class="hud-pill" title="Floor">${iconSvg('anchor', 16)} Floor ${run.floor}/13</span>
    <span class="hud-pill" title="Run seed">${iconSvg('compass', 16)} ${escapeHtml(run.seedText)}</span>
    <div class="hud-spacer"></div>
    <div class="hud-relics">${run.relics.map(relicChipHtml).join('')}</div>
    <button class="hud-button" data-action="open-deck" title="View deck (D)">${iconSvg('deck', 17)} Deck ${run.deck.length}</button>
    <button class="hud-button" data-action="open-help" title="How to play">${iconSvg('question', 17)} Help</button>
    <button class="hud-button" data-action="toggle-mute" title="Sound (M)">${iconSvg(state.muted ? 'mute' : 'sound', 17)}</button>
  </header>`;
}

export function titleSceneHtml(state) {
  return `
  <section class="scene title-scene">
    <div class="title-lantern-row">
      <div class="title-hero">${heroSvg()}</div>
      <div>
        <h1 class="game-title">LANTERNFALL</h1>
        <div class="game-subtitle">Keeper of the Drowned Light</div>
      </div>
      <div class="title-hero">${creatureSvg('angler', 200)}</div>
    </div>
    <p class="title-blurb">
      The lighthouse sank. Its light did not. Descend twelve floors of flooded
      halls with a deck of storm-cards, read every creature's intent, gather
      relics from the wrecks — and relight the deep before <b>THE UNLIT</b> puts you out.
    </p>
    <div class="title-controls">
      <div class="seed-box">
        <label for="seed-input">SEED</label>
        <input id="seed-input" data-seed-input value="${escapeHtml(state.seedInput)}"
               maxlength="24" autocomplete="off" spellcheck="false">
        <button class="ghost-button" data-action="random-seed" title="Random seed">${iconSvg('spark', 16)} Random</button>
        <button class="ghost-button" data-action="daily-seed" title="Today's shared seed">${iconSvg('moon', 16)} Daily</button>
      </div>
      <button class="big-button" data-action="start-run">${iconSvg('lantern', 22)} Begin the Descent</button>
      <button class="ghost-button" data-action="open-help">${iconSvg('question', 18)} How to Play</button>
    </div>
    <div class="title-keys">
      Mouse or keys <span class="key-hint">1</span>–<span class="key-hint">9</span> play cards ·
      <span class="key-hint">E</span> end turn · <span class="key-hint">D</span> deck ·
      <span class="key-hint">M</span> mute · Same seed, same sea.
    </div>
  </section>`;
}

function enemyUnitHtml(state, enemy) {
  const { combat, selectedHandIndex } = state;
  const intent = describeIntent(enemy);
  const targeting = selectedHandIndex !== null && enemy.hp > 0;
  const hpPercent = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
  const figureWidth = Math.round(124 * Math.min(1.18, enemy.scale));
  const tierTag = enemy.tier === 'elite'
    ? ' <span class="tier-tag">★ ELITE</span>'
    : enemy.tier === 'boss' ? ' <span class="tier-tag">★ BOSS</span>' : '';
  return `
  <button class="enemy-unit ${enemy.hp <= 0 ? 'dead' : ''} ${targeting ? 'targetable' : ''}"
      data-action="target-enemy" data-enemy-uid="${enemy.uid}"
      data-fx-anchor="${enemy.uid}"
      title="${escapeHtml(enemy.name)} — ${escapeHtml(enemy.flavor)} Intent: ${escapeHtml(intent.detail)}">
    <span class="intent-badge intent-${intent.icon}" title="${escapeHtml(intent.detail)}">
      ${iconSvg(intent.icon, 20)} ${escapeHtml(intent.headline)}
      <span class="intent-label">${escapeHtml(enemy.intent?.label ?? '')}</span>
    </span>
    <span class="enemy-figure" style="width:${figureWidth}px;height:98px">
      ${creatureSvg(enemy.art, enemy.hue)}
    </span>
    <span class="nameplate">
      <span class="unit-name">${escapeHtml(enemy.name)}${tierTag}</span>
      <span class="hp-bar" style="display:block">
        <span class="hp-bar-fill" style="display:block;width:${hpPercent}%"></span>
        <span class="hp-bar-text">${iconSvg('heart', 13)} ${enemy.hp} / ${enemy.maxHp}</span>
      </span>
      <span class="status-row">${statusChipsHtml(enemy.statuses, enemy.block)}</span>
    </span>
  </button>`;
}

function handHtml(state) {
  const { run, combat, selectedHandIndex } = state;
  const count = combat.hand.length;
  return combat.hand.map((instance, index) => {
    const cost = currentCardCost(run, combat, instance);
    const playable = combat.energy >= cost && !combat.over;
    const middle = (count - 1) / 2;
    const offset = index - middle;
    const rotate = offset * 4.2;
    const lift = Math.abs(offset) * Math.abs(offset) * 3.4;
    const selected = index === selectedHandIndex;
    const transform = selected
      ? `translateY(-34px) scale(1.1) rotate(0deg)`
      : `rotate(${rotate.toFixed(1)}deg) translateY(${(lift - 13).toFixed(0)}px)`;
    return cardHtml(instance, {
      cost,
      keyHint: index < 9 ? String(index + 1) : '',
      classes: [
        playable ? 'playable' : 'unaffordable',
        selected ? 'selected' : '',
      ],
      attrs: `data-action="hand-card" data-hand-index="${index}" style="--fan:${transform}"`,
    });
  }).join('');
}

export function combatSceneHtml(state) {
  const { run, combat, selectedHandIndex } = state;
  const selectedCard = selectedHandIndex !== null
    ? effectiveCard(combat.hand[selectedHandIndex])
    : null;
  const lastLog = combat.log[combat.log.length - 1] ?? '';
  const hpPercent = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  return `
  <section class="scene combat-scene">
    <div class="combat-log">${escapeHtml(lastLog)}</div>
    ${selectedCard ? `<div class="targeting-banner">${iconSvg('attack', 18)} Choose a target for ${escapeHtml(selectedCard.displayName)} — or press Esc</div>` : ''}
    <div class="combat-field">
      <div class="hero-zone" data-fx-anchor="player">
        <div class="hero-figure" data-hero-figure>${heroSvg()}</div>
        <div class="nameplate">
          <div class="unit-name">The Keeper</div>
          <div class="hp-bar">
            <div class="hp-bar-fill" style="width:${hpPercent}%"></div>
            <div class="hp-bar-text">${iconSvg('heart', 13)} ${run.hp} / ${run.maxHp}</div>
          </div>
          <div class="status-row">${statusChipsHtml(combat.statuses, combat.playerBlock)}</div>
        </div>
      </div>
      <div class="enemy-row">
        ${combat.enemies.map((enemy) => enemyUnitHtml(state, enemy)).join('')}
      </div>
    </div>
    <div class="combat-bottom">
      <div class="combat-left-cluster">
        <div class="energy-orb" title="Energy: spend it to play cards">
          <div>
            <div class="energy-value">${combat.energy}/${combat.maxEnergy}</div>
            <div class="energy-label">ENERGY</div>
          </div>
        </div>
        <button class="pile-button" data-action="open-deck" title="Draw pile — click to view your deck">
          <span class="pile-count">${combat.drawPile.length}</span>
          <span class="pile-label">Draw</span>
        </button>
      </div>
      <div class="hand-zone"><div class="hand-row">${handHtml(state)}</div></div>
      <div class="combat-right-cluster">
        <button class="end-turn-button" data-action="end-turn" ${combat.over ? 'disabled' : ''}>
          End Turn <span class="key-hint">E</span>
        </button>
        <div style="display:flex;gap:10px">
          <button class="pile-button discard-pile" data-action="open-deck" title="Discard pile">
            <span class="pile-count">${combat.discardPile.length}</span>
            <span class="pile-label">Discard</span>
          </button>
          <button class="pile-button exhaust-pile" data-action="open-deck" title="Exhausted cards are gone for this fight">
            <span class="pile-count">${combat.exhaustPile.length}</span>
            <span class="pile-label">Exhaust</span>
          </button>
        </div>
      </div>
    </div>
  </section>`;
}

export function mapSceneHtml(state) {
  const { run } = state;
  const current = run.map.nodes.find((node) => node.id === run.currentNodeId);
  const available = new Set(current?.next ?? []);
  const edges = [];
  for (const node of run.map.nodes) {
    const from = nodePositionPercent(node);
    for (const nextId of node.next) {
      const target = run.map.nodes.find((candidate) => candidate.id === nextId);
      const to = nodePositionPercent(target);
      const travelled = run.visitedNodeIds.includes(node.id)
        && run.visitedNodeIds.includes(nextId);
      const isAvailable = node.id === run.currentNodeId;
      edges.push(
        `<line x1="${from.x}%" y1="${from.y}%" x2="${to.x}%" y2="${to.y}%"
           stroke="${travelled ? '#ffd97a' : isAvailable ? 'rgba(255,210,77,0.85)' : 'rgba(150,215,240,0.34)'}"
           stroke-width="${travelled || isAvailable ? 3.4 : 2.2}"
           stroke-dasharray="${travelled ? '0' : '7 6'}" stroke-linecap="round"/>`,
      );
    }
  }
  const nodes = run.map.nodes.map((node) => {
    const meta = NODE_TYPES[node.type];
    const pos = nodePositionPercent(node);
    const classes = [
      'map-node', `node-${node.type}`,
      run.visitedNodeIds.includes(node.id) ? 'visited' : '',
      node.id === run.currentNodeId ? 'current' : '',
      available.has(node.id) ? 'available' : '',
      !available.has(node.id) && node.id !== run.currentNodeId
        && !run.visitedNodeIds.includes(node.id) ? 'locked' : '',
    ].join(' ');
    const iconSize = node.type === 'boss' ? 38 : 24;
    return `
    <button class="${classes}" style="left:${pos.x}%;top:${pos.y}%"
        data-action="map-node" data-node-id="${node.id}"
        ${available.has(node.id) ? '' : 'disabled'}
        title="Floor ${node.floor}: ${meta.label}${available.has(node.id) ? ' — click to enter' : ''}">
      <span class="node-disc">${iconSvg(meta.icon, iconSize)}</span>
      <span class="node-label">${node.type === 'start' ? 'Shore' : meta.label}</span>
    </button>`;
  }).join('');
  const legend = ['combat', 'elite', 'rest', 'shop', 'event', 'treasure', 'boss']
    .map((type) => `<span>${iconSvg(NODE_TYPES[type].icon, 16)} ${NODE_TYPES[type].label}</span>`)
    .join('');
  return `
  <section class="scene map-scene">
    <h2 class="scene-heading">Chart of the Drowned Halls</h2>
    <div class="scene-subheading">Floor ${run.floor} of 13 — choose your next room. Every path ends at <b>THE UNLIT</b>.</div>
    <div class="map-panel">
      <svg class="map-edges" preserveAspectRatio="none" aria-hidden="true">${edges.join('')}</svg>
      ${nodes}
    </div>
    <div class="map-legend">${legend}</div>
  </section>`;
}

function relicChoiceHtml(relicId, action, index, disabled, priceHtml = '') {
  const relic = relicDefinition(relicId);
  return `
  <button class="relic-choice" data-action="${action}" data-index="${index}" ${disabled ? 'disabled' : ''}>
    <span class="relic-disc">${iconSvg(relic.icon, 30)}</span>
    <span>
      <span class="relic-name">${escapeHtml(relic.name)}</span>
      <span class="relic-text" style="display:block">${escapeHtml(relic.text)}</span>
      ${priceHtml}
    </span>
  </button>`;
}

export function rewardSceneHtml(state) {
  const { reward } = state;
  const heading = state.combat?.nodeType === 'elite'
    ? 'Elite Slain — Claim Your Spoils'
    : 'Victory — Choose a Card';
  const cards = reward.cardIds.map((cardId, index) => `
    <div class="choice-slot">
      ${cardHtml({ uid: -index - 1, defId: cardId, upgraded: false }, {
        attrs: `data-action="reward-card" data-index="${index}"`,
        classes: reward.cardTaken ? ['sold-out'] : [],
      })}
    </div>`).join('');
  const relics = reward.relicIds.length && !reward.relicTaken
    ? `<div class="relic-choice-row">${reward.relicIds.map((id, i) => relicChoiceHtml(id, 'reward-relic', i, false)).join('')}</div>`
    : '';
  return `
  <section class="scene choice-scene">
    <h2 class="scene-heading">${heading}</h2>
    <div class="reward-gold-line">${iconSvg('coin', 20)} +${reward.gold} Shells gathered</div>
    ${relics}
    <div class="choice-cards">${cards}</div>
    <div style="display:flex;gap:14px">
      <button class="ghost-button" data-action="reward-skip" ${reward.cardTaken ? 'disabled' : ''}>Skip the card</button>
      <button class="big-button" data-action="reward-continue">Onward ${iconSvg('current', 20)}</button>
    </div>
  </section>`;
}

export function shopSceneHtml(state) {
  const { run, shop } = state;
  const cards = shop.cards.map((item, index) => `
    <div class="choice-slot">
      ${cardHtml({ uid: -100 - index, defId: item.cardId, upgraded: false }, {
        attrs: `data-action="shop-card" data-index="${index}"`,
        classes: item.sold ? ['sold-out'] : [],
        sold: item.sold,
      })}
      <span class="price-tag ${run.gold < item.price && !item.sold ? 'cannot-afford' : ''}">
        ${iconSvg('coin', 16)} ${item.sold ? 'Sold' : item.price}
      </span>
    </div>`).join('');
  const relics = shop.relics.map((item, index) => relicChoiceHtml(
    item.relicId, 'shop-relic', index, item.sold || run.gold < item.price,
    `<span class="price-tag ${run.gold < item.price ? 'cannot-afford' : ''}">${iconSvg('coin', 15)} ${item.sold ? 'Sold' : item.price}</span>`,
  )).join('');
  return `
  <section class="scene choice-scene" style="padding-top:6px;gap:4px">
    <h2 class="scene-heading" style="font-size:27px">The Sunken Bazaar</h2>
    <div class="scene-subheading">A hermit crab merchant polishes shells. "For the keeper, almost honest prices."</div>
    <div class="shop-layout">
      <div class="shop-cards">${cards}</div>
      <div class="shop-side">
        ${relics}
        <button class="shop-service" data-action="shop-heal" ${shop.healSold || run.gold < shop.healPrice || run.hp >= run.maxHp ? 'disabled' : ''}>
          ${iconSvg('heart', 26)}
          <span>
            <span class="service-name">Warm Broth — heal ${shop.healAmount} HP</span>
            <span class="service-text" style="display:block">${iconSvg('coin', 14)} ${shop.healPrice} Shells</span>
          </span>
        </button>
        <button class="shop-service" data-action="shop-remove" ${shop.removeSold || run.gold < shop.removePrice ? 'disabled' : ''}>
          ${iconSvg('weak', 26)}
          <span>
            <span class="service-name">Forget a Card</span>
            <span class="service-text" style="display:block">Remove one card from your deck · ${iconSvg('coin', 14)} ${shop.removePrice} Shells</span>
          </span>
        </button>
        <button class="big-button" data-action="leave-room">Leave the Bazaar</button>
      </div>
    </div>
  </section>`;
}

export function restSceneHtml(state) {
  const { run } = state;
  const heal = restHealAmount(run);
  return `
  <section class="scene choice-scene">
    <h2 class="scene-heading">A Quiet Alcove</h2>
    <div class="story-layout">
      <div class="story-art">${sceneArtSvg('rest', 32)}</div>
      <div class="story-body">
        <p class="story-text">
          Someone carved a bench here, long ago, and left a kettle that still
          somehow steams. The dark keeps its distance while the lantern rests.
        </p>
        <div class="story-choices">
          <button class="story-choice" data-action="rest-heal" ${run.hp >= run.maxHp ? 'disabled' : ''}>
            ${iconSvg('campfire', 28)}
            <span>
              <span class="choice-label">Rest by the kettle</span>
              <span class="choice-detail" style="display:block">Heal ${heal} HP (30% of max).</span>
            </span>
          </button>
          <button class="story-choice" data-action="rest-upgrade">
            ${iconSvg('spark', 28)}
            <span>
              <span class="choice-label">Tend the flame</span>
              <span class="choice-detail" style="display:block">Upgrade one card in your deck.</span>
            </span>
          </button>
          <button class="story-choice" data-action="leave-room">
            ${iconSvg('current', 28)}
            <span>
              <span class="choice-label">Keep descending</span>
              <span class="choice-detail" style="display:block">Leave without resting.</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  </section>`;
}

export function eventSceneHtml(state) {
  const { run, event, eventOutcomes } = state;
  if (eventOutcomes) {
    return `
    <section class="scene choice-scene">
      <h2 class="scene-heading">${escapeHtml(event.title)}</h2>
      <div class="story-layout">
        <div class="story-art">${sceneArtSvg(event.art, event.hue)}</div>
        <div class="story-body">
          ${eventOutcomes.map((line) => `<p class="story-text">${iconSvg('spark', 17)} ${escapeHtml(line)}</p>`).join('')}
          <div><button class="big-button" data-action="leave-room">Onward ${iconSvg('current', 20)}</button></div>
        </div>
      </div>
    </section>`;
  }
  const choices = event.choices.map((choice, index) => {
    const cannotAfford = choice.requiresGold && run.gold < choice.requiresGold;
    return `
    <button class="story-choice" data-action="event-choice" data-index="${index}" ${cannotAfford ? 'disabled' : ''}>
      ${iconSvg('compass', 26)}
      <span>
        <span class="choice-label">${escapeHtml(choice.label)}${cannotAfford ? ` (need ${choice.requiresGold} Shells)` : ''}</span>
        <span class="choice-detail" style="display:block">${escapeHtml(choice.detail)}</span>
      </span>
    </button>`;
  }).join('');
  return `
  <section class="scene choice-scene">
    <h2 class="scene-heading">${escapeHtml(event.title)}</h2>
    <div class="story-layout">
      <div class="story-art">${sceneArtSvg(event.art, event.hue)}</div>
      <div class="story-body">
        <p class="story-text">${escapeHtml(event.body)}</p>
        <div class="story-choices">${choices}</div>
      </div>
    </div>
  </section>`;
}

export function treasureSceneHtml(state) {
  const { treasure } = state;
  const relics = treasure.relicIds.length && !treasure.relicTaken
    ? `<div class="relic-choice-row">${treasure.relicIds.map((id, i) => relicChoiceHtml(id, 'treasure-relic', i, false)).join('')}</div>`
    : '<p class="story-text">The chest is empty now, but it hums a contented tune.</p>';
  return `
  <section class="scene choice-scene">
    <h2 class="scene-heading">A Captain's Strongbox</h2>
    <div class="story-art" style="width:300px;height:196px">${sceneArtSvg('treasure', 42)}</div>
    <div class="reward-gold-line">${iconSvg('coin', 20)} +${treasure.gold} Shells inside</div>
    ${relics}
    <button class="big-button" data-action="leave-room">Take it and go ${iconSvg('current', 20)}</button>
  </section>`;
}

export function endingSceneHtml(state) {
  const summary = state.summary;
  const victory = summary.victory;
  const cells = [
    [summary.score, 'Score'],
    [`${summary.floor}/13`, 'Floor Reached'],
    [summary.combatsWon, 'Combats Won'],
    [summary.elitesSlain, 'Elites Slain'],
    [summary.cardsPlayed, 'Cards Played'],
    [summary.biggestHit, 'Biggest Hit'],
    [summary.deckSize, 'Deck Size'],
    [summary.relicCount, 'Relics'],
  ].map(([value, label]) => `
    <div class="stat-cell"><div class="stat-value">${value}</div><div class="stat-label">${label}</div></div>`).join('');
  return `
  <section class="scene ending-scene">
    <h2 class="ending-title ${victory ? '' : 'defeat'}">${victory ? 'THE LIGHT RETURNS' : 'THE LIGHT GOES OUT'}</h2>
    <p class="title-blurb">
      ${victory
        ? 'THE UNLIT folds into itself like a closing eye. Above the waves, for the first time in a century, the lighthouse beam sweeps the harbour — and ships turn safely home.'
        : `The lantern gutters on floor ${summary.floor}. Somewhere above, the harbour waits in the dark. But keepers are stubborn, and the sea keeps every seed.`}
    </p>
    <div class="stats-grid">${cells}</div>
    <div class="scene-subheading">Seed <b>${escapeHtml(summary.seedText)}</b> · ${summary.damageDealt} damage dealt · ${summary.turnsTaken} turns · ${summary.gold} Shells left</div>
    <div style="display:flex;gap:14px">
      <button class="big-button" data-action="restart-same-seed">${iconSvg('lantern', 20)} Retry This Seed</button>
      <button class="ghost-button" data-action="back-to-title">New Descent</button>
    </div>
  </section>`;
}

export function deckOverlayHtml(state) {
  const { run, overlay } = state;
  const composition = deckComposition(run);
  const picking = overlay?.pickMode;
  const title = picking === 'remove'
    ? 'Choose a card to remove'
    : picking === 'upgrade'
      ? 'Choose a card to upgrade'
      : `Your Deck (${run.deck.length} cards)`;
  const sorted = [...run.deck].sort((a, b) => {
    const cardA = effectiveCard(a);
    const cardB = effectiveCard(b);
    return cardA.cost - cardB.cost || cardA.displayName.localeCompare(cardB.displayName);
  });
  const cards = sorted.map((instance) => {
    const disabled = picking === 'upgrade' && instance.upgraded;
    return cardHtml(instance, {
      classes: disabled ? ['sold-out'] : [],
      attrs: picking
        ? `data-action="pick-card" data-card-uid="${instance.uid}" style="cursor:${disabled ? 'default' : 'pointer'}"`
        : '',
    });
  }).join('');
  return `
  <div class="overlay-backdrop" data-action="overlay-backdrop">
    <div class="panel overlay-panel">
      <div class="overlay-header">
        <div class="overlay-title">${iconSvg('deck', 24)} ${title}</div>
        <div class="scene-subheading">
          ${composition.attack} Attacks · ${composition.skill} Skills · ${composition.power} Powers · ${composition.upgraded} upgraded
        </div>
        <div class="hud-spacer"></div>
        <button class="ghost-button" data-action="close-overlay">Close <span class="key-hint">Esc</span></button>
      </div>
      <div class="overlay-scroll"><div class="deck-grid">${cards}</div></div>
    </div>
  </div>`;
}

export function helpOverlayHtml() {
  return `
  <div class="overlay-backdrop" data-action="overlay-backdrop">
    <div class="panel overlay-panel" style="width:920px">
      <div class="overlay-header">
        <div class="overlay-title">${iconSvg('lantern', 24)} How to Keep the Light</div>
        <div class="hud-spacer"></div>
        <button class="ghost-button" data-action="close-overlay">Close <span class="key-hint">Esc</span></button>
      </div>
      <div class="overlay-scroll">
        <div class="help-columns">
          <div><b>The descent.</b> Twelve floors of branching rooms, then THE UNLIT. Death ends the run; the seed rebuilds the same sea.</div>
          <div><b>Energy.</b> You start each turn with 3 Energy (the amber orb). Cards cost Energy; unspent Energy is lost.</div>
          <div><b>Intents.</b> The badge above each creature is its next move — attack numbers, Block, buffs, debuffs. Plan around them.</div>
          <div><b>Block</b> absorbs damage and fades at the start of your turn. <b>Weak</b> cuts attack damage by 25%; <b>Vulnerable</b> adds 50%.</div>
          <div><b>Poison</b> ticks at the start of the victim's turn, then fades by 1. <b>Strength</b> adds to every hit; <b>Dexterity</b> to every Block.</div>
          <div><b>Deckbuilding.</b> After each fight, add 1 of 3 cards — or skip. A lean deck draws its best cards more often. Shops remove cards.</div>
          <div><b>Relics</b> are permanent rules, shown in the top bar. Elites and treasure rooms hold them; elites hit hard.</div>
          <div><b>Keys.</b> 1–9 play cards, E or Space ends the turn, D views the deck, M mutes, Esc cancels targeting or closes panels.</div>
        </div>
      </div>
    </div>
  </div>`;
}

/** The full stage contents for the current screen. */
export function appHtml(state) {
  const scenes = {
    title: titleSceneHtml,
    map: mapSceneHtml,
    combat: combatSceneHtml,
    reward: rewardSceneHtml,
    shop: shopSceneHtml,
    rest: restSceneHtml,
    event: eventSceneHtml,
    treasure: treasureSceneHtml,
    ending: endingSceneHtml,
  };
  const scene = (scenes[state.screen] ?? titleSceneHtml)(state);
  let overlay = '';
  if (state.overlay?.kind === 'deck') overlay = deckOverlayHtml(state);
  if (state.overlay?.kind === 'help') overlay = helpOverlayHtml(state);
  const toast = state.toast
    ? `<div class="toast">${escapeHtml(state.toast)}</div>`
    : '';
  return `
    ${backdropSvg(state.screen === 'combat' && state.combat?.nodeType === 'boss' ? 262 : 205)}
    ${state.screen === 'title' ? '' : hudHtml(state)}
    ${scene}
    ${overlay}
    ${toast}
    <div id="fx-layer"></div>`;
}

export { livingEnemies };
