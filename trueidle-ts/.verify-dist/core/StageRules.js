"use strict";
// core/StageRules.ts — shared stage pacing, pack geometry, guardian gating and credit curve
// (mirror of Kotlin core/StageRules.kt).
Object.defineProperty(exports, "__esModule", { value: true });
exports.KILLS_PER_ENCOUNTER = exports.PACK_SIZE = void 0;
exports.killsRequiredFor = killsRequiredFor;
exports.waveKillsFor = waveKillsFor;
exports.isBossEncounter = isBossEncounter;
exports.visiblePackCount = visiblePackCount;
exports.clearedPackOrStage = clearedPackOrStage;
exports.creditMultiplier = creditMultiplier;
const StageHierarchy_1 = require("./StageHierarchy");
/** Sprites drawn in the enemy line on an ordinary encounter. */
exports.PACK_SIZE = 5;
/** Kills that clear one encounter. */
exports.KILLS_PER_ENCOUNTER = 1;
function killsRequiredFor(_stageIndex) {
    return exports.KILLS_PER_ENCOUNTER;
}
function waveKillsFor(_stageIndex) {
    return 0;
}
function isBossEncounter(stageIndex) {
    return (0, StageHierarchy_1.tierOf)(stageIndex) !== "ENCOUNTER";
}
function visiblePackCount(stageIndex, killsInStage, isBoss) {
    if (isBoss)
        return 1;
    const killedInPack = Math.max(0, Math.trunc(killsInStage)) % exports.PACK_SIZE;
    return Math.max(1, Math.min(exports.PACK_SIZE, exports.PACK_SIZE - killedInPack));
}
function clearedPackOrStage(prevKills, newKills, stageChanged) {
    return stageChanged || newKills > prevKills;
}
function creditMultiplier(depth) {
    const maxDepth = (0, StageHierarchy_1.depthOf)(StageHierarchy_1.TOTAL_ENCOUNTERS);
    const safe = Math.max(1, Math.min(maxDepth, depth));
    if (safe <= 1)
        return 2.0;
    if (safe <= 2)
        return 2.5;
    return 2.5 * Math.pow(1.155, safe - 2);
}
