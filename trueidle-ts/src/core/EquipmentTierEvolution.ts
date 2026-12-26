/**
 * Pure visual progression rules mapping all 109 canonical tiers onto 6 hardware marks and
 * per-tier energy/trim/hull alloy palettes.
 *
 * Faithful port of `EquipmentTierEvolution.kt`. Kotlin ARGB `Int` values are represented as
 * unsigned 32-bit numbers in TypeScript; all channel arithmetic is explicitly masked.
 */

import * as tierConfig from "./TierConfig";
import {
    VISUAL_PROGRESSION_RANK_ORDER,
    VisualProgressionRank,
} from "./EquipmentVisualTypes";

function visualProgressionRankOrdinal(rank: VisualProgressionRank): number {
    return VISUAL_PROGRESSION_RANK_ORDER.indexOf(rank);
}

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

export const TEMPLATE_ALLOY_DARK = 0xff26303e;
export const TEMPLATE_ALLOY_MID = 0xff4a5c73;
export const TEMPLATE_ALLOY_LIGHT = 0xff849cb8;
export const TEMPLATE_ALLOY_HIGH = 0xffd0e0f0;

export const TEMPLATE_ENERGY_DEEP = 0xff00425c;
export const TEMPLATE_ENERGY_DARK = 0xff007694;
export const TEMPLATE_ENERGY_MID = 0xff00d4ff;
export const TEMPLATE_ENERGY_BRIGHT = 0xffa8f8ff;

export const TEMPLATE_TRIM_DARK = 0xff8c6014;
export const TEMPLATE_TRIM_MID = 0xfff5bc38;
export const TEMPLATE_TRIM_BRIGHT = 0xffffec96;

export const TEMPLATE_SEC_DARK = 0xff7828a0;
export const TEMPLATE_SEC_MID = 0xffc860f5;
export const TEMPLATE_SEC_BRIGHT = 0xfff2c3ff;

const MARK_LABELS: readonly string[] = ["MK-I", "MK-II", "MK-III", "MK-IV", "MK-V", "MK-VI"];

const BRACKET_UPPER_BOUNDS: readonly number[] = [18, 27, 34, 49, 69, 109];

/** Hardware silhouette mark (`1..6`) aligned to the 6 canonical rarity brackets. */
export function stageForTier(ordinal: number): number {
    if (ordinal <= 0) return 1;
    const clamped = Math.max(1, Math.min(tierConfig.size(), ordinal));
    const bracketIndex = BRACKET_UPPER_BOUNDS.findIndex((upper) => clamped <= upper);
    if (bracketIndex < 0) return 1;
    return Math.max(1, Math.min(6, bracketIndex + 1));
}

export function markLabel(ordinal: number): string {
    return MARK_LABELS[stageForTier(ordinal) - 1];
}

/** Sub-grade chevron count (`1..4`) within a family. */
export function chevronCount(ordinal: number): number {
    if (ordinal <= 0) return 0;
    const id = tierConfig.forOrdinal(ordinal).id;
    if (id.endsWith(" EX") || id.endsWith("+++")) return 4;
    if (id.endsWith("++") || id.endsWith("+")) return 3;
    if (id.endsWith("-")) return 1;
    return 2;
}

function mixArgb(c1: number, c2: number, ratio: number): number {
    const t = Math.max(0, Math.min(1, ratio));
    const inv = 1 - t;
    const a = (c1 >>> 24) & 0xff;
    const r = Math.trunc(((c1 >>> 16) & 0xff) * inv + ((c2 >>> 16) & 0xff) * t);
    const g = Math.trunc(((c1 >>> 8) & 0xff) * inv + ((c2 >>> 8) & 0xff) * t);
    const b = Math.trunc((c1 & 0xff) * inv + (c2 & 0xff) * t);
    const clamp = (v: number): number => Math.max(0, Math.min(255, v));
    return (((a << 24) | (clamp(r) << 16) | (clamp(g) << 8) | clamp(b)) >>> 0);
}

