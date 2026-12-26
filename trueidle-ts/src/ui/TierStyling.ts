// TierStyling.ts — HTML/CSS port of Kotlin ui/TierStyling.kt.
//
// Kotlin keeps one packed ARGB ramp in core/TierConfig and derives the
// highlight/shadow steps with anchored blending. The web port renders those same
// values as CSS colors so forge, gear and beast surfaces cannot drift apart.

import { colorForOrdinal, colorOf, rankOf, size } from "../core/TierConfig";

function red(argb: number): number {
  return (argb >>> 16) & 0xff;
}

function green(argb: number): number {
  return (argb >>> 8) & 0xff;
}

function blue(argb: number): number {
  return argb & 0xff;
}

function alpha(argb: number): number {
  return ((argb >>> 24) & 0xff) / 255;
}

export function argbToCss(argb: number, alphaOverride?: number): string {
  const a = alphaOverride ?? alpha(argb);
  const r = red(argb);
  const g = green(argb);
  const b = blue(argb);
  if (a >= 1) {
    return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).padStart(6, "0");
  }
  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
}

function mixChannel(source: number, target: number, amount: number): number {
  return Math.round(source + (target - source) * amount);
}

/** Kotlin Color.lerp(base, white, 0.34f). */
function highlightArgb(argb: number): number {
  return ((argb & 0xff000000) >>> 0)
    | (mixChannel(red(argb), 255, 0.34) << 16)
    | (mixChannel(green(argb), 255, 0.34) << 8)
    | mixChannel(blue(argb), 255, 0.34);
}

/** Kotlin Color.lerp(base, black, 0.46f). */
function shadowArgb(argb: number): number {
  return ((argb & 0xff000000) >>> 0)
    | (mixChannel(red(argb), 0, 0.46) << 16)
    | (mixChannel(green(argb), 0, 0.46) << 8)
    | mixChannel(blue(argb), 0, 0.46);
}

export const TierColors = {
  colorInt(tier: string): number {
    return colorOf(tier);
  },
  colorIntForOrdinal(ordinal: number): number {
    return colorForOrdinal(ordinal);
  },
  color(tier: string): string {
    return argbToCss(colorOf(tier));
  },
  colorForOrdinal(ordinal: number): string {
    return argbToCss(colorForOrdinal(ordinal));
  },
  fromArgb: argbToCss,
} as const;

export interface TierVisual {
  base: string;
  highlight: string;
  shadow: string;
  emphasis: number;
  glowAlpha: number;
  gradient: readonly string[];
}

export const TierPalette = {
  visualForOrdinal(ordinal: number): TierVisual {
    const argb = colorForOrdinal(ordinal);
    const clamped = Math.max(1, Math.min(ordinal, size()));
    const emphasis = (clamped - 1) / Math.max(1, size() - 1);
    const base = argbToCss(argb);
    const highlight = argbToCss(highlightArgb(argb));
    const shadow = argbToCss(shadowArgb(argb));
    return {
      base,
      highlight,
      shadow,
      emphasis,
      glowAlpha: 0.1 + 0.26 * emphasis,
      gradient: [highlight, base, shadow],
    };
  },
  visualFor(tierId: string): TierVisual {
    return this.visualForOrdinal(rankOf(tierId) + 1);
  },
};
