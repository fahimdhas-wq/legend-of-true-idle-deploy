import { HeroEquipmentVisualState } from "./StageModels";
import { HeroShowcaseMotion } from "./HeroModularAtlases";
import { HeroWeaponStance } from "./SpriteClip";
import { StageViewport } from "./BattleStageViewport";
export interface HeroCompositeInput {
    visual: HeroEquipmentVisualState;
    stance: HeroWeaponStance;
    motion: HeroShowcaseMotion;
    anim: "IDLE" | "RUN" | "WINDUP" | "SLASH" | "HIT" | "RECOVER";
    animTime: number;
    attackProgress: number;
    hitFlash: number;
    timeSec: number;
    reducedMotion: boolean;
    previewActive: boolean;
}
/** Draw the equipped hero composite. Returns true when the hero sprite was drawn. */
export declare function drawHeroEquippedComposite(ctx: CanvasRenderingContext2D, view: StageViewport, input: HeroCompositeInput): boolean;
/** Draw a small hero bust portrait in a HUD chip position (Kotlin drawHeroPortraitBust usage). */
export declare function drawStageHeroPortrait(ctx: CanvasRenderingContext2D, x: number, y: number, sizePx: number): void;
