import { HeroAnimMode, MonsterVisualSpec } from "./StageModels";
import { EnemyMotionState, HeroMotionState } from "./BattleStageMotionState";
import { HeroWeaponStance } from "./SpriteClip";
export declare function heroAttackIntervalFor(stance: HeroWeaponStance): number;
export declare function enemyStrikeIntervalFor(visual: MonsterVisualSpec): number;
/** Hero attack timeline step. Returns the stage name after stepping. */
export declare function stepHeroAttackStage(stage: "IDLE" | "WINDUP" | "SLASH" | "RECOVER", timer: number, dt: number, hero: HeroMotionState): {
    stage: "IDLE" | "WINDUP" | "SLASH" | "RECOVER";
    timer: number;
    enteredSlash: boolean;
    finished: boolean;
};
/** Enemy strike timeline step. */
export declare function stepEnemyStrikeStage(stage: "IDLE" | "WINDUP" | "STRIKE", timer: number, dt: number, enemy: EnemyMotionState, strikeAnimActive: boolean): {
    stage: "IDLE" | "WINDUP" | "STRIKE";
    timer: number;
    enteredStrike: boolean;
    finished: boolean;
};
/** Clip frame for the current hero animation state (drives muzzle FX indexing). */
export declare function heroAttackFrameFor(stance: HeroWeaponStance, anim: HeroAnimMode, animTime: number): number;
export declare function resolveEnemyVisualFor(name: string, isBoss: boolean): MonsterVisualSpec;