export function blendArgb(c1: number, c2: number, ratio: number): number {
    return mixArgb(c1 >>> 0, c2 >>> 0, ratio);
}

export function paletteForTier(ordinal: number): PaletteSpec {
    const clamped = Math.max(1, Math.min(tierConfig.size(), ordinal));
    const stage = stageForTier(clamped);
    const mark = MARK_LABELS[stage - 1];
    const chevrons = chevronCount(clamped);

    const energyMid = tierConfig.colorForOrdinal(clamped) >>> 0;
    const energyDeep = mixArgb(energyMid, 0xff0a1018, 0.68);
    const energyDark = mixArgb(energyMid, 0xff0e1622, 0.42);
    const energyBright = mixArgb(energyMid, 0xffffffff, 0.56);

    const nextTierColor =
        tierConfig.colorForOrdinal(Math.min(clamped + 6, tierConfig.size())) >>> 0;
    const secondaryMid = mixArgb(energyMid, nextTierColor, 0.45);
    const secondaryDark = mixArgb(secondaryMid, 0xff141824, 0.52);
    const secondaryBright = mixArgb(secondaryMid, 0xffffffff, 0.62);

    let trimBase: number;
    let trimShine: number;
    if (clamped <= 3) {
        trimBase = 0xff6b584e;
        trimShine = 0xff9e8778;
    } else if (clamped <= 6) {
        trimBase = 0xff9c6d44;
        trimShine = 0xffdba46c;
    } else if (clamped <= 9) {
        trimBase = 0xff7b90a8;
        trimShine = 0xffd2e4f6;
    } else if (clamped <= 12) {
        trimBase = 0xff687a8e;
        trimShine = 0xffaabed4;
    } else if (clamped <= 15) {
        trimBase = 0xff88a2be;
        trimShine = 0xffddebf8;
    } else if (clamped <= 18) {
        trimBase = 0xff7b93ac;
        trimShine = 0xffd4e4f4;
    } else if (clamped <= 21) {
        trimBase = 0xff4f9a8a;
        trimShine = 0xff9ee8d6;
    } else if (clamped <= 24) {
        trimBase = 0xff4b8cd1;
        trimShine = 0xffa8d6ff;
    } else if (clamped <= 27) {
        trimBase = 0xffb0c6dc;
        trimShine = 0xfff0f8ff;
    } else if (clamped <= 34) {
        trimBase = 0xff8e8ad9;
        trimShine = 0xffd9d8ff;
    } else if (clamped <= 49) {
        trimBase = 0xffa9b7c9;
        trimShine = 0xffeff6ff;
    } else if (clamped <= 69) {
        trimBase = 0xffb83e50;
        trimShine = 0xffff9aa8;
    } else {
        trimBase = 0xffc8dcf0;
        trimShine = 0xffffffff;
    }
    const trimDark = mixArgb(trimBase, 0xff10141c, 0.45);
    const trimMid = trimBase;
    const trimBright = trimShine;

    let alloyTint: number;
    let alloyMix: number;
    if (clamped <= 3) {
        alloyTint = 0xff262a31;
        alloyMix = 0.48;
    } else if (clamped <= 6) {
        alloyTint = 0xff3f5064;
        alloyMix = 0.28;
    } else if (clamped <= 9) {
        alloyTint = 0xff6482a6;
        alloyMix = 0.24;
    } else if (clamped <= 12) {
        alloyTint = 0xff5d7694;
        alloyMix = 0.15;
    } else if (clamped <= 15) {
        alloyTint = 0xffa4bed9;
        alloyMix = 0.22;
    } else if (clamped <= 18) {
        alloyTint = 0xff5b6e84;
        alloyMix = 0.26;
    } else if (clamped <= 21) {
        alloyTint = 0xff4ca884;
        alloyMix = 0.18;
    } else if (clamped <= 24) {
        alloyTint = 0xff4f8cc2;
        alloyMix = 0.24;
    } else if (clamped <= 27) {
        alloyTint = 0xff9ac8e8;
        alloyMix = 0.28;
    } else if (clamped <= 34) {
        alloyTint = mixArgb(energyMid, 0xff6b74b8, 0.42);
        alloyMix = 0.26;
    } else if (clamped <= 49) {
        alloyTint = mixArgb(energyMid, 0xffc6d4ea, 0.48);
        alloyMix = 0.28;
    } else if (clamped <= 69) {
        alloyTint = 0xff24141c;
        alloyMix = 0.48;
    } else {
        alloyTint = mixArgb(energyMid, 0xffdce8f6, 0.52);
        alloyMix = 0.30;
    }

    const rawAlloyDark = mixArgb(TEMPLATE_ALLOY_DARK, alloyTint, alloyMix);
    const rawAlloyMid = mixArgb(TEMPLATE_ALLOY_MID, alloyTint, alloyMix);
    const rawAlloyLight = mixArgb(TEMPLATE_ALLOY_LIGHT, alloyTint, alloyMix * 0.85);
    const rawAlloyHighlight = mixArgb(TEMPLATE_ALLOY_HIGH, alloyTint, alloyMix * 0.65);

    let finish: [number, number, number, number, number, number];
    if (clamped <= 27 && chevrons === 1) {
        finish = [
            mixArgb(rawAlloyDark, 0xff10141c, 0.14),
            mixArgb(rawAlloyMid, 0xff10141c, 0.14),
            mixArgb(rawAlloyLight, 0xff10141c, 0.12),
            mixArgb(rawAlloyHighlight, 0xff10141c, 0.10),
            mixArgb(trimMid, 0xff10141c, 0.12),
            mixArgb(trimBright, 0xff10141c, 0.10),
        ];
    } else if (clamped <= 27 && chevrons >= 3) {
        finish = [
            rawAlloyDark,
            mixArgb(rawAlloyMid, 0xffffffff, 0.06),
            mixArgb(rawAlloyLight, 0xffffffff, 0.10),
            mixArgb(rawAlloyHighlight, 0xffffffff, 0.16),
            mixArgb(trimMid, 0xffffffff, 0.08),
            mixArgb(trimBright, 0xffffffff, 0.16),
        ];
    } else {
        finish = [rawAlloyDark, rawAlloyMid, rawAlloyLight, rawAlloyHighlight, trimMid, trimBright];
    }

    return {
        stage,
        markLabel: mark,
        chevrons,
        alloyDark: finish[0],
        alloyMid: finish[1],
        alloyLight: finish[2],
        alloyHighlight: finish[3],
        energyDeep,
        energyDark,
        energyMid,
        energyBright,
        trimDark,
        trimMid: finish[4],
        trimBright: finish[5],
        secondaryDark,
        secondaryMid,
        secondaryBright,
    };
}

