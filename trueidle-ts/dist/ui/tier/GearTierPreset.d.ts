export interface GearTierVisual {
    base: string;
    emphasis: number;
}
export interface GearTrait {
    keyword: string;
    flavour: string;
}
export declare const GearTierPreset: {
    /** Compose colour for a 1-based gear ordinal; neutral fallback handles tier 0. */
    readonly color: (ordinal: number) => string;
    /** Three-stop visual summary for a 1-based ordinal. */
    readonly visual: (ordinal: number) => GearTierVisual;
    /** Tier trait line derived from the tier id and slot. */
    readonly trait: (ordinal: number, slot: string) => GearTrait;
    /** Aura strength in 0..1: low tiers barely breathe, top tiers glow. */
    readonly auraStrength: (ordinal: number) => number;
    /** Period of the tier's sweeping glint, in seconds. */
    readonly glintPeriodSec: (ordinal: number) => number;
};
