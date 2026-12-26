// BattleStageMotionSteps.ts — TS port of Kotlin ui/stage/BattleStageMotionSteps.kt.
// Pure stepping helpers for hero/enemy animation transitions on the battle stage.

import { EnemyAnimMode, HeroAnimMode, MonsterVisualResolver, MonsterVisualSpec } from "./StageModels";
import { EnemyMotionState, HeroMotionState, setEnemyAnim, setHeroAnim } from "./BattleStageMotionState";
import { HeroWeaponStance } from "./SpriteClip";
import { HeroStanceClips } from "./SpriteClip";

export function heroAttackIntervalFor(stance: HeroWeaponStance): number {
  switch (stance) {
    case HeroWeaponStance.RIFLE: return 0.78;
    case HeroWeaponStance.MINIGUN: return 0.56;
    case HeroWeaponStance.DAGGER: return 0.92;
    case HeroWeaponStance.UNARMED: return 1.05;
  }
}

export function enemyStrikeIntervalFor(visual: MonsterVisualSpec): number {
  const base = visual.archetype === "SINGULARITY_CORE" || visual.archetype === "CYBER_TITAN" ? 1.9 : 1.65;
  return base / Math.max(0.8, visual.scaleMultiplier);
}

/** Hero attack timeline step. Returns the stage name after stepping. */
export function stepHeroAttackStage(
  stage: "IDLE" | "WINDUP" | "SLASH" | "RECOVER",
  timer: number,
  dt: number,
  hero: HeroMotionState,
): { stage: "IDLE" | "WINDUP" | "SLASH" | "RECOVER"; timer: number; enteredSlash: boolean; finished: boolean } {
  let nextStage = stage;
  let nextTimer = timer + dt;
  let enteredSlash = false;
  let finished = false;
  const advanced = (to: "IDLE" | "WINDUP" | "SLASH" | "RECOVER") => {
    nextStage = to;
    nextTimer = 0;
  };
  if (stage === "WINDUP" && nextTimer >= 0.12) {
    advanced("SLASH");
    enteredSlash = true;
  } else if (stage === "SLASH" && nextTimer >= 0.2) {
    advanced("RECOVER");
  } else if (stage === "RECOVER" && nextTimer >= 0.2) {
    advanced("IDLE");
    finished = true;
  }
  const animMap: Record<string, HeroAnimMode> = {
    IDLE: HeroAnimMode.IDLE,
    WINDUP: HeroAnimMode.WINDUP,
    SLASH: HeroAnimMode.SLASH,
    RECOVER: HeroAnimMode.RECOVER,
  };
  setHeroAnim(hero, animMap[nextStage]);
  if (nextStage === "SLASH") {
    hero.attackProgress = Math.max(0, Math.min(1, nextTimer / 0.2));
  } else {
    hero.attackProgress = 1;
  }
  return { stage: nextStage, timer: nextTimer, enteredSlash, finished };
}

/** Enemy strike timeline step. */
export function stepEnemyStrikeStage(
  stage: "IDLE" | "WINDUP" | "STRIKE",
  timer: number,
  dt: number,
  enemy: EnemyMotionState,
  strikeAnimActive: boolean,
): { stage: "IDLE" | "WINDUP" | "STRIKE"; timer: number; enteredStrike: boolean; finished: boolean } {
  let nextStage = stage;
  let nextTimer = timer + dt;
  let enteredStrike = false;
  let finished = false;
  if (stage === "WINDUP" && nextTimer >= 0.22) {
    nextStage = "STRIKE";
    nextTimer = 0;
    enteredStrike = true;
  } else if (stage === "STRIKE" && nextTimer >= 0.22) {
    nextStage = "IDLE";
    nextTimer = 0;
    finished = true;
  }
  if (!strikeAnimActive) {
    if (nextStage === "WINDUP") setEnemyAnim(enemy, EnemyAnimMode.WINDUP);
    else if (nextStage === "STRIKE") setEnemyAnim(enemy, EnemyAnimMode.STRIKE);
  }
  return { stage: nextStage, timer: nextTimer, enteredStrike, finished };
}

/** Clip frame for the current hero animation state (drives muzzle FX indexing). */
export function heroAttackFrameFor(stance: HeroWeaponStance, anim: HeroAnimMode, animTime: number): number {
  const table = HeroStanceClips.forStance(stance);
  switch (anim) {
    case HeroAnimMode.WINDUP: return table.windup.frameAtTime(animTime);
    case HeroAnimMode.SLASH: return table.attack.frameAtTime(animTime);
    case HeroAnimMode.HIT: return table.hit.frameAtTime(animTime);
    case HeroAnimMode.RECOVER: return table.recover.frameAtTime(animTime);
    case HeroAnimMode.RUN: return table.run.frameAtTime(animTime);
    default: return table.idle.frameAtTime(animTime);
  }
}

export function resolveEnemyVisualFor(name: string, isBoss: boolean): MonsterVisualSpec {
  return MonsterVisualResolver.resolve(name, isBoss);
}
