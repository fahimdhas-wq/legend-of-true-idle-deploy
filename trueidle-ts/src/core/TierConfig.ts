// TierConfig.ts — canonical tier ladder (mirror of Kotlin core/TierConfig.kt).
// Rank is the array index, so rank order can never disagree with the table.

export const TIER_IDS: readonly string[] = [
  "F-", "F", "F+",
  "E-", "E", "E+",
  "D-", "D", "D+",
  "C-", "C", "C+",
  "B-", "B", "B+",
  "A-", "A", "A+",
  "S-", "S", "S+",
  "SS-", "SS", "SS+",
  "SSS-", "SSS", "SSS+",
  "SSR", "SSR+",
  "UR", "UR+", "URR",
  "EX", "EX+",
  "Transcendent", "Transcendent+", "Transcendent++", "Transcendent+++", "Transcendent EX",
  "Ethereal", "Ethereal+", "Ethereal++", "Ethereal+++", "Ethereal EX",
  "Cosmic", "Cosmic+", "Cosmic++", "Cosmic+++", "Cosmic EX",
  "Omni", "Omni+", "Omni++", "Omni+++", "Omni EX",
  "Singularity", "Singularity+", "Singularity++", "Singularity+++", "Singularity EX",
  "Continuum", "Continuum+", "Continuum++", "Continuum+++", "Continuum EX",
  "Paradox", "Paradox+", "Paradox++", "Paradox+++", "Paradox EX",
  "Reality", "Reality+", "Reality++", "Reality+++", "Reality EX",
  "Chronos", "Chronos+", "Chronos++", "Chronos+++", "Chronos EX",
  "Eternal", "Eternal+", "Eternal++", "Eternal+++", "Eternal EX",
  "Absolute", "Absolute+", "Absolute++", "Absolute+++", "Absolute EX",
  "Omega", "Omega+", "Omega++", "Omega+++", "Omega EX",
  "Zenith", "Zenith+", "Zenith++", "Zenith+++", "Zenith EX",
  "Apotheosis", "Apotheosis+", "Apotheosis++", "Apotheosis+++", "Apotheosis EX",
  "Infinite", "Infinite+", "Infinite++", "Infinite+++", "Infinite EX",
];

export const UNKNOWN_RANK = -1;
export const UNKNOWN_DISPLAY_NAME = "UNRANKED";

/** Bracket region, 0-based inclusive rank bounds. Mirrors Kotlin TierConfig.BRACKET_BOUNDS. */
const BRACKET_BOUNDS: ReadonlyArray<readonly [string, number, number]> = [
  ["MORTAL", 0, 17],
  ["HEROIC", 18, 26],
  ["ASCENDANT", 27, 33],
  ["TRANSCENDENT", 34, 48],
  ["UNIVERSAL", 49, 68],
  ["INFINITY", 69, TIER_IDS.length - 1],
];

export interface TierBracket {
  readonly name: string;
  readonly startOrdinal: number;
  readonly endOrdinal: number;
}

/** Brackets in ascending order, with 1-based ordinals. Mirrors Kotlin TierConfig.BRACKETS. */
export const BRACKETS: readonly TierBracket[] = BRACKET_BOUNDS.map(([name, start, end]) => ({
  name,
  startOrdinal: start + 1,
  endOrdinal: end + 1,
}));

/** Strips the suffix ladder from an identifier, leaving its family name. */
function familyName(id: string): string {
  if (id.endsWith(" EX")) return id.slice(0, -3);
  if (id.endsWith("+++")) return id.slice(0, -3);
  if (id.endsWith("++")) return id.slice(0, -2);
  if (id.endsWith("+")) return id.slice(0, -1);
  if (id.endsWith("-")) return id.slice(0, -1);
  return id;
}

/** Rarity family for every rank, parallel to TIER_IDS. */
const FAMILY_BY_RANK: readonly string[] = TIER_IDS.map(familyName);

/** Every rarity family in ascending order, without duplicates. */
export const families: readonly string[] = FAMILY_BY_RANK.filter((family, index) =>
  index === 0 || FAMILY_BY_RANK[index - 1] !== family
);

export function size(): number {
  return TIER_IDS.length;
}

/** Bracket containing a 0-based rank, or null. Mirrors Kotlin TierConfig.bracketOf(rank). */
export function bracketOf(rank: number): TierBracket | null {
  return BRACKETS.find((b) => rank + 1 >= b.startOrdinal && rank + 1 <= b.endOrdinal) ?? null;
}

