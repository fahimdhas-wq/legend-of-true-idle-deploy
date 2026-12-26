// XpCurves.ts — XP curves (TS port of Kotlin core/XpCurves.kt)
export const GATHERING_CLASS_MAX_LEVEL = 100;
export const GATHERING_SKILL_MAX_LEVEL = 100;
export const PLAYER_XP_HARDNESS = 5.0;
export const PROFICIENCY_XP_BASE = 100.0;
export const PROFICIENCY_XP_STEP = 1.5;
/** Kotlin classXp: floor(90 * lvl^2.3).coerceAtLeast(100) — no upper level cap. */
export function classXp(lvl) {
    const level = Math.max(1, lvl);
    return Math.max(100, Math.floor(90 * Math.pow(level, 2.3)));
}
export function skill(lvl) {
    return classXp(lvl);
}
function gatheringRequirement(base, lvl) {
    const level = Math.max(1, Math.min(GATHERING_SKILL_MAX_LEVEL, lvl));
    const requirement = base * Math.pow(level, 2.3) * Math.pow(1.2, level - 1);
    return Number.isFinite(requirement) ? requirement : Number.MAX_VALUE;
}
export function farmingClassXp(lvl) {
    return gatheringRequirement(100.0, lvl);
}
export function farmingSkillXp(lvl) {
    return farmingClassXp(lvl);
}
export function miningClassXp(lvl) {
    return gatheringRequirement(150.0, lvl);
}
export function miningSkillXp(lvl) {
    return miningClassXp(lvl);
}
export function slayer(lvl) {
    const level = Math.max(1, lvl);
    return Math.max(50, Math.floor(25 * Math.pow(level, 2.3)));
}
export function slayerXpReq(lvl) {
    return slayer(lvl);
}
export function player(lvl) {
    const level = Math.max(1, lvl);
    return Math.max(500, Math.floor(PLAYER_XP_HARDNESS * (60 * level * level + 40 * level)));
}
export function playerXpReq(lvl) {
    return player(lvl);
}
export function classXpReq(lvl) {
    return classXp(lvl);
}
/** Item proficiency curve: floor(40*lvl^7 + 10*lvl).coerceAtLeast(50), lvl clamped 1..100. */
export function proficiency(lvl) {
    const level = Math.max(1, Math.min(100, lvl));
    return Math.max(50, Math.floor(40 * Math.pow(level, 7) + 10 * level));
}
export function proficiencyYieldMultiplier(lvl) {
    const capped = Math.max(1, Math.min(100, lvl));
    return Math.pow(2, capped - 1);
}
/** Beast leveling curve: floor(45*lvl^2.1 + 30*lvl).coerceAtLeast(80), lvl clamped 1..100. */
export function beastLvlXp(lvl) {
    const level = Math.max(1, Math.min(100, lvl));
    return Math.max(80, Math.floor(45 * Math.pow(level, 2.1) + 30 * level));
}
/** Minion leveling curve: floor(35*lvl^2 + 20*lvl).coerceAtLeast(50), lvl clamped 1..100. */
export function minionLvlXp(lvl) {
    const level = Math.max(1, Math.min(100, lvl));
    return Math.max(50, Math.floor(35 * level * level + 20 * level));
}
/** Struggle talent proficiency: floor(100 * 1.5^rank).coerceAtLeast(100), rank 0..15. */
export function talentProficiency(rank) {
    const r = Math.max(0, Math.min(15, rank));
    return Math.max(100, Math.floor(PROFICIENCY_XP_BASE * Math.pow(PROFICIENCY_XP_STEP, r)));
}
// Class XP aliases used by crafting / alchemy (Kotlin calls XpCurves.classXp there).
export function smithingSkillXp(lvl) {
    return classXp(lvl);
}
export function herbloreSkillXp(lvl) {
    return classXp(lvl);
}
