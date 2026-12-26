"use strict";
// core/TalentMath.ts — TS port of Kotlin TalentMath + TalentSystem pure maths.
Object.defineProperty(exports, "__esModule", { value: true });
exports.classXpReq = void 0;
exports.rankScale = rankScale;
exports.durationSeconds = durationSeconds;
exports.cooldownSeconds = cooldownSeconds;
exports.upgradeCost = upgradeCost;
exports.totalUpgradeCost = totalUpgradeCost;
exports.strugglePowerMultiplier = strugglePowerMultiplier;
exports.proficiencyRequirement = proficiencyRequirement;
exports.proficiencyRemaining = proficiencyRemaining;
exports.manaCost = manaCost;
exports.tickTimers = tickTimers;
const XpCurves_1 = require("./XpCurves");
Object.defineProperty(exports, "classXpReq", { enumerable: true, get: function () { return XpCurves_1.classXpReq; } });
function rankScale(rank) {
    return 1.0 + 0.1 * (Math.max(1, rank) - 1);
}
function durationSeconds(talent, rank) {
    return talent.durationSeconds * rankScale(rank);
}
function cooldownSeconds(talent, rank) {
    return Math.max(5.0, talent.cooldownSeconds * (1.0 - 0.05 * (Math.max(1, rank) - 1)));
}
/** Talent Points to go from currentRank to the next rank: 1, 1, 2, 3, 5, 6, 8, 10, 12, 14. */
function upgradeCost(currentRank) {
    const rank = Math.max(0, currentRank);
    return Math.max(1, 1 + Math.trunc(Math.pow(rank, 1.5) / 2.0));
}
function totalUpgradeCost(fromRank, toRank) {
    let total = 0;
    for (let rank = fromRank; rank < toRank; rank++)
        total += upgradeCost(rank);
    return total;
}
function strugglePowerMultiplier(rank) {
    return rank <= 0 ? 0.0 : Math.pow(2.0, rank - 1);
}
function proficiencyRequirement(rank) {
    return (0, XpCurves_1.talentProficiency)(rank);
}
function proficiencyRemaining(rank, currentXp) {
    return Math.max(0, proficiencyRequirement(rank) - currentXp);
}
function manaCost(talentId) {
    switch (talentId) {
        case "berserk": return 20.0;
        case "nanite_heal": return 15.0;
        case "support_overclock": return 30.0;
        case "mana_rampage": return 25.0;
        case "aegis_bastion": return 20.0;
        case "arcane_enchant": return 25.0;
        case "phoenix_protocol": return 35.0;
        case "void_pulse": return 35.0;
        default: return 0.0;
    }
}
/** Kotlin TalentSystem.tickTimers: decay duration and cooldown; isActive follows duration. */
function tickTimers(talents, dt) {
    return talents.map(t => {
        if (t.cooldownRemaining <= 0 && t.durationRemaining <= 0 && !t.isActive)
            return t;
        const duration = Math.max(0, t.durationRemaining - dt);
        return {
            ...t,
            cooldownRemaining: Math.max(0, t.cooldownRemaining - dt),
            durationRemaining: duration,
            isActive: duration > 0,
        };
    });
}
