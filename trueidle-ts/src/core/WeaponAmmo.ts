// WeaponAmmo.ts — mirror of Kotlin core/WeaponAmmo.kt.
// Magazine, reload, and S-rank unlimited-ammunition rules for ranged weapons.

import { rankOf } from "./TierConfig";
import { SLOT_RIFLE, SLOT_SIDEARM, canonicalSlot } from "./ContentCatalog";

/** 1-based ordinal where the S-rank (S-, S, S+, ...) heroic tier band begins. */
export const S_RANK_MIN_ORDINAL = rankOf("S-") + 1;

/** Crisp tactical reload time (seconds) when a pre-S Rifle empties its magazine. */
export const RIFLE_RELOAD_SECONDS = 0.5;

/** True when the 1-based tier ordinal is S- or higher. */
export function isSRankOrHigher(tierOrdinal: number): boolean {
  return tierOrdinal >= S_RANK_MIN_ORDINAL;
}

/** True when the canonical weapon slot at the tier has unlimited ammunition. */
export function hasUnlimitedAmmo(slot: string | null | undefined, tierOrdinal: number): boolean {
  if (!slot) return false;
  const canonical = canonicalSlot(slot);
  if (canonical === SLOT_SIDEARM) return true;
  if (canonical === SLOT_RIFLE) return isSRankOrHigher(tierOrdinal);
  return false;
}

/**
 * Magazine capacity for a slot at a tier, or Number.MAX_SAFE_INTEGER when
 * unlimited (melee, unarmed, sidearm, or S-rank+ rifle). Pre-S rifles hold
 * 24..34 rounds before the 0.50s reload.
 */
export function magazineCapacity(slot: string | null | undefined, tierOrdinal: number): number {
  if (!slot) return Number.MAX_SAFE_INTEGER;
  const canonical = canonicalSlot(slot);
  if (canonical !== SLOT_RIFLE) return Number.MAX_SAFE_INTEGER;
  if (isSRankOrHigher(tierOrdinal)) return Number.MAX_SAFE_INTEGER;
  const maxOrdinal = Math.max(1, S_RANK_MIN_ORDINAL - 1);
  const clamped = Math.max(1, Math.min(maxOrdinal, tierOrdinal));
  return 24 + Math.floor((clamped - 1) / 3) * 2;
}

/** Human-readable weapon ammo affordance, or null for non-ranged slots. */
export function weaponAmmoLine(slot: string | null | undefined, tierOrdinal: number): string | null {
  if (!slot) return null;
  const canonical = canonicalSlot(slot);
  if (canonical !== SLOT_RIFLE && canonical !== SLOT_SIDEARM) return null;
  if (hasUnlimitedAmmo(slot, tierOrdinal)) return "UNLIMITED AMMO";
  return `${magazineCapacity(slot, tierOrdinal)}-RD MAG · ${RIFLE_RELOAD_SECONDS.toFixed(2)}s RELOAD`;
}