export function effectivePulseStep(
    rank: VisualProgressionRank | null,
    pulseStep: number,
): number {
    return rank !== null && visualProgressionRankOrdinal(rank) >= visualProgressionRankOrdinal(VisualProgressionRank.EPIC)
        ? Math.max(0, Math.min(2, pulseStep))
        : 0;
}

function copyPalette(base: PaletteSpec, overrides: Partial<PaletteSpec>): PaletteSpec {
    return { ...base, ...overrides };
}

export function rankPaletteForTier(
    ordinal: number,
    rank: VisualProgressionRank,
    pulseStep = 0,
): PaletteSpec {
    const base = paletteForTier(ordinal);
    let ranked: PaletteSpec;
    switch (rank) {
        case VisualProgressionRank.BASIC:
            ranked = copyPalette(base, {
                energyDeep: mixArgb(base.energyDeep, base.alloyDark, 0.48),
                energyDark: mixArgb(base.energyDark, base.alloyDark, 0.45),
                energyMid: mixArgb(base.energyMid, base.alloyDark, 0.40),
                energyBright: mixArgb(base.energyBright, base.alloyMid, 0.35),
                trimDark: mixArgb(base.trimDark, base.alloyDark, 0.25),
                trimMid: mixArgb(base.trimMid, base.alloyDark, 0.20),
                secondaryDark: mixArgb(base.secondaryDark, base.alloyDark, 0.45),
                secondaryMid: mixArgb(base.secondaryMid, base.alloyDark, 0.40),
            });
            break;
        case VisualProgressionRank.UNCOMMON:
            ranked = copyPalette(base, {
                energyDeep: mixArgb(base.energyDeep, base.alloyDark, 0.20),
                energyDark: mixArgb(base.energyDark, base.alloyDark, 0.16),
                energyMid: mixArgb(base.energyMid, base.alloyMid, 0.14),
            });
            break;
        case VisualProgressionRank.RARE:
        case VisualProgressionRank.EPIC:
            ranked = base;
            break;
        case VisualProgressionRank.LEGENDARY:
            ranked = copyPalette(base, {
                trimBright: mixArgb(base.trimBright, 0xffffffff, 0.12),
                energyBright: mixArgb(base.energyBright, 0xffffffff, 0.10),
            });
            break;
        case VisualProgressionRank.TRANSCENDENT:
            ranked = copyPalette(base, {
                trimBright: mixArgb(base.trimBright, 0xffffffff, 0.15),
                energyBright: mixArgb(base.energyBright, 0xffffffff, 0.13),
                secondaryBright: mixArgb(base.secondaryBright, 0xffffffff, 0.12),
            });
            break;
        case VisualProgressionRank.MYTHICAL:
            ranked = copyPalette(base, {
                alloyDark: mixArgb(base.alloyDark, 0xff10141c, 0.14),
                trimBright: mixArgb(base.trimBright, 0xffffffff, 0.18),
                energyBright: mixArgb(base.energyBright, 0xffffffff, 0.16),
                secondaryBright: mixArgb(base.secondaryBright, 0xffffffff, 0.16),
            });
            break;
        case VisualProgressionRank.DIVINE:
            ranked = copyPalette(base, {
                trimMid: mixArgb(base.trimMid, 0xffffffff, 0.14),
                trimBright: mixArgb(base.trimBright, 0xffffffff, 0.26),
                energyMid: mixArgb(base.energyMid, 0xffffffff, 0.12),
                energyBright: mixArgb(base.energyBright, 0xffffffff, 0.26),
                secondaryBright: mixArgb(base.secondaryBright, 0xffffffff, 0.22),
            });
            break;
    }
    const activePulse = effectivePulseStep(rank, pulseStep);
    if (activePulse === 0) return ranked;
    const energyBoost = activePulse === 1 ? 0.14 : 0.28;
    const brightBoost = activePulse === 1 ? 0.22 : 0.40;
    const rankOrdinal = visualProgressionRankOrdinal(rank);
    const trimBoost =
        rank === VisualProgressionRank.DIVINE
            ? activePulse === 1
                ? 0.18
                : 0.32
            : rankOrdinal >= visualProgressionRankOrdinal(VisualProgressionRank.LEGENDARY)
                ? activePulse === 1
                    ? 0.10
                    : 0.20
                : 0;
    return copyPalette(ranked, {
        energyMid: mixArgb(ranked.energyMid, 0xffffffff, energyBoost),
        energyBright: mixArgb(ranked.energyBright, 0xffffffff, brightBoost),
        secondaryMid: mixArgb(ranked.secondaryMid, 0xffffffff, energyBoost * 0.85),
        secondaryBright: mixArgb(ranked.secondaryBright, 0xffffffff, brightBoost * 0.85),
        trimBright:
            trimBoost > 0 ? mixArgb(ranked.trimBright, 0xffffffff, trimBoost) : ranked.trimBright,
    });
}

