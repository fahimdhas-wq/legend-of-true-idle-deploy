import { LootDropKind, MonsterVisualSpec, SkillVfxKind, rgba } from "./StageModels";
import { StageFxStore } from "./StageFxRenderer";
import { HeroWeaponStance } from "./SpriteClip";
/** Advance every fx pool and drop expired entries. */
export declare function stepStageFx(fx: StageFxStore, dt: number): void;
export declare function spawnSlashFx(fx: StageFxStore, xNorm: number, yNorm: number, color: string, finisher: boolean, angleDeg?: number): void;
export declare function spawnBeamFx(fx: StageFxStore, sx: number, sy: number, ex: number, ey: number, color: string, thicknessPx?: number): void;
export declare function spawnBoltFx(fx: StageFxStore, sx: number, sy: number, tx: number, ty: number, color: string, warmCore?: boolean): void;
export declare function spawnRingFx(fx: StageFxStore, xNorm: number, yNorm: number, color: string, maxRadiusPx?: number, duration?: number): void;
export declare function spawnSparkBurst(fx: StageFxStore, cx: number, cy: number, count: number, color: string, options?: {
    speed?: number;
    sizePx?: number;
    reducedMotion?: boolean;
}): void;
export declare function spawnPopupFx(fx: StageFxStore, text: string, xNorm: number, yNorm: number, color: string, options?: {
    isCrit?: boolean;
    isIncoming?: boolean;
    scale?: number;
}): void;
export declare function spawnTalentFx(fx: StageFxStore, kind: SkillVfxKind, heroXNorm: number, heroYNorm: number, enemyXNorm: number, enemyYNorm: number): void;
export declare function spawnLootDropFx(fx: StageFxStore, kind: LootDropKind, xNorm: number, yNorm: number): void;
export declare function spawnEnemyDeathFx(fx: StageFxStore, visual: MonsterVisualSpec, isBoss: boolean, enemyXNorm: number, enemyGroundYNorm: number): void;
/** Spawn the hero's basic-attack visual for the current weapon stance. */
export declare function spawnHeroBasicAttackFx(fx: StageFxStore, stance: HeroWeaponStance, heroXNorm: number, heroYNorm: number, enemyXNorm: number, enemyYNorm: number, isCrit: boolean, color?: string): void;
export declare const fxAlpha: typeof rgba;
