import { GameState } from "../../model/GameState";
import { nextActionText, SlayerAutomationAction, SlayerAutomationStatus, statusLabel } from "./slayer/SlayerAutomationControls";
export interface SlayerSlotPlan {
    index: number;
    taskId: string;
    tierRank: number;
    targetRank: number;
    isCompleted: boolean;
    needsReroll: boolean;
    targetMet: boolean;
}
export interface SlayerUiState {
    quickHuntDraft: number | null;
    globalTargetDraft: number | null;
    advancedOpen: boolean;
}
export declare const initialSlayerUiState: SlayerUiState;
export interface SlayerScreenProps {
    state: GameState;
    ui: SlayerUiState;
    /** Engine.slayerAutomationStatus() — the policy decision for the command center. */
    status: SlayerAutomationStatus;
    /** Engine.nextSlayerAutomationAction(0). */
    nextAction: SlayerAutomationAction;
    /** Engine.slotPlans(). */
    plans: SlayerSlotPlan[];
    /** Engine.rerollCostNow(). */
    nextRerollCost: number;
}
export declare function slayerScreenHTML(props: SlayerScreenProps): string;
export { nextActionText, statusLabel };
export type { SlayerAutomationStatus, SlayerAutomationAction };