export function nanoPaletteForTier(ordinal: number): PaletteSpec {
    const base = paletteForTier(ordinal);
    const clamped = Math.max(1, Math.min(tierConfig.size(), ordinal));
    let deep: number;
    let dark: number;
    let core: number;
    let hot: number;
    let mix: number;
    if (clamped <= 18) {
        deep = 0xff6b0b14;
        dark = 0xffc21220;
        core = 0xffff2634;
        hot = 0xffffa8b0;
        mix = 0.78;
    } else if (clamped <= 27) {
        deep = 0xff0a4d3c;
        dark = 0xff00a87e;
        core = 0xff00e6a8;
        hot = 0xffb0ffee;
        mix = 0.76;
    } else if (clamped <= 34) {
        deep = 0xff3a1466;
        dark = 0xff7b2cbf;
        core = 0xff9d4edd;
        hot = 0xffe6c8ff;
        mix = 0.74;
    } else if (clamped <= 49) {
        deep = 0xff660e4d;
        dark = 0xffc21896;
        core = 0xffff2ec4;
        hot = 0xffffb8ec;
        mix = 0.72;
    } else if (clamped <= 69) {
        deep = 0xff6b1028;
        dark = 0xffcc1f4b;
        core = 0xffff3b6b;
        hot = 0xffffb8ca;
        mix = 0.72;
    } else {
        deep = 0xff6e4b0a;
        dark = 0xffd99a1a;
        core = 0xffffd166;
        hot = 0xfffff5cc;
        mix = 0.76;
    }
    const energyMid = boostChroma(mixArgb(base.energyMid, core, mix), 1.32);
    const energyDeep = mixArgb(base.energyDeep, deep, mix);
    const energyDark = boostChroma(mixArgb(base.energyDark, dark, mix), 1.22);
    const energyBright = mixArgb(base.energyBright, hot, Math.min(mix + 0.12, 0.88));
    const secondaryMid = boostChroma(mixArgb(base.secondaryMid, core, mix * 0.82), 1.26);
    const secondaryDark = mixArgb(base.secondaryDark, deep, mix * 0.82);
    const secondaryBright = mixArgb(base.secondaryBright, hot, mix * 0.82);
    return copyPalette(base, {
        energyDeep,
        energyDark,
        energyMid,
        energyBright,
        secondaryDark,
        secondaryMid,
        secondaryBright,
    });
}

