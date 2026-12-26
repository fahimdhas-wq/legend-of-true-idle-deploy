"use strict";
// core/EquipmentMerger.ts — TS port of Kotlin core/EquipmentMerger.kt (clean names and dismantle value).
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
exports.cleanName = cleanName;
exports.starMultiplier = starMultiplier;
exports.dismantleUnitValue = dismantleUnitValue;
exports.groupUnequipped = groupUnequipped;
const tierConfig = __importStar(require("./TierConfig"));
const ContentCatalog_1 = require("./ContentCatalog");
const TIER_BRACKET = /^\[T\d+\]\s*/;
const TIER_WORD = /^Tier\s+\d+\s*/;
const DUPLICATE_WORD = /\b([a-zA-Z0-9]+)\s+\1\b/gi;
/** Kotlin EquipmentMerger.cleanName: strips grade prefix, tier bracket/word, duplicate words. */
function cleanName(name, slot = "") {
    let clean = name;
    const prefixCount = Math.min(34, tierConfig.TIER_IDS.length);
    for (let i = 0; i < prefixCount; i++) {
        const id = tierConfig.TIER_IDS[i];
        if (clean.startsWith(`${id} `)) {
            clean = clean.slice(id.length + 1).trim();
            break;
        }
    }
    if (clean.indexOf("[") >= 0)
        clean = clean.replace(TIER_BRACKET, "");
    if (clean.startsWith("Tier"))
        clean = clean.replace(TIER_WORD, "");
    if (clean.length > 0)
        clean = clean.replace(DUPLICATE_WORD, "$1").trim();
    if (clean.trim().length === 0)
        clean = slot.trim().length > 0 ? slot : "Equipment";
    return clean;
}
function starMultiplier(stars) {
    return 1.0 + 0.25 * Math.max(0, stars);
}
/** Kotlin EquipmentMerger.dismantleUnitValue. */
function dismantleUnitValue(item) {
    const base = item.sellValue > 0 ? item.sellValue : item.tier * 35;
    const mult = 1.0 + 0.50 * Math.max(0, item.stars ?? 0);
    return Math.max(10, Math.trunc(base * mult));
}
/** Kotlin EquipmentMerger.groupUnequipped: groups unequipped equipment by cleanName, tier and slot. */
function groupUnequipped(inventory) {
    const unequipped = inventory.filter((item) => !item.isEquipped && (0, ContentCatalog_1.isEquipmentItem)(item));
    const groups = new Map();
    for (const item of unequipped) {
        const cName = cleanName(item.name, item.slot);
        const key = item.stars > 0
            ? `${cName}_${item.tier}_${item.slot}_s${item.stars}`
            : `${cName}_${item.tier}_${item.slot}`;
        const list = groups.get(key);
        if (list === undefined)
            groups.set(key, [item]);
        else
            list.push(item);
    }
    const stacked = [];
    for (const [key, items] of groups) {
        const sample = items[0];
        const cName = cleanName(sample.name, sample.slot);
        const count = items.reduce((total, item) => total + Math.max(1, Math.trunc(item.count)), 0);
        stacked.push({
            key,
            name: cName,
            tier: sample.tier,
            slot: sample.slot,
            stars: sample.stars,
            count,
            sampleItem: sample,
            baseAtk: (0, ContentCatalog_1.baseAttack)(sample),
            baseDef: (0, ContentCatalog_1.baseDefense)(sample),
            baseVit: (0, ContentCatalog_1.baseVit)(sample),
            dismantleUnitValue: dismantleUnitValue(sample),
            canMerge: count >= 3 && sample.tier < tierConfig.size(),
        });
    }
    stacked.sort((a, b) => {
        if (a.tier !== b.tier)
            return b.tier - a.tier;
        if (a.slot < b.slot)
            return -1;
        if (a.slot > b.slot)
            return 1;
        return 0;
    });
    return stacked;
}
