/** Escape text for safe interpolation into HTML text nodes and attribute values. */
export declare function escapeHtml(value: unknown): string;
/** Escape helper with a more explicit name for attribute values. */
export declare function escapeAttr(value: unknown): string;
/** Reduce a ratio to 0..1; NaN, +/-Infinity and missing values read as 0. */
export declare function clampRatio(value: number): number;
/**
 * Emit `data-*` attributes. Keys are given without the `data-` prefix.
 * `undefined`, `null` and `false` are skipped; `true` renders an empty attribute.
 */
export declare function dataAttrs(attrs: Record<string, string | number | boolean | null | undefined> | undefined): string;
/**
 * Theme custom properties for a component root. The stylesheet consumes these
 * (`var(--sui-...)`) so the palette stays owned by `ui/theme/colors.ts`.
 */
export declare function themeVars(): string;
/**
 * Port of Kotlin `PaletteMath.boostedSaturation`: multiply saturation while
 * keeping hue and lightness (lower-health bars read more urgent).
 * Non-hex inputs are returned unchanged so callers can pass rgba() too.
 */
export declare function boostedSaturation(hex: string, factor: number): string;
/** Kotlin `NumberFormatter.percent` — whole percent, e.g. 0.35 -> "35%". */
export declare function formatPercent(ratio: number): string;
/** Kotlin `NumberFormatter.duration` — compact and zero-padded (e.g. "2h 05m"). */
export declare function formatDuration(seconds: number): string;
/** Fixed-decimal helper; non-finite values become "—". */
export declare function formatFixed(value: number, decimals: number): string;
