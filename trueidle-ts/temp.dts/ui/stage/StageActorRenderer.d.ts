import { MonsterVisualSpec } from "./StageModels";
import { StageViewport } from "./BattleStageViewport";
import { HeroCompositeInput } from "./StageHeroLayerRenderer";
export interface EnemyRenderState {
    visual: MonsterVisualSpec;
    anim: "SPAWN" | "IDLE" | "WINDUP" | "HIT" | "STRIKE" | "DEATH";
    animTime: number;
    hpFraction: number;
    hitFlash: number;
    name: string;
    isBoss: boolean;
    level: number;
    timeSec: number;
    reducedMotion: boolean;
    visible: boolean;
}
export interface StageActorsInput {
    hero: HeroCompositeInput;
    enemy: EnemyRenderState;
}
/** Kotlin drawStageActors: draws enemy then hero composite. */
export declare function drawStageActors(ctx: CanvasRenderingContext2D, view: StageViewport, input: StageActorsInput): void;
