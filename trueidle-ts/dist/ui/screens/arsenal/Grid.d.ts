import { InventoryItem } from "../../../model/GameState";
export interface ArsenalGridProps {
    entries: GridEntry[];
    bestKeys: Set<string>;
    upgradeKeys: Set<string>;
    activeWeaponSlot: string | null;
    emptyMessage: string;
    onTapStack: (stack: StackTile | null) => void;
    onTapItem: (item: InventoryItem) => void;
    onInspectSlot: (slot: string) => void;
    onUnequipItem: (id: string) => void;
}
export interface StackTile {
    id: string;
    name: string;
    slot: string;
    tier: number;
    stars: number;
    count: number;
    statDesc: string;
    sellValue: number;
    canMerge: boolean;
    isBest: boolean;
    isUpgrade: boolean;
}
export type GridEntry = {
    kind: "stack";
    stack: StackTile;
} | {
    kind: "item";
    item: InventoryItem;
} | {
    kind: "worn";
    slot: string;
    item?: InventoryItem;
};
export declare function arsenalGridHTML(props: ArsenalGridProps): string;
export declare function vaultTabRowHTML(vaultTab: string, gearSubTab: string, onSelectVault: (tab: string) => void, onSelectGearSub: (sub: string) => void): string;
export declare function tabHTML(label: string, active: boolean, onClick: (tab: string) => void): string;
export declare function gearStackTileHTML(stack: StackTile, bestKeys: Set<string>, upgradeKeys: Set<string>): string;
export declare function stockItemTileHTML(item: InventoryItem): string;
export declare function wornSlotTileHTML(slot: string, item: InventoryItem | undefined, activeWeaponSlot: string | null, onInspectSlot: (slot: string) => void, onUnequipItem: (id: string) => void): string;
export declare function spriteHTML(slot: string, name: string, tier: number, stars: number): string;
