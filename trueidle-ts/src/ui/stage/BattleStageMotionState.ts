// BattleStageMotionState.ts — TS port of Kotlin ui/stage/BattleStageMotionState.kt.
// Per-actor animation state (mode, elapsed time, flashes, attack progress).

import { EnemyAnimMode, HeroAnimMode } from "./StageModels";

export interface HeroMotionState {
  anim: HeroAnimMode;
  animTime: number;
  hitFlash: number;
  attackProgress: number;
}

export interface EnemyMotionState {
  anim: EnemyAnimMode;
  animTime: number;
  hitFlash: number;
}

export function createHeroMotionState(): HeroMotionState {
  return { anim: HeroAnimMode.IDLE, animTime: 0, hitFlash: 0, attackProgress: 1 };
}

export function createEnemyMotionState(): EnemyMotionState {
  return { anim: EnemyAnimMode.IDLE, animTime: 0, hitFlash: 0 };
}

/** Advance the hero's animation clock and decay its hit flash. */
export function advanceHeroMotion(state: HeroMotionState, dt: number): void {
  state.animTime += dt;
  state.hitFlash = Math.max(0, state.hitFlash - dt * 4.2);
}

/** Advance the enemy's animation clock and decay its hit flash. */
export function advanceEnemyMotion(state: EnemyMotionState, dt: number): void {
  state.animTime += dt;
  state.hitFlash = Math.max(0, state.hitFlash - dt * 5.0);
}

export function setHeroAnim(state: HeroMotionState, anim: HeroAnimMode): void {
  if (state.anim === anim) return;
  state.anim = anim;
  state.animTime = 0;
}

export function setEnemyAnim(state: EnemyMotionState, anim: EnemyAnimMode): void {
  if (state.anim === anim) return;
  state.anim = anim;
  state.animTime = 0;
}
