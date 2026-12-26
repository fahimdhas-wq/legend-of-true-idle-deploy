import { GameState, InventoryItem } from "../../../model/GameState";
export declare function isWeaponSlot(slot: string): boolean;
export interface GearPower {
    atk: number;
    def: number;
    vit: number;
    readonly total: number;
}
export declare function gearPower(atk?: number, def?: number, vit?: number): GearPower;
export declare const ZERO_POWER: GearPower;
export declare function powerOfItem(item: InventoryItem): GearPower;
export declare function addPower(a: GearPower, b: GearPower): GearPower;
export declare function powerOfItems(items: Iterable<InventoryItem>): GearPower;
export interface GearDelta {
    label: string;
    amount: number;
    isUpgrade: boolean;
    isDowngrade: boolean;
    isEven: boolean;
}
/** `ATK` for weapons, `DEF+VIT` for everything else. */
export declare function statLabel(slot: string): string;
export declare function statOfItem(item: InventoryItem): number;
/** Compare a candidate against the worn piece. null = open slot (no delta invented). */
export declare function compareGear(candidate: InventoryItem, worn: InventoryItem | undefined | null): GearDelta | null;
/** Map of lowercase slot -> equipped item, using the engine's canonical equipped() lookup. */
export declare function equippedBySlot(state: GameState): Map<string, InventoryItem>;
/** Keys of every stack that would improve on (or fill) the worn piece in its slot. */
export declare function upgradeKeys(stacks: InventoryItem[], wornBySlot: Map<string, InventoryItem>): Set<string>;
/** slot -> best stored stack id for that slot. */
export declare function bestKeyBySlot(stacks: InventoryItem[]): Map<string, string>;
/** Compact comparison summary shown above the vault grid. */
export declare function arsenalCompareHTML(state: GameState): string;
