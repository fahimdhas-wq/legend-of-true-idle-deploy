// GearTierPreset.ts — TS port of Kotlin ui/tier/GearTierPreset.kt.
// Arsenal-only presentation of forge gear tiers: colour, aura strength, glint period and trait.
import { colorForOrdinal, displayName, forOrdinal, size } from "../../core/TierConfig";

export interface GearTierVisual {
  base: string;
  emphasis: number;
}

export interface GearTrait {
  keyword: string;
  flavour: string;
}

const HEX = (argb: number): string => "#" + (argb & 0xffffff).toString(16).padStart(6, "0");

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export const GearTierPreset = {
  /** Compose colour for a 1-based gear ordinal; neutral fallback handles tier 0. */
  color(ordinal: number): string {
    return HEX(colorForOrdinal(ordinal));
  },

  /** Three-stop visual summary for a 1-based ordinal. */
  visual(ordinal: number): GearTierVisual {
    const max = Math.max(1, size() - 1);
    const emphasis = clamp01(ordinal / max);
    return { base: GearTierPreset.color(ordinal), emphasis };
  },

  /** Tier trait line derived from the tier id and slot. */
  trait(ordinal: number, slot: string): GearTrait {
    const info = forOrdinal(ordinal);
    const name = displayName(info.id);
    return {
      keyword: name.toUpperCase(),
      flavour: `${name} ${slot.toLowerCase()} grade gear.`,
    };
  },

  /** Aura strength in 0..1: low tiers barely breathe, top tiers glow. */
  auraStrength(ordinal: number): number {
    return 0.25 + 0.75 * GearTierPreset.visual(ordinal).emphasis;
  },

  /** Period of the tier's sweeping glint, in seconds. */
  glintPeriodSec(ordinal: number): number {
    return 3.6 - 1.4 * GearTierPreset.visual(ordinal).emphasis;
  },
} as const;
