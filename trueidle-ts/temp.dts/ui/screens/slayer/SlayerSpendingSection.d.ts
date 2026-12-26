import { SlayerAutomationSettings } from "../../../model/GameState";
export interface SlayerSpendingSectionProps {
    automation: SlayerAutomationSettings;
    advancedOpen: boolean;
}
/** Slayer currency controls and advanced automation limits. */
export declare function slayerSpendingSectionHTML(props: SlayerSpendingSectionProps): string;
