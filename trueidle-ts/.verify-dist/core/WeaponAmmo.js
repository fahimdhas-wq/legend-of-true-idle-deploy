"use strict";
// WeaponAmmo.ts — mirror of Kotlin core/WeaponAmmo.kt.
// Magazine, reload, and S-rank unlimited-ammunition rules for ranged weapons.
Object.defineProperty(exports, "__esModule", { value: true });
exports.RIFLE_RELOAD_SECONDS = exports.S_RANK_MIN_ORDINAL = void 0;
exports.isSRankOrHigher = isSRankOrHigher;
exports.hasUnlimitedAmmo = hasUnlimitedAmmo;
exports.magazineCapacity = magazineCapacity;
exports.weaponAmmoLine = weaponAmmoLine;
const TierConfig_1 = require("./TierConfig");
const ContentCatalog_1 = require("./ContentCatalog");
/** 1-based ordinal where the S-rank (S-, S, S+, ...) heroic tier band begins. */
exports.S_RANK_MIN_ORDINAL = (0, TierConfig_1.rankOf)("S-") + 1;
/** Crisp tactical reload time (seconds) when a pre-S Rifle empties its magazine. */
exports.RIFLE_RELOAD_SECONDS = 0.5;
/** True when the 1-based tier ordinal is S- or higher. */
function isSRankOrHigher(tierOrdinal) {
    return tierOrdinal >= exports.S_RANK_MIN_ORDINAL;
}
/** True when the canonical weapon slot at the tier has unlimited ammunition. */
function hasUnlimitedAmmo(slot, tierOrdinal) {
    if (!slot)
        return false;
    const canonical = (0, ContentCatalog_1.canonicalSlot)(slot);
    if (canonical === ContentCatalog_1.SLOT_SIDEARM)
        return true;
    if (canonical === ContentCatalog_1.SLOT_RIFLE)
        return isSRankOrHigher(tierOrdinal);
    return false;
}
/**
 * Magazine capacity for a slot at a tier, or Number.MAX_SAFE_INTEGER when
 * unlimited (melee, unarmed, sidearm, or S-rank+ rifle). Pre-S rifles hold
 * 24..34 rounds before the 0.50s reload.
 */
function magazineCapacity(slot, tierOrdinal) {
    if (!slot)
        return Number.MAX_SAFE_INTEGER;
    const canonical = (0, ContentCatalog_1.canonicalSlot)(slot);
    if (canonical !== ContentCatalog_1.SLOT_RIFLE)
        return Number.MAX_SAFE_INTEGER;
    if (isSRankOrHigher(tierOrdinal))
        return Number.MAX_SAFE_INTEGER;
    const maxOrdinal = Math.max(1, exports.S_RANK_MIN_ORDINAL - 1);
    const clamped = Math.max(1, Math.min(maxOrdinal, tierOrdinal));
    return 24 + Math.floor((clamped - 1) / 3) * 2;
}
/** Human-readable weapon ammo affordance, or null for non-ranged slots. */
function weaponAmmoLine(slot, tierOrdinal) {
    if (!slot)
        return null;
    const canonical = (0, ContentCatalog_1.canonicalSlot)(slot);
    if (canonical !== ContentCatalog_1.SLOT_RIFLE && canonical !== ContentCatalog_1.SLOT_SIDEARM)
        return null;
    if (hasUnlimitedAmmo(slot, tierOrdinal))
        return "UNLIMITED AMMO";
    return `${magazineCapacity(slot, tierOrdinal)}-RD MAG · ${exports.RIFLE_RELOAD_SECONDS.toFixed(2)}s RELOAD`;
}
