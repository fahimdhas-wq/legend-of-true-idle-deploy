// core/BeastRankConfig.ts — TS port of Kotlin core/BeastRankConfig.kt
// Single source of truth for the 7-beast-rank rarity ladder (labels + colours).

export const MAX_RANK = 7;

const STYLES: Array<{ label: string; hue: number; saturation: number; lightness: number }> = [
  { label: "Common",     hue: 210.0, saturation: 0.10, lightness: 0.66 },
  { label: "Uncommon",   hue: 146.0, saturation: 0.52, lightness: 0.62 },
  { label: "Rare",       hue: 199.0, saturation: 0.68, lightness: 0.64 },
  { label: "Epic",       hue: 270.0, saturation: 0.60, lightness: 0.68 },
  { label: "Legendary",  hue:  40.0, saturation: 0.86, lightness: 0.62 },
  { label: "Mythical",   hue: 344.0, saturation: 0.72, lightness: 0.66 },
  { label: "Divine",     hue: 214.0, saturation: 0.20, lightness: 0.90 },
];

// HSL -> hex, matching the Kotlin PaletteMath.hslToArgb ramp the UI reads from.
function hslToHex(hue: number, saturation: number, lightness: number): string {
  const h = hue / 360;
  const s = saturation;
  const l = lightness;
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  function hue2rgb(p: number, q: number, t: number): number {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  }
  const r = Math.round(hue2rgb(p, q, h + 1 / 3) * 255);
  const g = Math.round(hue2rgb(p, q, h) * 255);
  const b = Math.round(hue2rgb(p, q, h - 1 / 3) * 255);
  return "#" + [r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("");
}

const COLORS: Array<string> = STYLES.map((s) => hslToHex(s.hue, s.saturation, s.lightness));

export function isKnown(rank: number): boolean {
  return rank >= 1 && rank <= MAX_RANK;
}

export function label(rank: number): string {
  return styleFor(rank).label;
}

export function colorFor(rank: number): string {
  return COLORS[styleIndex(rank)];
}

export function glowFor(rank: number): number {
  const known = isKnown(rank) ? rank : MAX_RANK;
  return 0.25 + 0.75 * ((known - 1) / (MAX_RANK - 1));
}

function styleFor(rank: number): typeof STYLES[0] {
  return STYLES[styleIndex(rank)];
}

function styleIndex(rank: number): number {
  return isKnown(rank) ? rank - 1 : STYLES.length - 1;
}
