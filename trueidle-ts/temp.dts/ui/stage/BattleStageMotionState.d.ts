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
export declare function createHeroMotionState(): HeroMotionState;
export declare function createEnemyMotionState(): EnemyMotionState;
/** Advance the hero's animation clock and decay its hit flash. */
export declare function advanceHeroMotion(state: HeroMotionState, dt: number): void;
/** Advance the enemy's animation clock and decay its hit flash. */
export declare function advanceEnemyMotion(state: EnemyMotionState, dt: number): void;
export declare function setHeroAnim(state: HeroMotionState, anim: HeroAnimMode): void;
export declare function setEnemyAnim(state: EnemyMotionState, anim: EnemyAnimMode): void;
