import { InventoryItem } from "../../../model/GameState";
export type VaultTab = "GEAR" | "BREWS" | "MATS" | "ALL";
export type GearSubTab = "ALL" | "RIFLE" | "SIDEARM" | "BLADE" | "HEAD" | "BODY" | "ARMS" | "LEGS" | "SUPPORT";
export declare const VAULT_TABS: readonly VaultTab[];
export declare const GEAR_SUB_TABS: readonly GearSubTab[];
export declare const SLOT_TAG: Record<string, string>;
export declare const SLOT_LABEL_CASE: Record<string, string>;
export declare function isVaultGear(tab: VaultTab, item: InventoryItem): boolean;
export declare function isGearSubTab(tab: GearSubTab, slot: string): boolean;
export declare function slotTag(slot: string): string;
export declare function loadoutCategoryLabel(slot: string): string;
export declare function shortSlotLabel(slot: string): string;
export declare function compactTierBadge(tierId: string): string;
export declare function matchesVaultOtherItem(tab: VaultTab, item: InventoryItem): boolean;
export declare function matchesGearSubTab(item: InventoryItem, subTab: GearSubTab): boolean;
export declare function tierIdFor(item: InventoryItem): string;
export declare function tacticLabel(slot: string): string;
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
export declare function vaultTabRowHTML(label: string, active: boolean, onClick: (tab: string) => void): string;
