/**
 * Pure visual progression rules mapping all 109 canonical tiers onto 6 hardware marks and
 * per-tier energy/trim/hull alloy palettes.
 *
 * Faithful port of `EquipmentTierEvolution.kt`. Kotlin ARGB `Int` values are represented as
 * unsigned 32-bit numbers in TypeScript; all channel arithmetic is explicitly masked.
 */
import { VisualProgressionRank } from "./EquipmentVisualTypes";
export interface PaletteSpec {
    readonly stage: number;
    readonly markLabel: string;
    readonly chevrons: number;
    readonly alloyDark: number;
    readonly alloyMid: number;
    readonly alloyLight: number;
    readonly alloyHighlight: number;
    readonly energyDeep: number;
    readonly energyDark: number;
    readonly energyMid: number;
    readonly energyBright: number;
    readonly trimDark: number;
    readonly trimMid: number;
    readonly trimBright: number;
    readonly secondaryDark: number;
    readonly secondaryMid: number;
    readonly secondaryBright: number;
}
export declare const TEMPLATE_ALLOY_DARK = 4280692798;
export declare const TEMPLATE_ALLOY_MID = 4283063411;
export declare const TEMPLATE_ALLOY_LIGHT = 4286880952;
export declare const TEMPLATE_ALLOY_HIGH = 4291879152;
export declare const TEMPLATE_ENERGY_DEEP = 4278207068;
export declare const TEMPLATE_ENERGY_DARK = 4278220436;
export declare const TEMPLATE_ENERGY_MID = 4278244607;
export declare const TEMPLATE_ENERGY_BRIGHT = 4289263871;
export declare const TEMPLATE_TRIM_DARK = 4287389716;
export declare const TEMPLATE_TRIM_MID = 4294294584;
export declare const TEMPLATE_TRIM_BRIGHT = 4294962326;
export declare const TEMPLATE_SEC_DARK = 4286064800;
export declare const TEMPLATE_SEC_MID = 4291322101;
export declare const TEMPLATE_SEC_BRIGHT = 4294099967;
/** Hardware silhouette mark (`1..6`) aligned to the 6 canonical rarity brackets. */
export declare function stageForTier(ordinal: number): number;
export declare function markLabel(ordinal: number): string;
/** Sub-grade chevron count (`1..4`) within a family. */
export declare function chevronCount(ordinal: number): number;
export declare function blendArgb(c1: number, c2: number, ratio: number): number;
export declare function paletteForTier(ordinal: number): PaletteSpec;
export declare function effectivePulseStep(rank: VisualProgressionRank | null, pulseStep: number): number;
export declare function rankPaletteForTier(ordinal: number, rank: VisualProgressionRank, pulseStep?: number): PaletteSpec;
export declare function nanoPaletteForTier(ordinal: number): PaletteSpec;
export declare function nanoRankPaletteForTier(ordinal: number, rank: VisualProgressionRank, pulseStep?: number): PaletteSpec;
/** Exact template colour mapper; non-template pixels are returned untouched. */
export declare function remapTemplatePixel(argb: number, spec: PaletteSpec): number;
