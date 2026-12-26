export declare const TIER_IDS: readonly string[];
export declare const UNKNOWN_RANK = -1;
export declare const UNKNOWN_DISPLAY_NAME = "UNRANKED";
export interface TierBracket {
    readonly name: string;
    readonly startOrdinal: number;
    readonly endOrdinal: number;
}
/** Brackets in ascending order, with 1-based ordinals. Mirrors Kotlin TierConfig.BRACKETS. */
export declare const BRACKETS: readonly TierBracket[];
/** Every rarity family in ascending order, without duplicates. */
export declare const families: readonly string[];
export declare function size(): number;
/** Bracket containing a 0-based rank, or null. Mirrors Kotlin TierConfig.bracketOf(rank). */
export declare function bracketOf(rank: number): TierBracket | null;
/** Rarity family for a 1-based ordinal, or null when out of range. */
export declare function familyOf(ordinal: number): string | null;
export declare function displayName(id: string): string;
export declare function rankOf(id: string): number;
export declare function idAt(rank: number): string | null;
export declare function contains(id: string): boolean;
export declare function forOrdinal(ordinal: number): {
    id: string;
    rank: number;
};
export declare const UNKNOWN_COLOR = 4289245116;
/** ARGB colour of [id], or UNKNOWN_COLOR. Port of TierConfig.colorOf. */
export declare function colorOf(id: string): number;
/** ARGB colour at a rank, or UNKNOWN_COLOR. Port of TierConfig.colorAt. */
export declare function colorAt(rank: number): number;
/** ARGB colour for a 1-based tier ordinal. Port of TierConfig.colorForOrdinal. */
export declare function colorForOrdinal(ordinal: number): number;
/** CSS `#RRGGBB` for a tier id — web-UI convenience over colorOf. */
export declare function colorHex(id: string): string;
