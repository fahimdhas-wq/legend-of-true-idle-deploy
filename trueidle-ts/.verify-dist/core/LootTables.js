"use strict";
// core/LootTables.ts — TS port of Kotlin core/LootTables.kt.
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.tierOf = exports.floorOf = exports.TOTAL_ENCOUNTERS = exports.ENCOUNTERS_PER_FLOOR = exports.EQUIPMENT_DROP_SHARE = void 0;
exports.baseEquipmentTierForFloor = baseEquipmentTierForFloor;
exports.rollEquipmentTier = rollEquipmentTier;
exports.materialBandIndex = materialBandIndex;
exports.oreForFloor = oreForFloor;
exports.herbForFloor = herbForFloor;
exports.bossBonusMaterialCount = bossBonusMaterialCount;
exports.createEquipmentItem = createEquipmentItem;
const StageHierarchy_1 = require("./StageHierarchy");
Object.defineProperty(exports, "ENCOUNTERS_PER_FLOOR", { enumerable: true, get: function () { return StageHierarchy_1.ENCOUNTERS_PER_FLOOR; } });
Object.defineProperty(exports, "TOTAL_ENCOUNTERS", { enumerable: true, get: function () { return StageHierarchy_1.TOTAL_ENCOUNTERS; } });
Object.defineProperty(exports, "floorOf", { enumerable: true, get: function () { return StageHierarchy_1.floorOf; } });
Object.defineProperty(exports, "tierOf", { enumerable: true, get: function () { return StageHierarchy_1.tierOf; } });
const tierConfig = __importStar(require("./TierConfig"));
const ContentCatalog_1 = require("./ContentCatalog");
const ForgingCatalog_1 = require("./ForgingCatalog");
const Defaults_1 = require("../engine/Defaults");
exports.EQUIPMENT_DROP_SHARE = 0.35;
/** Maps floor 1..100 across the canonical equipment tiers 1..size. */
function baseEquipmentTierForFloor(floor) {
    const clamped = Math.max(1, Math.min(StageHierarchy_1.FLOORS, floor));
    const size = tierConfig.size();
    const tier = Math.trunc(((clamped - 1) / (StageHierarchy_1.FLOORS - 1)) * (size - 1)) + 1;
    return Math.max(1, Math.min(size, tier));
}
/** Rolls an equipment tier for floor and stage tier: ENCOUNTER / ZONE_BOSS / SECTOR_GUARDIAN / FLOOR_GUARDIAN. */
function rollEquipmentTier(floor, stageTier = "ENCOUNTER", rng = Math.random) {
    const base = baseEquipmentTierForFloor(floor);
    let delta = 0;
    if (stageTier === "ENCOUNTER") {
        const roll = rng();
        if (roll < 0.20)
            delta = 1;
        else if (roll < 0.30 && floor > 1)
            delta = -1;
    }
    else if (stageTier === "ZONE_BOSS") {
        delta = rng() < 0.25 ? 2 : 1;
    }
    else if (stageTier === "SECTOR_GUARDIAN") {
        delta = rng() < 0.25 ? 3 : 2;
    }
    else if (stageTier === "FLOOR_GUARDIAN") {
        delta = rng() < 0.25 ? 4 : 3;
    }
    return Math.max(1, Math.min(tierConfig.size(), base + delta));
}
/** Exact 0..19 band index mapping floors 1..100 (5 floors per band) onto the 20 ores/herbs. */
function materialBandIndex(floor) {
    const clamped = Math.max(1, Math.min(StageHierarchy_1.FLOORS, floor));
    return Math.max(0, Math.min(ForgingCatalog_1.ORES.length - 1, Math.floor((clamped - 1) / 5)));
}
function pickBandWithVariance(base, maxIndex, rng) {
    if (!rng)
        return Math.max(0, Math.min(maxIndex, base));
    const r = rng();
    let shifted = base;
    if (r < 0.10 && base > 0)
        shifted = base - 1;
    else if (r >= 0.90 && base < maxIndex)
        shifted = base + 1;
    return Math.max(0, Math.min(maxIndex, shifted));
}
function oreForFloor(floor, rng) {
    const idx = pickBandWithVariance(materialBandIndex(floor), ForgingCatalog_1.ORES.length - 1, rng);
    return ForgingCatalog_1.ORES[idx];
}
function herbForFloor(floor, rng) {
    const idx = pickBandWithVariance(materialBandIndex(floor), Defaults_1.HERBS.length - 1, rng);
    return Defaults_1.HERBS[idx];
}
/** Bonus ore and herb count awarded on guardian defeats. */
function bossBonusMaterialCount(stageTier) {
    switch (stageTier) {
        case "ZONE_BOSS": return 1;
        case "SECTOR_GUARDIAN": return 2;
        case "FLOOR_GUARDIAN": return 3;
        default: return 0;
    }
}
/** Canonical stats, value and catalogue display name for a dropped or recovered equipment item. */
function createEquipmentItem(id, slot, tier, count = 1) {
    const clampedTier = Math.max(1, Math.min(tierConfig.size(), tier));
    const canonical = (0, ContentCatalog_1.canonicalSlot)(slot);
    const isWep = (0, ContentCatalog_1.isWeapon)(canonical);
    const atk = isWep ? clampedTier * 12 : 0;
    const def = !isWep ? clampedTier * 8 : 0;
    const vit = !isWep ? clampedTier * 4 : 0;
    const name = (0, ContentCatalog_1.canonicalNameFor)(canonical, clampedTier);
    const statDesc = isWep
        ? `+${Math.trunc(atk)} ATK`
        : `+${Math.trunc(def)} DEF, +${Math.trunc(vit)} VIT`;
    return {
        id, name, category: "Equipment", count: Math.max(1, count), tier: clampedTier,
        slot: canonical, statDesc, sellValue: clampedTier * 35, isEquipped: false,
        atk, def, vit, stars: 0,
    };
}
