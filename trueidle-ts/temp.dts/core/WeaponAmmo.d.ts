/** 1-based ordinal where the S-rank (S-, S, S+, ...) heroic tier band begins. */
export declare const S_RANK_MIN_ORDINAL: number;
/** Crisp tactical reload time (seconds) when a pre-S Rifle empties its magazine. */
export declare const RIFLE_RELOAD_SECONDS = 0.5;
/** True when the 1-based tier ordinal is S- or higher. */
export declare function isSRankOrHigher(tierOrdinal: number): boolean;
/** True when the canonical weapon slot at the tier has unlimited ammunition. */
export declare function hasUnlimitedAmmo(slot: string | null | undefined, tierOrdinal: number): boolean;
/**
 * Magazine capacity for a slot at a tier, or Number.MAX_SAFE_INTEGER when
 * unlimited (melee, unarmed, sidearm, or S-rank+ rifle). Pre-S rifles hold
 * 24..34 rounds before the 0.50s reload.
 */
export declare function magazineCapacity(slot: string | null | undefined, tierOrdinal: number): number;
/** Human-readable weapon ammo affordance, or null for non-ranged slots. */
export declare function weaponAmmoLine(slot: string | null | undefined, tierOrdinal: number): string | null;
