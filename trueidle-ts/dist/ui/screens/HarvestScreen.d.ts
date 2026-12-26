import { GameState } from "../../model/GameState";
export type HarvestActivity = "FARMING" | "MINING";
interface HarvestScreenProps {
    state: GameState;
    activeActivity: HarvestActivity;
    onSelectActivity: (activity: HarvestActivity) => void;
    onHarvestPlot: (index: number) => void;
    onMineVein: (index: number) => void;
    onTogglePlotAutoQueue: (index: number) => void;
    onToggleVeinAutoQueue: (index: number) => void;
    onToggleAutoCollect: () => void;
    onUpgradeDiscipline: (cat: string, id: string) => void;
}
export declare function harvestScreenHTML(props: HarvestScreenProps): string;
export declare function farmingSectionBanner(state: GameState): string;
export declare function miningSectionBanner(state: GameState): string;
export declare function activitySelectorHTML(active: HarvestActivity, readyCount: number, onSelectActivity: (activity: HarvestActivity) => void): string;
export declare function farmingBody(state: GameState, onHarvestPlot: (index: number) => void, onTogglePlotAutoQueue: (index: number) => void, onUpgradeDiscipline: (cat: string, id: string) => void): string;
export declare function farmingPlotRow(plot: any, index: number, extraYield: number, farmMult: number, capacity: number, activeQueues: number, onHarvestPlot: (index: number) => void, onTogglePlotAutoQueue: (index: number) => void): string;
export declare function miningBody(state: GameState, onMineVein: (index: number) => void, onToggleVeinAutoQueue: (index: number) => void, onUpgradeDiscipline: (cat: string, id: string) => void): string;
export declare function miningVeinRow(vein: any, index: number, extraOreYield: number, mineMult: number, capacity: number, activeQueues: number, onMineVein: (index: number) => void, onToggleVeinAutoQueue: (index: number) => void): string;
export declare function harvestUpgrades(state: GameState, category: HarvestCategory, onUpgradeDiscipline: (cat: string, id: string) => void): string;
export declare enum HarvestCategory {
    FARM = "FARM",
    MINE = "MINE"
}
export {};
