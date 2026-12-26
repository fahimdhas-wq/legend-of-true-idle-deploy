import { SLOT_INHERIT } from "../../../core/SlayerMath";
import { SlayerAutomationStrategy, SlayerTask } from "../../../model/GameState";
export interface SlayerTaskCardProps {
    task: SlayerTask;
    slotIndex: number;
    effectiveTarget: number;
    strategy: SlayerAutomationStrategy;
    unlockedRank: number;
    canReroll: boolean;
    rerollLabel: string;
    diamondCost: number;
    canBuy: boolean;
}
export declare function slayerTaskCardHTML(props: SlayerTaskCardProps): string;
export { SLOT_INHERIT };
export type { SlayerTask };
