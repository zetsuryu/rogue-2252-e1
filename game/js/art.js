// Procedural art: every creature, icon and backdrop in Lanternfall is
// drawn here as inline SVG from code. No image files, no borrowed art —
// silhouettes first, because a fight must read at a glance.

/** Small stroke icons (24x24) used on cards, intents, nodes and relics. */
const ICON_PATHS = {
  lantern: '<path d="M9 3h6M12 3v3M8 6h8l1 12H7L8 6z"/><circle cx="12" cy="12" r="3"/><path d="M9 21h6"/>',
  flame: '<path d="M12 3c1 4-4 6-4 10a4.5 4.5 0 0 0 9 0c0-2-1-3.5-2-5-.3 1.2-1 2-2 2.5C13.5 7.5 13 5 12 3z"/>',
  wave: '<path d="M2 9c3-3 6-3 9 0s6 3 9 0M2 15c3-3 6-3 9 0s6 3 9 0"/>',
  harpoon: '<path d="M4 20L17 7M17 7l-5 1 4-4-1 5zM14 4l6 6"/>',
  coral: '<path d="M12 21v-7M12 14c-4 0-6-3-6-7M6 7V4M6 7H3M12 11c4 0 6-3 6-7M18 4V2M18 6h3M12 14c-2-2-2-5 0-8"/>',
  current: '<path d="M3 8h11a3 3 0 1 0-3-3M2 13h15a3 3 0 1 1-3 3M4 18h7"/>',
  kelp: '<path d="M8 21c-3-5 3-7 0-12-2-3 0-5 1-6M15 21c3-5-3-7 0-12 2-3 0-5-1-6"/>',
  dart: '<path d="M5 19L19 5M19 5l-6 1 5-5-1 6zM5 19l-1-5 5 1"/>',
  bubble: '<circle cx="10" cy="13" r="6"/><circle cx="17" cy="7" r="3.5"/><circle cx="8" cy="11" r="1.4"/>',
  fang: '<path d="M6 3c0 7 2 12 6 18 4-6 6-11 6-18-4 2-8 2-12 0z"/>',
  hand: '<path d="M8 12V6a1.8 1.8 0 0 1 3.6 0V5a1.8 1.8 0 0 1 3.6 0v1a1.8 1.8 0 0 1 3.6 0v7c0 5-3 8-7 8s-6-2-8-6l-1.4-3.4c-.5-1.2 1.2-2.2 2-1.2L8 12z"/>',
  anchor: '<circle cx="12" cy="5" r="2.4"/><path d="M12 7v13M5 13H2c0 5 4.5 8 10 8s10-3 10-8h-3M5 13l-1-3M19 13l1-3M8 10h8"/>',
  shell: '<path d="M4 18a8 8 0 0 1 16 0zM12 18V6M7 18c0-5 1-8 3-10M17 18c0-5-1-8-3-10M3 21h18"/>',
  eye: '<path d="M2 12c3-5 6.5-7 10-7s7 2 10 7c-3 5-6.5 7-10 7s-7-2-10-7z"/><circle cx="12" cy="12" r="3.2"/>',
  spark: '<path d="M13 2L5 13h6l-1 9 8-11h-6l1-9z"/>',
  drop: '<path d="M12 3c3 4.5 6 8 6 11a6 6 0 0 1-12 0c0-3 3-6.5 6-11z"/>',
  scale: '<path d="M4 5a8 8 0 0 1 16 0c0 6-3.5 10-8 14C7.5 15 4 11 4 5zM4 10c3 2 13 2 16 0M7 15c3 1.6 7 1.6 10 0"/>',
  wind: '<path d="M3 8h10a2.8 2.8 0 1 0-2.8-2.8M2 13h14a2.8 2.8 0 1 1-2.8 2.8M4 18h6"/>',
  blade: '<path d="M5 19c6-1 12-7 14-14-7 2-13 8-14 14zM5 19l-2 2M5 19l3 1-1-3"/>',
  mirror: '<ellipse cx="12" cy="10" rx="6" ry="7.5"/><path d="M12 17.5V21M9 21h6M9.5 7l4 5"/>',
  moth: '<path d="M12 6v12M12 9C8 4 3 4 3 8c0 3 4 4 9 3M12 9c4-5 9-5 9-1 0 3-4 4-9 3M12 14c-4 0-7 2-6 5 4 1 6-2 6-5zM12 14c4 0 7 2 6 5-4 1-6-2-6-5z"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
  sun: '<circle cx="12" cy="12" r="4.4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.5 4.5l2 2M17.5 17.5l2 2M19.5 4.5l-2 2M6.5 17.5l-2 2"/>',
  heart: '<path d="M12 20.5S4 15.5 4 9.8A4.6 4.6 0 0 1 12 6a4.6 4.6 0 0 1 8 3.8c0 5.7-8 10.7-8 10.7z"/>',
  crown: '<path d="M3 18l-1-10 6 4 4-8 4 8 6-4-1 10zM4 21h16"/>',
  whale: '<path d="M3 14c4-6 12-8 18-3-1 4-5 7-10 7-4 0-7-1.5-8-4zM17 8c1-2 3-3 4-3 0 2-1 4-3 5M8 14.5h.01"/>',
  bell: '<path d="M6 17v-6a6 6 0 0 1 12 0v6l2 3H4l2-3zM10 21a2 2 0 0 0 4 0"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M15 9.2c-.7-1-4.8-1.2-4.8.8 0 2.6 5.6 1.4 5.6 4 0 2-4.4 1.8-5.3.6"/>',
  gate: '<path d="M5 21V9a7 7 0 0 1 14 0v12M5 13h14M5 17h14M9 21V8M15 21V8"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  key: '<circle cx="8" cy="15" r="5"/><path d="M11.5 11.5L20 3M16 7l3 3M13.5 9.5l2.5 2.5"/>',
  pearl: '<circle cx="12" cy="13" r="6"/><path d="M9.5 10.5a3.4 3.4 0 0 1 3-2"/>',
  swords: '<path d="M5 4l11 11M19 4L8 15M5 4H3v2M19 4h2v2M14 14l5 5M10 14l-5 5M16.5 16.5l1.5 1.5M7.5 16.5L6 18"/>',
  skull: '<path d="M6 17v-6a6 6 0 0 1 12 0v6l-2 1v3h-8v-3z"/><circle cx="9.5" cy="12" r="1.5"/><circle cx="14.5" cy="12" r="1.5"/>',
  campfire: '<path d="M12 4c.8 3-2.5 4.5-2.5 7a2.8 2.8 0 0 0 5.6 0c0-1.2-.6-2-1.2-2.8C14.6 6.8 13.4 5.4 12 4zM4 20l16-4M4 16l16 4"/>',
  question: '<path d="M9.5 9.5A2.8 2.8 0 1 1 12 12.3V15"/><circle cx="12" cy="18.6" r="0.6" fill="currentColor"/>',
  chest: '<path d="M3 10h18v9H3zM3 10c0-3 4-5 9-5s9 2 9 5M3 14h18"/><rect x="10.4" y="12" width="3.2" height="4" rx="0.8"/>',
  attack: '<path d="M5 19L17 7M14 4l6 6-4 1-1-4zM4 15l5 5"/>',
  block: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',
  buff: '<path d="M12 19V6M6 11l6-6 6 6M5 21h14"/>',
  debuff: '<path d="M12 5v13M6 13l6 6 6-6M5 3h14"/>',
  drain: '<path d="M12 3c3 4.5 6 8 6 11a6 6 0 0 1-12 0c0-3 3-6.5 6-11zM9 14h6"/>',
  unknown: '<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.5A2.8 2.8 0 1 1 12 12.3V15"/>',
  deck: '<rect x="6" y="4" width="12" height="16" rx="2"/><path d="M9 8h6M9 12h6"/>',
  energy: '<path d="M13 2L5 13h6l-1 9 8-11h-6l1-9z"/>',
  strength: '<path d="M6 18c-2-1-3-4-2-7 1.8.5 3 0 4-1.5C9 7 11 5 14 5l5 1-1 5c-2.5 1-4 3-4.5 5.5C13 18.5 11 20 9 19.5z"/>',
  weak: '<path d="M5 5l14 14M19 5L5 19"/>',
  vulnerable: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  poison: '<path d="M10 3h4M11 3v5l-4.5 8A3.4 3.4 0 0 0 9.5 21h5a3.4 3.4 0 0 0 3-5L13 8V3M8.5 15h7"/>',
  regen: '<path d="M12 20.5S4 15.5 4 9.8A4.6 4.6 0 0 1 12 6a4.6 4.6 0 0 1 8 3.8c0 5.7-8 10.7-8 10.7zM12 9v6M9 12h6"/>',
  thorns: '<path d="M12 21V8M12 13L6 7M12 11l6-6M6 7l-1-4M18 5l1-3M12 8L11 3"/>',
  dexterity: '<path d="M4 14c5-1 7-4 8-9 3 4 5 6 8 7-3 1-5 3-6 6-2-3-5-4-10-4z"/>',
  sound: '<path d="M4 10v4h4l6 5V5l-6 5zM17 9a4.5 4.5 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 10v4h4l6 5V5l-6 5zM17 10l5 5M22 10l-5 5"/>',
};

