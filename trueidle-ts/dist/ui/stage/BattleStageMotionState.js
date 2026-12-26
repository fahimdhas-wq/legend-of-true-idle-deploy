// BattleStageMotionState.ts — TS port of Kotlin ui/stage/BattleStageMotionState.kt.
// Per-actor animation state (mode, elapsed time, flashes, attack progress).
import { EnemyAnimMode, HeroAnimMode } from "./StageModels";
export function createHeroMotionState() {
    return { anim: HeroAnimMode.IDLE, animTime: 0, hitFlash: 0, attackProgress: 1 };
}
export function createEnemyMotionState() {
    return { anim: EnemyAnimMode.IDLE, animTime: 0, hitFlash: 0 };
}
/** Advance the hero's animation clock and decay its hit flash. */
export function advanceHeroMotion(state, dt) {
    state.animTime += dt;
    state.hitFlash = Math.max(0, state.hitFlash - dt * 4.2);
}
/** Advance the enemy's animation clock and decay its hit flash. */
export function advanceEnemyMotion(state, dt) {
    state.animTime += dt;
    state.hitFlash = Math.max(0, state.hitFlash - dt * 5.0);
}
export function setHeroAnim(state, anim) {
    if (state.anim === anim)
        return;
    state.anim = anim;
    state.animTime = 0;
}
export function setEnemyAnim(state, anim) {
    if (state.anim === anim)
        return;
    state.anim = anim;
    state.animTime = 0;
}
