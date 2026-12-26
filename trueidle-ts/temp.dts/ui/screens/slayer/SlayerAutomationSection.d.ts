import { SlayerState } from "../../../model/GameState";
import { SlayerAutomationAction, SlayerAutomationStatus } from "./SlayerAutomationControls";
export interface SlayerAutomationSectionProps {
    slayer: SlayerState;
    automation: SlayerState["automation"];
    status: SlayerAutomationStatus;
    nextAction: SlayerAutomationAction;
    quickHuntDraft: number;
    globalTargetDraft: number;
    unlockedRank: number;
}
/** Slayer command center, strategy, and target selection. */
export declare function slayerAutomationSectionHTML(props: SlayerAutomationSectionProps): string;