function boostChroma(argb: number, factor: number): number {
    const value = argb >>> 0;
    const a = value & 0xff000000;
    const r = (value >>> 16) & 0xff;
    const g = (value >>> 8) & 0xff;
    const b = value & 0xff;
    const lum = r * 0.299 + g * 0.587 + b * 0.114;
    const nr = Math.max(0, Math.min(255, Math.trunc(lum + (r - lum) * factor)));
    const ng = Math.max(0, Math.min(255, Math.trunc(lum + (g - lum) * factor)));
    const nb = Math.max(0, Math.min(255, Math.trunc(lum + (b - lum) * factor)));
    return (a | (nr << 16) | (ng << 8) | nb) >>> 0;
}

export function nanoRankPaletteForTier(
    ordinal: number,
    rank: VisualProgressionRank,
    pulseStep = 0,
): PaletteSpec {
    const base = nanoPaletteForTier(ordinal);
    let ranked: PaletteSpec;
    switch (rank) {
        case VisualProgressionRank.BASIC:
            ranked = copyPalette(base, {
                energyDeep: mixArgb(base.energyDeep, 0xff28080c, 0.35),
                energyDark: mixArgb(base.energyDark, 0xff420a12, 0.30),
                energyMid: mixArgb(base.energyMid, 0xff70101a, 0.28),
                energyBright: mixArgb(base.energyBright, 0xffb82430, 0.25),
            });
            break;
        case VisualProgressionRank.UNCOMMON:
            ranked = copyPalette(base, {
                energyDeep: mixArgb(base.energyDeep, 0xff28080c, 0.18),
                energyDark: mixArgb(base.energyDark, 0xff420a12, 0.14),
                energyMid: mixArgb(base.energyMid, base.alloyMid, 0.10),
            });
            break;
        case VisualProgressionRank.RARE:
        case VisualProgressionRank.EPIC:
            ranked = base;
            break;
        case VisualProgressionRank.LEGENDARY:
            ranked = copyPalette(base, {
                trimBright: mixArgb(base.trimBright, 0xffffffff, 0.12),
                energyBright: mixArgb(base.energyBright, 0xffffffff, 0.14),
            });
            break;
        case VisualProgressionRank.TRANSCENDENT:
            ranked = copyPalette(base, {
                trimBright: mixArgb(base.trimBright, 0xffffffff, 0.16),
                energyBright: mixArgb(base.energyBright, 0xffffffff, 0.18),
                secondaryBright: mixArgb(base.secondaryBright, 0xffffffff, 0.15),
            });
            break;
        case VisualProgressionRank.MYTHICAL:
            ranked = copyPalette(base, {
                trimBright: mixArgb(base.trimBright, 0xffffffff, 0.20),
                energyBright: mixArgb(base.energyBright, 0xffffffff, 0.22),
                secondaryBright: mixArgb(base.secondaryBright, 0xffffffff, 0.18),
            });
            break;
        case VisualProgressionRank.DIVINE:
            ranked = copyPalette(base, {
                trimMid: mixArgb(base.trimMid, 0xffffffff, 0.14),
                trimBright: mixArgb(base.trimBright, 0xffffffff, 0.28),
                energyMid: mixArgb(base.energyMid, 0xffffffff, 0.16),
                energyBright: mixArgb(base.energyBright, 0xffffffff, 0.30),
                secondaryBright: mixArgb(base.secondaryBright, 0xffffffff, 0.24),
            });
            break;
    }
    const activePulse = effectivePulseStep(rank, pulseStep);
    if (activePulse === 0) return ranked;
    const energyBoost = activePulse === 1 ? 0.14 : 0.28;
    const brightBoost = activePulse === 1 ? 0.22 : 0.40;
    const rankOrdinal = visualProgressionRankOrdinal(rank);
    const trimBoost =
        rank === VisualProgressionRank.DIVINE
            ? activePulse === 1
                ? 0.18
                : 0.32
            : rankOrdinal >= visualProgressionRankOrdinal(VisualProgressionRank.LEGENDARY)
                ? activePulse === 1
                    ? 0.10
                    : 0.20
                : 0;
    return copyPalette(ranked, {
        energyMid: mixArgb(ranked.energyMid, 0xffffffff, energyBoost),
        energyBright: mixArgb(ranked.energyBright, 0xffffffff, brightBoost),
        secondaryMid: mixArgb(ranked.secondaryMid, 0xffffffff, energyBoost * 0.85),
        secondaryBright: mixArgb(ranked.secondaryBright, 0xffffffff, brightBoost * 0.85),
        trimBright:
            trimBoost > 0 ? mixArgb(ranked.trimBright, 0xffffffff, trimBoost) : ranked.trimBright,
    });
}

