// core/StageRules.ts — shared stage pacing, pack geometry, guardian gating and credit curve
// (mirror of Kotlin core/StageRules.kt).
import { depthOf, tierOf, TOTAL_ENCOUNTERS } from "./StageHierarchy";
/** Sprites drawn in the enemy line on an ordinary encounter. */
export const PACK_SIZE = 5;
/** Kills that clear one encounter. */
export const KILLS_PER_ENCOUNTER = 1;
export function killsRequiredFor(_stageIndex) {
    return KILLS_PER_ENCOUNTER;
}
export function waveKillsFor(_stageIndex) {
    return 0;
}
export function isBossEncounter(stageIndex) {
    return tierOf(stageIndex) !== "ENCOUNTER";
}
export function visiblePackCount(stageIndex, killsInStage, isBoss) {
    if (isBoss)
        return 1;
    const killedInPack = Math.max(0, Math.trunc(killsInStage)) % PACK_SIZE;
    return Math.max(1, Math.min(PACK_SIZE, PACK_SIZE - killedInPack));
}
export function clearedPackOrStage(prevKills, newKills, stageChanged) {
    return stageChanged || newKills > prevKills;
}
export function creditMultiplier(depth) {
    const maxDepth = depthOf(TOTAL_ENCOUNTERS);
    const safe = Math.max(1, Math.min(maxDepth, depth));
    if (safe <= 1)
        return 2.0;
    if (safe <= 2)
        return 2.5;
    return 2.5 * Math.pow(1.155, safe - 2);
}