/** Rarity family for a 1-based ordinal, or null when out of range. */
export function familyOf(ordinal: number): string | null {
  return ordinal >= 1 && ordinal <= TIER_IDS.length ? FAMILY_BY_RANK[ordinal - 1] : null;
}

export function displayName(id: string): string {
  return contains(id) ? id : UNKNOWN_DISPLAY_NAME;
}

export function rankOf(id: string): number {
  const rank = TIER_IDS.indexOf(id);
  return rank >= 0 ? rank : UNKNOWN_RANK;
}

export function idAt(rank: number): string | null {
  return rank >= 0 && rank < TIER_IDS.length ? TIER_IDS[rank] : null;
}

export function contains(id: string): boolean {
  return TIER_IDS.indexOf(id) >= 0;
}

export function forOrdinal(ordinal: number): { id: string; rank: number } {
  const rank = Math.max(0, Math.min(TIER_IDS.length - 1, ordinal - 1));
  return { id: TIER_IDS[rank], rank };
}

// ---------------------------------------------------------------------------
// Colour ramp — 1:1 port of Kotlin core/TierConfig.kt + core/PaletteMath.kt.
// Kotlin stores ARGB ints; TS exposes the numeric ARGB too, plus a CSS hex
// helper for the HTML-based UI.
// ---------------------------------------------------------------------------

interface FamilyStyle {
  hue: number;
  saturation: number;
  lightness: number;
}

const FAMILY_STYLES: Record<string, FamilyStyle> = {
  // MORTAL
  "F": { hue: 214, saturation: 0.20, lightness: 0.48 },
  "E": { hue: 206, saturation: 0.22, lightness: 0.51 },
  "D": { hue: 198, saturation: 0.24, lightness: 0.54 },
  "C": { hue: 188, saturation: 0.26, lightness: 0.57 },
  "B": { hue: 178, saturation: 0.28, lightness: 0.60 },
  "A": { hue: 168, saturation: 0.30, lightness: 0.63 },
  // HEROIC
  "S": { hue: 160, saturation: 0.48, lightness: 0.54 },
  "SS": { hue: 152, saturation: 0.52, lightness: 0.57 },
  "SSS": { hue: 144, saturation: 0.56, lightness: 0.60 },
  // ASCENDANT
  "SSR": { hue: 258, saturation: 0.60, lightness: 0.56 },
  "UR": { hue: 268, saturation: 0.64, lightness: 0.59 },
  "URR": { hue: 274, saturation: 0.66, lightness: 0.62 },
  "EX": { hue: 282, saturation: 0.68, lightness: 0.65 },
  // TRANSCENDENT
  "Transcendent": { hue: 298, saturation: 0.62, lightness: 0.56 },
  "Ethereal": { hue: 308, saturation: 0.64, lightness: 0.59 },
  "Cosmic": { hue: 318, saturation: 0.66, lightness: 0.62 },
  // UNIVERSAL
  "Omni": { hue: 342, saturation: 0.64, lightness: 0.54 },
  "Singularity": { hue: 348, saturation: 0.66, lightness: 0.57 },
  "Continuum": { hue: 354, saturation: 0.68, lightness: 0.60 },
  "Paradox": { hue: 2, saturation: 0.70, lightness: 0.63 },
  // INFINITY
  "Reality": { hue: 42, saturation: 0.88, lightness: 0.50 },
  "Chronos": { hue: 34, saturation: 0.90, lightness: 0.53 },
  "Eternal": { hue: 48, saturation: 0.88, lightness: 0.56 },
  "Absolute": { hue: 26, saturation: 0.86, lightness: 0.59 },
  "Omega": { hue: 56, saturation: 0.80, lightness: 0.62 },
  "Zenith": { hue: 18, saturation: 0.72, lightness: 0.65 },
  "Apotheosis": { hue: 62, saturation: 0.62, lightness: 0.68 },
  "Infinite": { hue: 8, saturation: 0.52, lightness: 0.71 },
};

export const UNKNOWN_COLOR = 0xffa8afbc;
const MIN_CONTRAST_SURFACE_ARGB = 0xff1a1d24;
const UI_CONTRAST = 3.0;
const SUFFIX_LIGHT_STEP = 0.075;
const SUFFIX_CHROMA_EASE = 0.16;
const SUFFIX_HUE_DRIFT = 6.0;
const MAX_LIGHTNESS = 0.94;

