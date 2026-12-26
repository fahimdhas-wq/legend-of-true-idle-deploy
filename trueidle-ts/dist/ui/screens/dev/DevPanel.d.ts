import type { GameState } from "../../../model/GameState";
import "./dev.css";
export type DevPanelTab = "OVERVIEW" | "BEASTS" | "GEAR" | "PROGRESSION" | "SLAYER" | "QUESTS" | "RESOURCES" | "CHEATS" | "CONSOLE";
export interface DevPanelTabDef {
    id: DevPanelTab;
    label: string;
}
/** Kotlin `DevTab` enum order and labels. */
export declare const DEV_PANEL_TABS: readonly DevPanelTabDef[];
export interface DevPanelProps {
    state: GameState;
    /** Mirrors Kotlin local `open`; default false. */
    open?: boolean;
    /** Mirrors Kotlin `selectedTab`; default OVERVIEW (label STATE). */
    selectedTab?: DevPanelTab;
    /** Mirrors Kotlin `devQty`; default 1. Applies to beast, minion and gear spawns. */
    devQty?: number;
    /** Mirrors Kotlin `commandLine` for the CONSOLE input. */
    commandLine?: string;
    /** Two-step hard-reset confirmation state. */
    confirmReset?: boolean;
}
export declare function devPanelHTML(props: DevPanelProps): string;
