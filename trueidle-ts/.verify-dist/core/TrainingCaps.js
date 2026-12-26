"use strict";
// core/TrainingCaps.ts — training caps, rank tiers and dojo price table
// (mirror of Kotlin core/TrainingCaps.kt, TrainingTiers.kt and TrainingPrices.kt).
Object.defineProperty(exports, "__esModule", { value: true });
exports.BASE_BY_ID = exports.BAND_STEP = exports.SMALL_STEP = exports.ALL_NODE_IDS = exports.BASIC_STAT_NAMES = exports.MAX_RANK = exports.TIER_NAMES = exports.SPEED_BONUS_CAP = exports.XP_BONUS_CAP = exports.XP_BONUS_PER_LEVEL = exports.XP_MAX_LEVEL = exports.DROP_RATE_MAX_LEVEL = exports.DROP_RATE_MAX = exports.DROP_RATE_BASE = exports.SPEED_MAX_LEVEL = exports.CRIT_MAX_LEVEL = exports.DEFAULT_MAX_LEVEL = exports.LUCK_MAX_LEVEL = exports.LUCK_LEVELS_PER_RANK = exports.STAT_LEVELS_PER_RANK = void 0;
exports.levelsPerRank = levelsPerRank;
exports.maxLevel = maxLevel;
exports.isBasicStat = isBasicStat;
exports.totalLevel = totalLevel;
exports.maxTotalLevel = maxTotalLevel;
exports.totalCap = totalCap;
exports.tierForRank = tierForRank;
exports.displayName = displayName;
exports.nodeName = nodeName;
exports.maxedNodeCount = maxedNodeCount;
exports.isAllMaxed = isAllMaxed;
exports.dropChance = dropChance;
exports.stepFor = stepFor;
exports.baseFor = baseFor;
exports.nextPrice = nextPrice;
exports.bulkCost = bulkCost;
exports.affordableLevels = affordableLevels;
exports.totalMaxCost = totalMaxCost;
const SaturatingMath_1 = require("./SaturatingMath");
/** Levels in one STR/VIT/INT rank. Ten ranks put their final cap at 10,000,000. */
exports.STAT_LEVELS_PER_RANK = 1_000_000;
/** Levels in one Luck rank; 100 per rank x 10 ranks = 1,000 levels = 100% drop chance. */
exports.LUCK_LEVELS_PER_RANK = 100;
exports.LUCK_MAX_LEVEL = 1_000;
exports.DEFAULT_MAX_LEVEL = exports.STAT_LEVELS_PER_RANK;
exports.CRIT_MAX_LEVEL = 200;
exports.SPEED_MAX_LEVEL = 20;
exports.DROP_RATE_BASE = 0.05;
exports.DROP_RATE_MAX = 1.0;
exports.DROP_RATE_MAX_LEVEL = exports.LUCK_MAX_LEVEL;
exports.XP_MAX_LEVEL = 1_000;
exports.XP_BONUS_PER_LEVEL = 0.00001;
exports.XP_BONUS_CAP = 0.01;
exports.SPEED_BONUS_CAP = 1.0;
exports.TIER_NAMES = [
    "Novice", "Apprentice", "Initiate", "Journeyman", "Adept",
    "Veteran", "Expert", "Master", "Grandmaster", "Apex",
];
exports.MAX_RANK = 9;
exports.BASIC_STAT_NAMES = {
    str_bonus: "Strength",
    vit_bonus: "Vitality",
    int_bonus: "Intelligence",
    luck_bonus: "Luck",
};
exports.ALL_NODE_IDS = [
    "str_bonus", "vit_bonus", "int_bonus", "luck_bonus", "shield_bonus",
    "regen_bonus", "speed_bonus", "crit_bonus", "xp_bonus",
];
exports.SMALL_STEP = 2;
exports.BAND_STEP = 3;
exports.BASE_BY_ID = {
    str_bonus: 1, vit_bonus: 1, int_bonus: 1, luck_bonus: 1,
    shield_bonus: 50, crit_bonus: 3000, regen_bonus: 70, speed_bonus: 1000, xp_bonus: 3000,
};
const PRICE_CEILING = Number.MAX_SAFE_INTEGER - 10_000;
function clampInt(value, low, high) {
    return Math.max(low, Math.min(high, Math.trunc(value)));
}
/** Levels in one rank of `id`, or 0 when the node has no rank ladder. */
function levelsPerRank(id) {
    if (id === "str_bonus" || id === "vit_bonus" || id === "int_bonus")
        return exports.STAT_LEVELS_PER_RANK;
    if (id === "luck_bonus")
        return exports.LUCK_LEVELS_PER_RANK;
    return 0;
}
/** Cap of ONE rank for the ranked basics; the flat cap for every unranked node. */
function maxLevel(id) {
    switch (id) {
        case "crit_bonus": return exports.CRIT_MAX_LEVEL;
        case "speed_bonus": return exports.SPEED_MAX_LEVEL;
        case "luck_bonus": return exports.LUCK_LEVELS_PER_RANK;
        case "xp_bonus": return exports.XP_MAX_LEVEL;
        default: return exports.DEFAULT_MAX_LEVEL;
    }
}
function isBasicStat(id) {
    return Object.prototype.hasOwnProperty.call(exports.BASIC_STAT_NAMES, id);
}
/** Total levels bought across every rank of `id`. Never exceeds maxTotalLevel. */
function totalLevel(id, rank, level) {
    const perRank = levelsPerRank(id);
    if (perRank === 0)
        return clampInt(level, 0, maxLevel(id));
    const total = clampInt(rank, 0, exports.MAX_RANK) * perRank + Math.max(0, Math.trunc(level));
    return clampInt(total, 0, maxTotalLevel(id));
}
/** Highest cumulative level `id` can reach. */
function maxTotalLevel(id) {
    const perRank = levelsPerRank(id);
    return perRank === 0 ? maxLevel(id) : perRank * exports.TIER_NAMES.length;
}
function totalCap(id) {
    return maxTotalLevel(id);
}
function tierForRank(rank) {
    return exports.TIER_NAMES[clampInt(rank, 0, exports.MAX_RANK)];
}
function displayName(statName, rank) {
    return `${tierForRank(rank)} ${statName}`;
}
function nodeName(id, rank, fallbackName) {
    const base = exports.BASIC_STAT_NAMES[id];
    return base ? displayName(base, rank) : fallbackName;
}
function maxedNodeCount(training) {
    const byId = new Map(training.nodes.map(n => [n.id, n]));
    return exports.ALL_NODE_IDS.filter(id => byId.get(id)?.maxed === true).length;
}
function isAllMaxed(training) {
    return maxedNodeCount(training) === exports.ALL_NODE_IDS.length;
}
/** Luck drop chance: linear climb from 5% at total level 0 to 100% at level 1,000. */
function dropChance(level) {
    const fraction = clampInt(level, 0, exports.DROP_RATE_MAX_LEVEL) / exports.DROP_RATE_MAX_LEVEL;
    return exports.DROP_RATE_BASE + (exports.DROP_RATE_MAX - exports.DROP_RATE_BASE) * fraction;
}
function stepFor(id) {
    if (id === "regen_bonus" || id === "speed_bonus" || id === "xp_bonus")
        return exports.BAND_STEP;
    return exports.SMALL_STEP;
}
function baseFor(id) {
    return exports.BASE_BY_ID[id] ?? 50;
}
/** Price of the next level for a node at `level` (level -> level + 1). */
function nextPrice(id, level) {
    const next = baseFor(id) + level * stepFor(id);
    return Math.min(next, PRICE_CEILING);
}
/** Gold a run of `count` consecutive levels costs from `level`. */
function bulkCost(id, level, count) {
    if (count <= 0)
        return 0;
    const first = nextPrice(id, level);
    const step = stepFor(id);
    const pairs = count * (count - 1) / 2;
    return (0, SaturatingMath_1.saturatingAdd)((0, SaturatingMath_1.saturatingMultiply)(first, count), (0, SaturatingMath_1.saturatingMultiply)(step, pairs));
}
/** Largest run of levels from `level` that `gold` can pay for, never more than `remaining`. */
function affordableLevels(id, level, remaining, gold) {
    if (remaining <= 0 || gold <= 0)
        return 0;
    let low = 0;
    let high = remaining;
    while (low < high) {
        const mid = low + Math.floor((high - low + 1) / 2);
        if (bulkCost(id, level, mid) <= gold)
            low = mid;
        else
            high = mid - 1;
    }
    return low;
}
/** Exact total Credits required to max all 9 nodes from level 0. */
function totalMaxCost() {
    let total = 0;
    for (const id of exports.ALL_NODE_IDS) {
        total = (0, SaturatingMath_1.saturatingAdd)(total, bulkCost(id, 0, totalCap(id)));
    }
    return total;
}