/** One inline SVG icon. Colour comes from CSS `color`. */
export function iconSvg(name, size = 20) {
  const path = ICON_PATHS[name] ?? ICON_PATHS.unknown;
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

export function knownIconNames() {
  return Object.keys(ICON_PATHS);
}

/** Card artwork: a little glowing scene behind the card's icon. */
export function cardArtSvg(card) {
  const hue = card.hue;
  return `
  <svg class="card-art-svg" viewBox="0 0 120 74" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="ca-${card.id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="hsl(${hue} 72% 42%)"/>
        <stop offset="1" stop-color="hsl(${(hue + 40) % 360} 78% 16%)"/>
      </linearGradient>
      <radialGradient id="cg-${card.id}" cx="0.5" cy="0.42" r="0.55">
        <stop offset="0" stop-color="hsla(${hue} 100% 82% / 0.95)"/>
        <stop offset="1" stop-color="hsla(${hue} 100% 60% / 0)"/>
      </radialGradient>
    </defs>
    <rect width="120" height="74" fill="url(#ca-${card.id})"/>
    <circle cx="60" cy="32" r="34" fill="url(#cg-${card.id})"/>
    <path d="M0 62 Q 20 52 40 62 T 80 62 T 120 62 V74 H0 Z" fill="hsla(${(hue + 30) % 360} 70% 10% / 0.55)"/>
    <path d="M0 68 Q 25 60 50 68 T 100 68 T 120 66 V74 H0 Z" fill="hsla(${(hue + 30) % 360} 70% 6% / 0.7)"/>
    <circle cx="18" cy="18" r="2.2" fill="hsla(0 0% 100% / 0.5)"/>
    <circle cx="102" cy="14" r="1.7" fill="hsla(0 0% 100% / 0.45)"/>
    <circle cx="92" cy="30" r="1.2" fill="hsla(0 0% 100% / 0.4)"/>
    <g transform="translate(42 14) scale(1.5)" fill="none" stroke="hsl(${hue} 100% 88%)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
      ${ICON_PATHS[card.icon] ?? ICON_PATHS.lantern}
    </g>
  </svg>`;
}

/** The keeper: hooded diver-warden with the great lantern. */
export function heroSvg() {
  return `
  <svg class="creature-svg hero-svg" viewBox="0 0 200 220" aria-hidden="true">
    <defs>
      <radialGradient id="hero-glow" cx="0.72" cy="0.42" r="0.5">
        <stop offset="0" stop-color="hsla(42 100% 72% / 0.85)"/>
        <stop offset="1" stop-color="hsla(42 100% 55% / 0)"/>
      </radialGradient>
      <linearGradient id="hero-coat" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2e7f8f"/>
        <stop offset="1" stop-color="#123a4d"/>
      </linearGradient>
    </defs>
    <circle cx="145" cy="92" r="72" fill="url(#hero-glow)"/>
    <ellipse cx="100" cy="206" rx="58" ry="10" fill="hsla(200 80% 4% / 0.55)"/>
    <path d="M62 208 L74 96 Q76 70 100 68 Q124 70 126 96 L138 208 Q100 196 62 208 Z" fill="url(#hero-coat)"/>
    <path d="M74 96 Q100 112 126 96 L130 150 Q100 162 70 150 Z" fill="#1b5a6e" opacity="0.75"/>
    <path d="M86 208 L92 140 h16 l6 68 z" fill="#0d2c3c"/>
    <path d="M70 120 Q46 138 40 166" stroke="#1b5a6e" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M128 112 Q148 104 152 88" stroke="#1b5a6e" stroke-width="15" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="52" r="27" fill="#f2c79b"/>
    <path d="M70 58 Q66 18 100 14 Q134 18 130 58 Q124 34 100 32 Q76 34 70 58 Z" fill="#e8a33d"/>
    <path d="M70 58 Q100 72 130 58 L126 82 Q100 92 74 82 Z" fill="#c97f24"/>
    <circle cx="90" cy="54" r="3.4" fill="#20303a"/>
    <circle cx="110" cy="54" r="3.4" fill="#20303a"/>
    <path d="M92 66 Q100 71 108 66" stroke="#8a5a34" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="79" cy="63" r="4.6" fill="hsla(12 85% 65% / 0.55)"/>
    <circle cx="121" cy="63" r="4.6" fill="hsla(12 85% 65% / 0.55)"/>
    <g>
      <path d="M152 88 v-10" stroke="#5b4326" stroke-width="4" stroke-linecap="round"/>
      <rect x="136" y="78" width="32" height="42" rx="7" fill="#3a2c18"/>
      <rect x="141" y="83" width="22" height="32" rx="5" fill="#ffd97a"/>
      <path d="M152 90 c5 6 7 9 7 13 a7 7 0 0 1 -14 0 c0-4 2-7 7-13z" fill="#ff9d2e"/>
      <rect x="133" y="74" width="38" height="7" rx="3.5" fill="#5b4326"/>
      <rect x="133" y="119" width="38" height="7" rx="3.5" fill="#5b4326"/>
    </g>
    <path d="M84 118 h32" stroke="#e8a33d" stroke-width="6" stroke-linecap="round"/>
    <circle cx="100" cy="118" r="5" fill="#ffd97a"/>
  </svg>`;
}

function creatureShell(hue, inner) {
  return `
  <svg class="creature-svg" viewBox="0 0 220 190" aria-hidden="true">
    <defs>
      <radialGradient id="cg-${hue}" cx="0.5" cy="0.4" r="0.62">
        <stop offset="0" stop-color="hsla(${hue} 90% 68% / 0.5)"/>
        <stop offset="1" stop-color="hsla(${hue} 90% 55% / 0)"/>
      </radialGradient>
      <linearGradient id="cb-${hue}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="hsl(${hue} 62% 52%)"/>
        <stop offset="1" stop-color="hsl(${hue} 68% 27%)"/>
      </linearGradient>
    </defs>
    <circle cx="110" cy="92" r="88" fill="url(#cg-${hue})"/>
    <ellipse cx="110" cy="172" rx="66" ry="10" fill="hsla(210 85% 4% / 0.55)"/>
    ${inner}
  </svg>`;
}

function eyePair(x1, x2, y, r = 5) {
  return `
    <circle cx="${x1}" cy="${y}" r="${r + 2.6}" fill="#fff7e8"/>
    <circle cx="${x2}" cy="${y}" r="${r + 2.6}" fill="#fff7e8"/>
    <circle cx="${x1}" cy="${y}" r="${r}" fill="#1b2430"/>
    <circle cx="${x2}" cy="${y}" r="${r}" fill="#1b2430"/>
    <circle cx="${x1 + 1.6}" cy="${y - 1.8}" r="1.6" fill="#ffffff"/>
    <circle cx="${x2 + 1.6}" cy="${y - 1.8}" r="1.6" fill="#ffffff"/>`;
}

/** One distinct silhouette per creature kind. */
export function creatureSvg(art, hue) {
  const body = `url(#cb-${hue})`;
  const dark = `hsl(${hue} 62% 20%)`;
  const light = `hsl(${hue} 85% 72%)`;
  switch (art) {
    case 'crab':
      return creatureShell(hue, `
        <path d="M42 150 l-24 14 M52 158 l-16 16 M178 150 l24 14 M168 158 l16 16" stroke="${dark}" stroke-width="9" stroke-linecap="round"/>
        <circle cx="34" cy="78" r="24" fill="${body}"/><circle cx="186" cy="78" r="24" fill="${body}"/>
        <path d="M34 58 l10 16 M186 58 l-10 16" stroke="${dark}" stroke-width="7" stroke-linecap="round"/>
        <ellipse cx="110" cy="116" rx="72" ry="46" fill="${body}"/>
        <path d="M52 104 Q110 84 168 104" stroke="${light}" stroke-width="6" fill="none" opacity="0.7"/>
        <path d="M92 76 v-16 M128 76 v-16" stroke="${dark}" stroke-width="6" stroke-linecap="round"/>
        ${eyePair(92, 128, 54, 5)}
        <path d="M92 132 Q110 142 128 132" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
    case 'jelly':
      return creatureShell(hue, `
        <path d="M52 96 a58 52 0 0 1 116 0 q-14 12-29 0 q-15 12-29 0 q-14 12-29 0 q-15 12-29 0z" fill="${body}" opacity="0.94"/>
        <path d="M70 108 q-8 30 2 52 M95 112 q-6 28 2 48 M125 112 q6 28-2 48 M150 108 q8 30-2 52" stroke="${light}" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.85"/>
        <circle cx="86" cy="66" r="9" fill="${light}" opacity="0.65"/><circle cx="132" cy="56" r="6" fill="${light}" opacity="0.6"/>
        ${eyePair(92, 128, 84, 5)}
        <path d="M100 98 Q110 104 120 98" stroke="${dark}" stroke-width="4" fill="none" stroke-linecap="round"/>`);
    case 'eel':
      return creatureShell(hue, `
        <path d="M28 150 Q70 96 118 128 Q160 154 186 104" stroke="${body}" stroke-width="34" fill="none" stroke-linecap="round"/>
        <path d="M28 150 Q70 96 118 128 Q160 154 186 104" stroke="${light}" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.55"/>
        <circle cx="188" cy="100" r="27" fill="${body}"/>
        <path d="M196 76 q14-16 8-30" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <circle cx="206" cy="42" r="10" fill="#ffe28a"/>
        ${eyePair(180, 198, 96, 4.4)}
        <path d="M182 116 l6 8 6-8 6 8" stroke="#fff7e8" stroke-width="4" fill="none" stroke-linejoin="round"/>`);
    case 'urchin':
      return creatureShell(hue, `
        ${Array.from({ length: 16 }, (_, i) => {
          const angle = (i / 16) * Math.PI * 2;
          const x1 = 110 + Math.cos(angle) * 44;
          const y1 = 104 + Math.sin(angle) * 40;
          const x2 = 110 + Math.cos(angle) * 80;
          const y2 = 104 + Math.sin(angle) * 74;
          return `<path d="M${x1.toFixed(0)} ${y1.toFixed(0)} L${x2.toFixed(0)} ${y2.toFixed(0)}" stroke="${dark}" stroke-width="7" stroke-linecap="round"/>`;
        }).join('')}
        <circle cx="110" cy="104" r="50" fill="${body}"/>
        <path d="M78 78 a42 42 0 0 1 52-14" stroke="${light}" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.8"/>
        ${eyePair(94, 126, 100, 5)}
        <path d="M96 124 Q110 116 124 124" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
    case 'seahorse':
      return creatureShell(hue, `
        <path d="M126 34 q34 8 30 38 q-3 24-28 30 q26 8 22 34 q-3 24-30 24 q-22 0-24-16 q-1-13 12-14" stroke="${body}" stroke-width="30" fill="none" stroke-linecap="round"/>
        <path d="M150 44 l34 10-32 12z" fill="${body}"/>
        <path d="M118 30 l-8-16 M132 32 l2-18 M146 40 l12-14" stroke="${dark}" stroke-width="6" stroke-linecap="round"/>
        <path d="M104 84 q-26-4-34-24 q22-4 34 8z" fill="${light}" opacity="0.85"/>
        ${eyePair(140, 140, 52, 4.6)}
        <path d="M112 66 q14 8 28 4 M110 92 q16 8 30 2 M112 120 q14 8 28 2" stroke="${light}" stroke-width="5" fill="none" opacity="0.7"/>`);
    case 'clam':
      return creatureShell(hue, `
        <path d="M38 128 a76 62 0 0 1 144 0 z" fill="${body}"/>
        <path d="M38 128 a76 62 0 0 1 144 0" fill="none" stroke="${light}" stroke-width="6" opacity="0.7"/>
        <path d="M62 128 a52 44 0 0 1 96 0 M86 128 a30 28 0 0 1 48 0" stroke="${dark}" stroke-width="5" fill="none" opacity="0.55"/>
        <ellipse cx="110" cy="136" rx="74" ry="26" fill="${dark}"/>
        <circle cx="110" cy="124" r="24" fill="#fff3f8"/>
        <circle cx="102" cy="116" r="7" fill="#ffffff"/>
        ${eyePair(102, 118, 122, 3.6)}`);
    case 'angler':
      return creatureShell(hue, `
        <path d="M36 104 Q70 58 128 66 Q182 74 188 108 Q182 146 122 152 Q64 156 36 104z" fill="${body}"/>
        <path d="M40 104 L8 78 q-4 28 4 52z" fill="${dark}"/>
        <path d="M118 68 q6-34 40-40" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>
        <circle cx="162" cy="28" r="13" fill="#ffe28a"/>
        <circle cx="162" cy="28" r="22" fill="hsla(46 100% 70% / 0.3)"/>
        ${eyePair(150, 150, 92, 5)}
        <path d="M128 126 l8 14 8-12 8 14 8-12 8 12" stroke="#fff7e8" stroke-width="6" fill="none" stroke-linejoin="round"/>
        <path d="M70 84 q14 10 12 28" stroke="${light}" stroke-width="6" fill="none" opacity="0.7"/>`);
    case 'ray':
      return creatureShell(hue, `
        <path d="M110 52 Q170 66 206 118 Q160 128 122 122 L118 168 L104 122 Q58 128 14 118 Q50 66 110 52z" fill="${body}"/>
        <path d="M110 66 Q150 78 178 108 M110 66 Q70 78 42 108" stroke="${light}" stroke-width="5" fill="none" opacity="0.65"/>
        ${eyePair(94, 126, 92, 4.6)}
        <path d="M98 108 Q110 114 122 108" stroke="${dark}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <circle cx="66" cy="100" r="4" fill="${light}"/><circle cx="154" cy="100" r="4" fill="${light}"/>`);
    case 'golem':
      return creatureShell(hue, `
        <path d="M64 168 L58 92 Q60 62 110 58 Q160 62 162 92 L156 168z" fill="${body}"/>
        <path d="M58 104 L26 142 M162 104 L194 142" stroke="${body}" stroke-width="26" stroke-linecap="round"/>
        <circle cx="110" cy="44" r="26" fill="${body}"/>
        <path d="M86 30 q-8-16-20-18 M134 30 q8-16 20-18" stroke="${light}" stroke-width="8" fill="none" stroke-linecap="round"/>
        ${eyePair(100, 120, 44, 4)}
        <path d="M74 96 q36 14 72 0 M78 128 q32 12 64 0" stroke="${dark}" stroke-width="6" fill="none" opacity="0.6"/>
        <circle cx="88" cy="112" r="7" fill="${light}"/><circle cx="134" cy="140" r="6" fill="${light}"/>`);
    case 'squid':
      return creatureShell(hue, `
        <path d="M110 22 Q152 44 150 96 Q148 122 132 132 L88 132 Q72 122 70 96 Q68 44 110 22z" fill="${body}"/>
        <path d="M84 132 q-10 24-22 34 M102 136 q-4 24-12 36 M122 136 q4 24 12 36 M140 132 q10 24 22 34" stroke="${body}" stroke-width="13" fill="none" stroke-linecap="round"/>
        <path d="M74 62 Q52 52 44 30 Q68 34 80 50zM146 62 Q168 52 176 30 Q152 34 140 50z" fill="${dark}"/>
        ${eyePair(92, 128, 92, 6)}
        <circle cx="88" cy="58" r="6" fill="${light}" opacity="0.8"/><circle cx="128" cy="46" r="4.6" fill="${light}" opacity="0.8"/>`);
    case 'turtle':
      return creatureShell(hue, `
        <ellipse cx="104" cy="112" rx="76" ry="52" fill="${body}"/>
        <path d="M52 92 a62 44 0 0 1 104 0 M44 118 h120 M78 74 v76 M128 74 v76" stroke="${dark}" stroke-width="5" fill="none" opacity="0.55"/>
        <circle cx="188" cy="96" r="22" fill="${light}"/>
        ${eyePair(192, 192, 92, 4.2)}
        <path d="M52 152 l-18 14 M150 152 l18 14" stroke="${dark}" stroke-width="12" stroke-linecap="round"/>
        <path d="M180 108 Q190 114 198 108" stroke="${dark}" stroke-width="4" fill="none" stroke-linecap="round"/>`);
    case 'shark':
      return creatureShell(hue, `
        <path d="M18 108 Q74 62 148 70 L196 44 L188 84 Q206 100 196 122 L150 104 Q76 150 18 108z" fill="${body}"/>
        <path d="M92 72 L112 34 L128 70z" fill="${dark}"/>
        <path d="M30 112 Q86 140 150 108 Q84 152 30 112z" fill="#eef6f8" opacity="0.9"/>
        ${eyePair(164, 164, 88, 4.6)}
        <path d="M150 112 l7 12 7-10 7 12 7-10" stroke="#ffffff" stroke-width="6" fill="none" stroke-linejoin="round"/>
        <path d="M132 84 q8 14 2 30" stroke="${dark}" stroke-width="5" fill="none" opacity="0.6"/>`);
    case 'captain':
      return creatureShell(hue, `
        <path d="M66 172 L76 92 Q78 68 110 66 Q142 68 144 92 L154 172z" fill="${body}"/>
        <path d="M76 96 L40 132 M144 96 L182 66" stroke="${body}" stroke-width="17" stroke-linecap="round"/>
        <path d="M182 66 L206 40" stroke="#dfe9ee" stroke-width="7" stroke-linecap="round"/>
        <circle cx="110" cy="48" r="25" fill="#bfe3dd"/>
        <path d="M78 40 Q110 16 142 40 L148 30 Q110 4 72 30z" fill="${dark}"/>
        <circle cx="110" cy="22" r="6" fill="${light}"/>
        ${eyePair(100, 120, 48, 3.8)}
        <path d="M94 64 Q110 74 126 64 l-4 16 h-24z" fill="#7fb5ad"/>
        <path d="M86 108 h48 M88 132 h44" stroke="${light}" stroke-width="6" stroke-linecap="round"/>`);
    case 'kraken':
      return creatureShell(hue, `
        <path d="M110 26 Q158 44 156 94 Q154 122 134 134 L86 134 Q66 122 64 94 Q62 44 110 26z" fill="${body}"/>
        <path d="M76 132 q-30 6-38 30 q22 6 34-10 M96 138 q-16 20-34 22 q8-20 24-28 M126 138 q16 20 34 22 q-8-20-24-28 M146 132 q30 6 38 30 q-22 6-34-10" stroke="${body}" stroke-width="15" fill="none" stroke-linecap="round"/>
        <path d="M70 58 L34 30 M150 58 L186 30" stroke="${body}" stroke-width="14" stroke-linecap="round"/>
        ${eyePair(90, 130, 88, 6.4)}
        <path d="M92 118 Q110 108 128 118" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>
        <circle cx="84" cy="52" r="7" fill="${light}"/><circle cx="136" cy="44" r="5" fill="${light}"/>`);
    case 'unlit':
      return creatureShell(hue, `
        <path d="M110 14 Q164 34 168 96 Q170 150 140 176 L80 176 Q50 150 52 96 Q56 34 110 14z" fill="#141021"/>
        <path d="M110 14 Q164 34 168 96 Q170 150 140 176 L80 176 Q50 150 52 96 Q56 34 110 14z" fill="none" stroke="hsl(${hue} 80% 62%)" stroke-width="4" opacity="0.8"/>
        <path d="M62 120 Q30 132 18 162 M158 120 Q190 132 202 162" stroke="#141021" stroke-width="20" fill="none" stroke-linecap="round"/>
        <circle cx="88" cy="82" r="9" fill="#c9b8ff"/><circle cx="132" cy="82" r="9" fill="#c9b8ff"/>
        <circle cx="88" cy="82" r="18" fill="hsla(265 100% 78% / 0.28)"/><circle cx="132" cy="82" r="18" fill="hsla(265 100% 78% / 0.28)"/>
        <path d="M84 128 Q110 146 136 128" stroke="#c9b8ff" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M92 134 l5 12 6-10 6 12 6-10 5 10" stroke="#e9e2ff" stroke-width="4" fill="none" stroke-linejoin="round"/>
        <circle cx="110" cy="44" r="5" fill="#8f7bff"/>`);
    default:
      return creatureShell(hue, `
        <circle cx="110" cy="104" r="56" fill="${body}"/>
        ${eyePair(92, 128, 96, 6)}
        <path d="M92 128 Q110 140 128 128" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  }
}

/** Layered seabed backdrop: light rays, far towers, kelp, bubbles. */
export function backdropSvg(seedHue = 205) {
  const bubbles = Array.from({ length: 26 }, (_, i) => {
    const x = (i * 173) % 1280;
    const y = 40 + ((i * 97) % 380);
    const r = 2 + (i % 4);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="hsla(195 100% 88% / ${0.14 + (i % 3) * 0.08})"/>`;
  }).join('');
  const kelp = Array.from({ length: 14 }, (_, i) => {
    const x = 30 + i * 92;
    const h = 70 + ((i * 53) % 90);
    const sway = i % 2 ? 16 : -16;
    return `<path d="M${x} 480 Q ${x + sway} ${480 - h / 2} ${x - sway / 2} ${480 - h}" stroke="hsla(155 55% 26% / 0.75)" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  }).join('');
  return `
  <svg class="backdrop-svg" viewBox="0 0 1280 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="hsl(${seedHue} 72% 26%)"/>
        <stop offset="0.55" stop-color="hsl(${seedHue + 8} 78% 15%)"/>
        <stop offset="1" stop-color="hsl(${seedHue + 16} 84% 7%)"/>
      </linearGradient>
      <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="hsla(48 100% 78% / 0.34)"/>
        <stop offset="1" stop-color="hsla(48 100% 78% / 0)"/>
      </linearGradient>
    </defs>
    <rect width="1280" height="480" fill="url(#sea)"/>
    <path d="M180 0 L330 0 L520 480 L300 480 Z" fill="url(#ray)"/>
    <path d="M760 0 L850 0 L1080 480 L920 480 Z" fill="url(#ray)" opacity="0.7"/>
    <path d="M0 356 L120 316 L240 348 L380 306 L540 344 L700 312 L880 350 L1040 318 L1180 346 L1280 326 L1280 480 L0 480 Z" fill="hsla(${seedHue + 10} 70% 10% / 0.8)"/>
    <g fill="hsla(${seedHue + 12} 65% 8% / 0.9)">
      <path d="M96 348 l10-96 h34 l10 96z"/><rect x="108" y="228" width="30" height="26" rx="4"/>
      <path d="M1096 344 l9-78 h28 l9 78z"/><rect x="1106" y="242" width="24" height="22" rx="4"/>
    </g>
    <circle cx="123" cy="241" r="7" fill="hsla(44 100% 72% / 0.9)"/>
    <circle cx="1118" cy="253" r="6" fill="hsla(44 100% 72% / 0.8)"/>
    <path d="M0 430 Q 160 404 320 428 T 640 428 T 960 428 T 1280 424 L1280 480 L0 480 Z" fill="hsla(210 72% 6% / 0.92)"/>
    ${kelp}
    ${bubbles}
  </svg>`;
}

/** Small scene art for event / rest / shop panels. */
export function sceneArtSvg(kind, hue) {
  const glyph = {
    wreck: 'anchor', shrine: 'flame', diver: 'pearl', garden: 'coral',
    bottle: 'compass', whale: 'whale', crab: 'coin', wave: 'wave',
    shop: 'coin', rest: 'campfire', treasure: 'chest', boss: 'eye',
  }[kind] ?? 'lantern';
  return `
  <svg class="scene-art-svg" viewBox="0 0 320 210" aria-hidden="true">
    <defs>
      <linearGradient id="sa-${kind}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="hsl(${hue} 66% 34%)"/>
        <stop offset="1" stop-color="hsl(${hue + 24} 76% 13%)"/>
      </linearGradient>
      <radialGradient id="sg-${kind}" cx="0.5" cy="0.42" r="0.55">
        <stop offset="0" stop-color="hsla(${hue} 100% 80% / 0.9)"/>
        <stop offset="1" stop-color="hsla(${hue} 100% 65% / 0)"/>
      </radialGradient>
    </defs>
    <rect width="320" height="210" fill="url(#sa-${kind})"/>
    <circle cx="160" cy="92" r="84" fill="url(#sg-${kind})"/>
    <path d="M0 168 Q 60 148 120 166 T 240 166 T 320 160 V210 H0 Z" fill="hsla(${hue + 20} 70% 8% / 0.8)"/>
    <circle cx="52" cy="44" r="3" fill="hsla(0 0% 100% / 0.55)"/>
    <circle cx="272" cy="36" r="2.4" fill="hsla(0 0% 100% / 0.5)"/>
    <circle cx="240" cy="78" r="1.8" fill="hsla(0 0% 100% / 0.45)"/>
    <g transform="translate(112 38) scale(4)" fill="none" stroke="hsl(${hue} 100% 90%)" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">
      ${ICON_PATHS[glyph] ?? ICON_PATHS.lantern}
    </g>
  </svg>`;
}
