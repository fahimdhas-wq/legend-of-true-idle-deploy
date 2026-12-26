"use strict";
// SlayerMath.ts — Slayer reward scaling and contract economy (mirror of Kotlin core/SlayerMath.kt).
Object.defineProperty(exports, "__esModule", { value: true });
exports.SLOT_INHERIT = exports.REROLL_PITY = exports.MAX_REROLL_CHARGES = exports.MAX_TASKS = exports.REROLL_CHARGES_PER_COMPLETION = exports.KILL_COUNTS = exports.ANY_HOSTILE = exports.LEVELS_PER_BONUS_POINT = void 0;
exports.killCountPool = killCountPool;
exports.matchesTarget = matchesTarget;
exports.bonusPoints = bonusPoints;
exports.bonusGoldPercent = bonusGoldPercent;
exports.scaledPoints = scaledPoints;
exports.scaledGold = scaledGold;
exports.contractXp = contractXp;
exports.diamondCompletionCost = diamondCompletionCost;
exports.rerollGoldCost = rerollGoldCost;
exports.nextRerollCost = nextRerollCost;
exports.nextBonusPointLevel = nextBonusPointLevel;
exports.maxTasksForLevel = maxTasksForLevel;
exports.nextTaskSlotLevel = nextTaskSlotLevel;
exports.maxTierRankForLevel = maxTierRankForLevel;
exports.rollBonusRewards = rollBonusRewards;
exports.tierIdForRank = tierIdForRank;
const TierConfig_1 = require("./TierConfig");
exports.LEVELS_PER_BONUS_POINT = 10;
exports.ANY_HOSTILE = "Any Hostile";
exports.KILL_COUNTS = [5, 7, 11, 25, 50, 111, 333, 777, 1111];
exports.REROLL_CHARGES_PER_COMPLETION = 1;
exports.MAX_TASKS = 10;
/** Kotlin SlayerState.MAX_REROLL_CHARGES — banked free rerolls cap. */
exports.MAX_REROLL_CHARGES = 5;
/** Kotlin SlayerState.REROLL_PITY — rerolls without special spoils before a guaranteed drop. */
exports.REROLL_PITY = 3;
/** Kotlin SlayerAutomationSettings.SLOT_INHERIT — slot uses the global target. */
exports.SLOT_INHERIT = -1;
function killCountPool(tierRank) {
    if (tierRank >= 24)
        return [333, 777, 1111];
    if (tierRank >= 8)
        return [25, 50, 111, 333];
    return [5, 7, 11, 25];
}
function matchesTarget(targetName, monsterName) {
    const target = targetName.trim();
    if (target === "")
        return true;
    if (target.toLowerCase() === exports.ANY_HOSTILE.toLowerCase())
        return true;
    return target.toLowerCase() === monsterName.trim().toLowerCase();
}
function bonusPoints(level) {
    return Math.floor((Math.max(1, level) - 1) / exports.LEVELS_PER_BONUS_POINT);
}
function bonusGoldPercent(level) {
    return (Math.max(1, level) - 1) * 2;
}
function scaledPoints(basePoints, level) {
    return basePoints + bonusPoints(level);
}
function scaledGold(baseGold, level) {
    return Math.trunc(baseGold * (100 + bonusGoldPercent(level)) / 100);
}
function contractXp(tierRank) {
    return Math.trunc(100 * (1.0 + Math.max(0, tierRank) * 0.25));
}
function diamondCompletionCost(tierRank, requiredKills) {
    const raw = 2 + Math.floor(Math.max(0, tierRank) / 3) + Math.floor(Math.max(1, requiredKills) / 25);
    return Math.max(2, Math.min(500, raw));
}
function rerollGoldCost(level, paidStreak) {
    const base = 10.0 + Math.max(1, level) * 2.0;
    const escalated = base * Math.pow(2, Math.max(0, Math.min(6, paidStreak)));
    return Math.max(10, Math.min(5_000_000, Math.trunc(escalated)));
}
function nextRerollCost(level, charges, paidStreak) {
    return charges > 0 ? 0 : rerollGoldCost(level, paidStreak);
}
function nextBonusPointLevel(level) {
    return (bonusPoints(level) + 1) * exports.LEVELS_PER_BONUS_POINT + 1;
}
function maxTasksForLevel(slayerLvl) {
    return Math.max(1, Math.min(exports.MAX_TASKS, slayerLvl));
}
function nextTaskSlotLevel(slayerLvl) {
    return slayerLvl >= exports.MAX_TASKS ? null : Math.max(1, slayerLvl) + 1;
}
function maxTierRankForLevel(slayerLvl) {
    const lvl = Math.max(1, slayerLvl);
    return Math.max(0, Math.min((0, TierConfig_1.size)() - 1, lvl - 1));
}
function rollBonusRewards(tierRank, baseGold, random = Math.random, force = false) {
    if (tierRank < 8)
        return { diamonds: 0, faith: 0, bones: 0, extraGold: 0 };
    const diff = tierRank - 7;
    let diamonds = 0;
    let faith = 0;
    let bones = 0;
    let extraGold = 0;
    const roll = Math.floor(random() * 4);
    if (roll === 0) {
        diamonds = Math.max(1, diff * 2);
        if (tierRank >= 16)
            extraGold = Math.trunc(baseGold * 0.4);
    }
    else if (roll === 1) {
        faith = Math.max(10, diff * 25);
        if (tierRank >= 16)
            diamonds = Math.max(1, diff);
    }
    else if (roll === 2) {
        bones = Math.max(10, diff * 20);
        if (tierRank >= 16)
            diamonds = Math.max(1, diff);
    }
    else {
        extraGold = Math.trunc(baseGold * 0.5 * (1.0 + diff * 0.05));
        diamonds = Math.max(1, diff);
    }
    if (tierRank >= 25) {
        diamonds = Math.max(diamonds, diff * 3);
        faith = Math.max(faith, diff * 30);
        bones = Math.max(bones, diff * 25);
    }
    if (force) {
        diamonds = Math.max(diamonds, diff * 3 + 2);
        faith = Math.max(faith, diff * 25);
        bones = Math.max(bones, diff * 20);
    }
    return { diamonds, faith, bones, extraGold };
}
function tierIdForRank(tierRank) {
    return (0, TierConfig_1.idAt)(tierRank) ?? "F-";
}
