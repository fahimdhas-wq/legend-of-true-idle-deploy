import type { InventoryItem } from "../model/GameState";
/** Kotlin EquipmentMerger.cleanName: strips grade prefix, tier bracket/word, duplicate words. */
export declare function cleanName(name: string, slot?: string): string;
export declare function starMultiplier(stars: number): number;
/** Kotlin EquipmentMerger.dismantleUnitValue. */
export declare function dismantleUnitValue(item: InventoryItem): number;
export interface StackedEquipment {
    readonly key: string;
    readonly name: string;
    readonly tier: number;
    readonly slot: string;
    readonly stars: number;
    readonly count: number;
    readonly sampleItem: InventoryItem;
    readonly baseAtk: number;
    readonly baseDef: number;
    readonly baseVit: number;
    readonly dismantleUnitValue: number;
    readonly canMerge: boolean;
}
/** Kotlin EquipmentMerger.groupUnequipped: groups unequipped equipment by cleanName, tier and slot. */
export declare function groupUnequipped(inventory: readonly InventoryItem[]): StackedEquipment[];