/** Exact template colour mapper; non-template pixels are returned untouched. */
export function remapTemplatePixel(argb: number, spec: PaletteSpec): number {
    const value = argb >>> 0;
    if ((value >>> 24) === 0) return 0;
    switch (value) {
        case TEMPLATE_ALLOY_DARK:
            return spec.alloyDark;
        case TEMPLATE_ALLOY_MID:
            return spec.alloyMid;
        case TEMPLATE_ALLOY_LIGHT:
            return spec.alloyLight;
        case TEMPLATE_ALLOY_HIGH:
            return spec.alloyHighlight;
        case TEMPLATE_ENERGY_DEEP:
            return spec.energyDeep;
        case TEMPLATE_ENERGY_DARK:
            return spec.energyDark;
        case TEMPLATE_ENERGY_MID:
            return spec.energyMid;
        case TEMPLATE_ENERGY_BRIGHT:
            return spec.energyBright;
        case TEMPLATE_TRIM_DARK:
            return spec.trimDark;
        case TEMPLATE_TRIM_MID:
            return spec.trimMid;
        case TEMPLATE_TRIM_BRIGHT:
            return spec.trimBright;
        case TEMPLATE_SEC_DARK:
            return spec.secondaryDark;
        case TEMPLATE_SEC_MID:
            return spec.secondaryMid;
        case TEMPLATE_SEC_BRIGHT:
            return spec.secondaryBright;
        default:
            return value;
    }
}
