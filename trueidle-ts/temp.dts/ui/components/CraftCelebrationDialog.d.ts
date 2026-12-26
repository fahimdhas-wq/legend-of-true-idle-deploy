import type { CraftCelebration } from "../../model/GameState";
import "./components.css";
export declare const CRAFT_CELEBRATION_WRAP_CLASS = "craft-celebration-wrap sui-root";
export declare const CRAFT_CELEBRATION_CLASS = "craft-celebration";
export interface CraftCelebrationDialogProps {
    celebration: CraftCelebration;
    /** Seconds shown in "Auto-closing in Xs..."; defaults to 5. */
    secondsLeft?: number;
    /** 0..1 countdown bar fill; defaults to 1. */
    progress?: number;
    reducedMotion?: boolean;
    className?: string;
    testId?: string;
}
export declare function craftCelebrationDialogHTML(props: CraftCelebrationDialogProps): string;
