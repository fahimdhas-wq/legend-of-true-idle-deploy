import { BattleStageSnapshot } from "./BattleStageCombatSteps";
export interface StageControlBarItem {
    id: "prev" | "next" | "auto" | "map" | "attack";
    label: string;
    hint: string;
    accent: string;
    enabled: boolean;
}
/** Build the control-bar items for the current snapshot. */
export declare function stageControlBarItems(snap: BattleStageSnapshot): StageControlBarItem[];
/** Compact HTML control strip (optional alternative to canvas controls). */
export declare function stageControlBarHTML(snap: BattleStageSnapshot): string;
