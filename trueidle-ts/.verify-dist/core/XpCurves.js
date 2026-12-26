"use strict";
// XpCurves.ts — XP curves (TS port of Kotlin core/XpCurves.kt)
Object.defineProperty(exports, "__esModule", { value: true });
exports.PROFICIENCY_XP_STEP = exports.PROFICIENCY_XP_BASE = exports.PLAYER_XP_HARDNESS = exports.GATHERING_SKILL_MAX_LEVEL = exports.GATHERING_CLASS_MAX_LEVEL = void 0;
exports.classXp = classXp;
exports.skill = skill;
exports.farmingClassXp = farmingClassXp;
exports.farmingSkillXp = farmingSkillXp;
exports.miningClassXp = miningClassXp;
exports.miningSkillXp = miningSkillXp;
exports.slayer = slayer;
exports.slayerXpReq = slayerXpReq;
exports.player = player;
exports.playerXpReq = playerXpReq;
exports.classXpReq = classXpReq;
exports.proficiency = proficiency;
exports.proficiencyYieldMultiplier = proficiencyYieldMultiplier;
exports.beastLvlXp = beastLvlXp;
exports.minionLvlXp = minionLvlXp;
exports.talentProficiency = talentProficiency;
exports.smithingSkillXp = smithingSkillXp;
exports.herbloreSkillXp = herbloreSkillXp;
exports.GATHERING_CLASS_MAX_LEVEL = 100;
exports.GATHERING_SKILL_MAX_LEVEL = 100;
exports.PLAYER_XP_HARDNESS = 5.0;
exports.PROFICIENCY_XP_BASE = 100.0;
exports.PROFICIENCY_XP_STEP = 1.5;
/** Kotlin classXp: floor(90 * lvl^2.3).coerceAtLeast(100) — no upper level cap. */
function classXp(lvl) {
    const level = Math.max(1, lvl);
    return Math.max(100, Math.floor(90 * Math.pow(level, 2.3)));
}
function skill(lvl) {
    return classXp(lvl);
}
function gatheringRequirement(base, lvl) {
    const level = Math.max(1, Math.min(exports.GATHERING_SKILL_MAX_LEVEL, lvl));
    const requirement = base * Math.pow(level, 2.3) * Math.pow(1.2, level - 1);
    return Number.isFinite(requirement) ? requirement : Number.MAX_VALUE;
}
function farmingClassXp(lvl) {
    return gatheringRequirement(100.0, lvl);
}
function farmingSkillXp(lvl) {
    return farmingClassXp(lvl);
}
function miningClassXp(lvl) {
    return gatheringRequirement(150.0, lvl);
}
function miningSkillXp(lvl) {
    return miningClassXp(lvl);
}
function slayer(lvl) {
    const level = Math.max(1, lvl);
    return Math.max(50, Math.floor(25 * Math.pow(level, 2.3)));
}
function slayerXpReq(lvl) {
    return slayer(lvl);
}
function player(lvl) {
    const level = Math.max(1, lvl);
    return Math.max(500, Math.floor(exports.PLAYER_XP_HARDNESS * (60 * level * level + 40 * level)));
}
function playerXpReq(lvl) {
    return player(lvl);
}
function classXpReq(lvl) {
    return classXp(lvl);
}
/** Item proficiency curve: floor(40*lvl^7 + 10*lvl).coerceAtLeast(50), lvl clamped 1..100. */
function proficiency(lvl) {
    const level = Math.max(1, Math.min(100, lvl));
    return Math.max(50, Math.floor(40 * Math.pow(level, 7) + 10 * level));
}
function proficiencyYieldMultiplier(lvl) {
    const capped = Math.max(1, Math.min(100, lvl));
    return Math.pow(2, capped - 1);
}
/** Beast leveling curve: floor(45*lvl^2.1 + 30*lvl).coerceAtLeast(80), lvl clamped 1..100. */
function beastLvlXp(lvl) {
    const level = Math.max(1, Math.min(100, lvl));
    return Math.max(80, Math.floor(45 * Math.pow(level, 2.1) + 30 * level));
}
/** Minion leveling curve: floor(35*lvl^2 + 20*lvl).coerceAtLeast(50), lvl clamped 1..100. */
function minionLvlXp(lvl) {
    const level = Math.max(1, Math.min(100, lvl));
    return Math.max(50, Math.floor(35 * level * level + 20 * level));
}
/** Struggle talent proficiency: floor(100 * 1.5^rank).coerceAtLeast(100), rank 0..15. */
function talentProficiency(rank) {
    const r = Math.max(0, Math.min(15, rank));
    return Math.max(100, Math.floor(exports.PROFICIENCY_XP_BASE * Math.pow(exports.PROFICIENCY_XP_STEP, r)));
}
// Class XP aliases used by crafting / alchemy (Kotlin calls XpCurves.classXp there).
function smithingSkillXp(lvl) {
    return classXp(lvl);
}
function herbloreSkillXp(lvl) {
    return classXp(lvl);
}
