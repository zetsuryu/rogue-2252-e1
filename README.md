# Lanternfall — Keeper of the Drowned Light

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/zetsuryu/rogue-2252-e1/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/zetsuryu/rogue-2252-e1/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

The lighthouse sank. Its light did not. **Lanternfall** is a complete roguelike
deckbuilder beneath the sea: descend twelve flooded floors of branching rooms
with a deck of storm-cards, read every creature's telegraphed intent, gather
relics from the wrecks, and relight the deep before **THE UNLIT** puts you out.
Death ends the run — but the seed rebuilds the same sea, so every descent can
be shared, retried, and mastered.

Entered in the make.fun bounty
[Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

## Run it

```sh
node serve.ts
# then open http://localhost:8080/
```

No build step, no dependencies, no network: the game is plain static files
under `game/` (HTML, CSS, vanilla ES modules) and runs offline in desktop
Chrome. Demo deep links open rich states directly, e.g.
`http://localhost:8080/?scene=combat&seed=EMBER-KEEPER-417`
(scenes: `title`, `map`, `combat`, `reward`, `shop`, `event`).

To hand the entry in (copies `game/` + `screenshots/` and writes
`dossier.json` via the vendored make.fun library):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How to play

- **The map** — twelve floors of rooms (combat, elite, rest, shop, event,
  treasure) branching toward the boss. Click a glowing room to enter it.
- **Combat** — each turn you draw 5 cards and gain 3 Energy (the amber orb).
  Click a card (or press `1`–`9`); targeted cards then ask for an enemy.
  The badge above each creature is its **intent**: the exact attack, Block,
  buff or debuff it will use next. `E` / Space ends the turn.
- **Statuses** — Block absorbs damage and fades; Weak cuts attacks by 25%;
  Vulnerable adds 50%; Poison ticks each turn; Strength and Dexterity grow
  your hits and Block; Thorns and Regen punish and sustain.
- **Deckbuilding** — after each fight choose 1 of 3 cards (or skip and stay
  lean). Shops sell cards and relics, heal you, and remove cards. Rests heal
  30% or upgrade a card. Elites and treasure rooms hold **relics**: permanent
  rules that bend the run.
- **Seeds** — type any seed on the title screen, roll a random one, or take
  the daily seed. Same seed, same map, same rewards: share your sea.
- Keys: `1`–`9` play cards · `E` end turn · `D` deck · `M` mute · `Esc` cancel/close.

## What's inside

- **39 cards** (attacks, skills, powers; common/uncommon/rare; every card
  upgradeable; exhaust, ethereal and retain keywords), resolved by one
  effect-op interpreter over explicit draw/hand/discard/exhaust zones.
- **16 creatures** — 12 regulars, 3 elites, 1 boss — each with its own
  procedural SVG silhouette, flavour, and weighted intent patterns.
- **14 relics** with real hooks (energy, draw, discounts, a phoenix revive…),
  **8 story events** with priced choices, shops, rests, treasure rooms.
- **Seeded everything**: one run seed, per-purpose sub-seeds for map, combat,
  rewards, shop and events, so runs are reproducible and shareable.
- **Procedural art and sound**: every creature, card scene, backdrop and
  sound effect is generated in code (inline SVG + WebAudio). No image or
  audio files, no libraries, no network requests.
- Juice where it counts: floating damage numbers, hit flash, screen shake,
  intent badges, a fanned hand with keyboard hints, and a breathing energy orb.

## Layout

```
game/index.html        the page (loads css/ + js/main.js, nothing remote)
game/css/              base, cards, scenes
game/js/rng.js         seeded PRNG + per-purpose sub-seeds
game/js/cards.js       the card pool as data (effect ops)
game/js/enemies.js     creatures + intent patterns
game/js/relics.js      relic definitions and rolls
game/js/events.js      story events
game/js/mapgen.js      branching room map generation
game/js/state.js       run state: rewards, shop, rest, events
game/js/combat.js      turn engine: zones, statuses, intents, relic hooks
game/js/art.js         procedural SVG creatures, icons, backdrops
game/js/audio.js       procedural WebAudio sound effects
game/js/render.js      state -> HTML for every scene
game/js/main.js        screen flow, input, fx, demo deep links
tests/logic.test.mjs   headless rule checks (node --test tests/logic.test.mjs)
main.ts                hands the entry in (game/ + screenshots/ + dossier.json)
serve.ts               local static server for playing
vendor/makefun-game.ts the kit's dossier library, unchanged
screenshots/           real renders of the game (cover first)
```

## License

MIT — see [LICENSE](LICENSE).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
