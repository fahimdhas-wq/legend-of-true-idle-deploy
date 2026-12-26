import { GameState } from "../../model/GameState";
import { HeroAnimMode, EnemyAnimMode } from "./StageModels";
/** HTML canvas markup embedded in the combat tab. */
export declare function battleStageCanvasHTML(options?: {
    heightPx?: number;
}): string;
/** Draw one frame of the live battle stage on the given canvas. */
export declare function renderBattleStageCanvas(canvas: HTMLCanvasElement, state: GameState): void;
/** Bind tap/click on the stage canvas to trigger the attack preview animation. */
export declare function bindBattleStageCanvas(canvas: HTMLCanvasElement): void;
/** Reset the singleton runtime (tests / hot reload). */
export declare function resetBattleStageRuntime(): void;
export { HeroAnimMode, EnemyAnimMode };
