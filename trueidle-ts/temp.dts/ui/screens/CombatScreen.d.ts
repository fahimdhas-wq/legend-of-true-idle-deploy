import { derivedStats } from "../../core/DerivedStats";
import { GameState } from "../../model/GameState";
export declare function combatShellHTML(s: GameState, topBarPart: string, tabContentPart: string): string;
export interface CombatScreenOptions {
    logFilter?: string;
    logSearch?: string;
    logCopyFeedback?: string;
    jumpSection?: string;
}
export declare function combatScreenBody(s: GameState, logOptions?: CombatScreenOptions): string;
export declare function heroCardHTML(s: GameState, d: ReturnType<typeof derivedStats>, hpPct: number, shieldPct: number, manaPct: number, reqXp: number): string;
export declare function enemyCardHTML(s: GameState, m: GameState["monster"], pct: number): string;
export declare function weaponRowsHTML(equippedMap: Record<string, GameState["inventory"][number]>, activeWeaponSlot: string): string;
export declare function armorRowsHTML(equippedMap: Record<string, GameState["inventory"][number]>): string;
export declare function potionPanelHTML(s: GameState, potionCounts: Record<string, number>): string;
export declare function potionCountsFromInventory(inventory: GameState["inventory"]): Record<string, number>;
export declare function sectorName(stageIndex: number): string;
export declare function zoneName(stageIndex: number): string;
/** Floor selector overlay opened by the combat stage card's JUMP MAP button. */
export declare function combatMapOverlayHTML(s: GameState): string;