function channel(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value * 255)));
}

/** Port of PaletteMath.hslToArgb. */
function hslToArgb(hueDegrees: number, saturation: number, lightness: number): number {
  const h = ((hueDegrees % 360) + 360) % 360;
  const s = Math.max(0, Math.min(1, saturation));
  const l = Math.max(0, Math.min(1, lightness));
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = h / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r1 = 0, g1 = 0, b1 = 0;
  const sector = Math.trunc(hp);
  if (sector === 0) { r1 = c; g1 = x; b1 = 0; }
  else if (sector === 1) { r1 = x; g1 = c; b1 = 0; }
  else if (sector === 2) { r1 = 0; g1 = c; b1 = x; }
  else if (sector === 3) { r1 = 0; g1 = x; b1 = c; }
  else if (sector === 4) { r1 = x; g1 = 0; b1 = c; }
  else { r1 = c; g1 = 0; b1 = x; }
  const m = l - c / 2;
  return ((0xff << 24) | (channel(r1 + m) << 16) | (channel(g1 + m) << 8) | channel(b1 + m)) >>> 0;
}

function luminanceChannel(channelValue: number): number {
  const v = channelValue / 255;
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function relativeLuminance(argb: number): number {
  const r = luminanceChannel((argb >>> 16) & 0xff);
  const g = luminanceChannel((argb >>> 8) & 0xff);
  const b = luminanceChannel(argb & 0xff);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a: number, b: number): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

function buildRamp(): number[] {
  const colors = new Array<number>(TIER_IDS.length);
  const used = new Set<number>();
  let index = 0;
  while (index < TIER_IDS.length) {
    const family = FAMILY_BY_RANK[index];
    let end = index;
    while (end + 1 < TIER_IDS.length && FAMILY_BY_RANK[end + 1] === family) end++;
    const count = end - index + 1;
    const style = FAMILY_STYLES[family];
    const headroom = Math.max(0, MAX_LIGHTNESS - style.lightness);
    const step = Math.min(SUFFIX_LIGHT_STEP, headroom / Math.max(1, count - 1));
    for (let rank = index; rank <= end; rank++) {
      const position = count <= 1 ? 0 : (rank - index) / (count - 1);
      const hue = style.hue + SUFFIX_HUE_DRIFT * position;
      const saturation = Math.max(0, Math.min(1, style.saturation * (1 - SUFFIX_CHROMA_EASE * position)));
      let lightness = style.lightness + step * (rank - index);
      let argb = hslToArgb(hue, saturation, lightness);
      let repairs = 0;
      while ((used.has(argb) || contrastRatio(argb, MIN_CONTRAST_SURFACE_ARGB) < UI_CONTRAST) && repairs < 200) {
        lightness = Math.min(0.99, lightness + 0.004);
        argb = hslToArgb(hue, saturation, lightness);
        repairs++;
      }
      used.add(argb);
      colors[rank] = argb;
    }
    index = end + 1;
  }
  return colors;
}

const COLORS_BY_RANK: number[] = buildRamp();

/** ARGB colour of [id], or UNKNOWN_COLOR. Port of TierConfig.colorOf. */
export function colorOf(id: string): number {
  const rank = rankOf(id);
  return rank === UNKNOWN_RANK ? UNKNOWN_COLOR : COLORS_BY_RANK[rank];
}

/** ARGB colour at a rank, or UNKNOWN_COLOR. Port of TierConfig.colorAt. */
export function colorAt(rank: number): number {
  return rank >= 0 && rank < COLORS_BY_RANK.length ? COLORS_BY_RANK[rank] : UNKNOWN_COLOR;
}

/** ARGB colour for a 1-based tier ordinal. Port of TierConfig.colorForOrdinal. */
export function colorForOrdinal(ordinal: number): number {
  if (ordinal <= 0) return UNKNOWN_COLOR;
  return COLORS_BY_RANK[Math.min(ordinal - 1, COLORS_BY_RANK.length - 1)];
}

/** CSS `#RRGGBB` for a tier id — web-UI convenience over colorOf. */
export function colorHex(id: string): string {
  return "#" + (colorOf(id) & 0xffffff).toString(16).padStart(6, "0");
}
