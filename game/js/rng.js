// Seeded randomness for Lanternfall.
//
// One run seed drives everything, but each purpose gets its own derived
// stream (map, combat, rewards, shop, events). That way the number of
// attacks a player makes in fight one can never shift the map or the
// rewards of floor nine: same seed, same sea, every time.

/** Hash a string seed into a 32-bit integer with FNV-1a (fixed algorithm,
 *  never the language hash, so seeds mean the same thing in every browser). */
export function hashSeedString(text) {
  let hash = 0x811c9dc5;
  const clean = String(text ?? '').trim().toUpperCase() || 'LANTERN';
  for (let i = 0; i < clean.length; i++) {
    hash ^= clean.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Derive a sub-seed for one purpose from the run seed. */
export function deriveSubSeed(runSeed, purpose, salt = 0) {
  return hashSeedString(`${runSeed}::${purpose}::${salt}`);
}

/** A small fast PRNG (mulberry32) with an explicit, inspectable state. */
export class SeededRandom {
  constructor(seed) {
    this.state = (typeof seed === 'number' ? seed : hashSeedString(seed)) >>> 0;
    if (this.state === 0) this.state = 0x9e3779b9;
  }

  /** Next float in [0, 1). */
  nextFloat() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Integer in [min, max], both ends included. */
  nextInt(min, max) {
    if (max < min) [min, max] = [max, min];
    return min + Math.floor(this.nextFloat() * (max - min + 1));
  }

  /** True with the given probability (0..1). */
  chance(probability) {
    return this.nextFloat() < probability;
  }

  /** One element of a non-empty array. */
  pick(items) {
    return items[Math.floor(this.nextFloat() * items.length)];
  }

  /** Pick by weight: entries are [value, weight] pairs. */
  pickWeighted(entries) {
    let total = 0;
    for (const [, weight] of entries) total += weight;
    let roll = this.nextFloat() * total;
    for (const [value, weight] of entries) {
      roll -= weight;
      if (roll < 0) return value;
    }
    return entries[entries.length - 1][0];
  }

  /** In-place Fisher-Yates shuffle with an inclusive upper bound. */
  shuffle(items) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(this.nextFloat() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }

  /** A shuffled copy; the input is left alone. */
  shuffledCopy(items) {
    return this.shuffle([...items]);
  }

  /** Sample k distinct elements without replacement. */
  sample(items, k) {
    return this.shuffledCopy(items).slice(0, Math.min(k, items.length));
  }
}

/** Convenience: a fresh stream for one purpose of one run. */
export function streamFor(runSeed, purpose, salt = 0) {
  return new SeededRandom(deriveSubSeed(runSeed, purpose, salt));
}

const SEED_WORDS_A = [
  'EMBER', 'TIDAL', 'BRINE', 'CORAL', 'ABYSS', 'LANTERN', 'CURRENT', 'PEARL',
  'STORM', 'KELP', 'SABLE', 'OPAL', 'GLOAM', 'SURGE', 'ANCHOR', 'MIST',
];
const SEED_WORDS_B = [
  'KEEPER', 'HARBOR', 'SIGNAL', 'DEPTH', 'WATCH', 'BEACON', 'REACH', 'SHOAL',
  'VESSEL', 'CURRENT', 'HOLLOW', 'GARDEN', 'PASSAGE', 'THRESHOLD', 'CROWN',
];

/** A readable random seed like EMBER-KEEPER-417, for the title screen. */
export function randomSeedText(random = Math.random) {
  const a = SEED_WORDS_A[Math.floor(random() * SEED_WORDS_A.length)];
  const b = SEED_WORDS_B[Math.floor(random() * SEED_WORDS_B.length)];
  const n = 100 + Math.floor(random() * 900);
  return `${a}-${b}-${n}`;
}

/** Today's seed: one shared sea per UTC day. */
export function dailySeedText(date = new Date()) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `DAILY-${y}${m}${d}`;
}

/** Clamp a number into [min, max]. */
export function clampNumber(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
