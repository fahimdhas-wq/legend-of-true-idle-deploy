// Arsenal vocabulary (TS) — mirrors Kotlin ui/screens/arsenal vocabulary.
// Pure UI-layer vocabulary; no engine or Android imports.

import { InventoryItem } from "../../../model/GameState";

export type VaultTab = "GEAR" | "BREWS" | "MATS" | "ALL";
export type GearSubTab =
  | "ALL"
  | "RIFLE"
  | "SIDEARM"
  | "BLADE"
  | "HEAD"
  | "BODY"
  | "ARMS"
  | "LEGS"
  | "SUPPORT";

export const VAULT_TABS: readonly VaultTab[] = ["GEAR", "BREWS", "MATS", "ALL"] as const;
export const GEAR_SUB_TABS: readonly GearSubTab[] = [
  "ALL", "RIFLE", "SIDEARM", "BLADE", "HEAD", "BODY", "ARMS", "LEGS", "SUPPORT",
] as const;

export const SLOT_TAG: Record<string, string> = {
  "Blade": "BLADE",
  "Rifle": "RIFLE",
  "Sidearm": "SIDEARM",
  "Duster": "DUSTER",
  "Node I": "NODE 1",
  "Node II": "NODE 2",
  "Node III": "NODE 3",
  "Visor": "HEAD",
  "Vest": "BODY",
  "Grips": "ARMS",
  "Pants": "LEGS",
  "Rig": "SUPPORT",
};

export const SLOT_LABEL_CASE: Record<string, string> = {
  "Blade": "BLADE",
  "Rifle": "RIFLE",
  "Sidearm": "SIDEARM",
  "Duster": "DUSTER",
  "Node I": "NODE 1",
  "Node II": "NODE 2",
  "Node III": "NODE 3",
  "Visor": "HEAD",
  "Vest": "BODY",
  "Grips": "ARMS",
  "Pants": "LEGS",
  "Rig": "SUPPORT",
};

export function isVaultGear(tab: VaultTab, item: InventoryItem): boolean {
  if (item.category === "Equipment") return tab === "GEAR" || tab === "ALL";
  return matchesVaultOtherItem(tab, item);
}

export function isGearSubTab(tab: GearSubTab, slot: string): boolean {
  if (tab === "ALL") return true;
  const groups: Record<GearSubTab, string[]> = {
    "ALL": [],
    "RIFLE": ["Rifle"],
    "SIDEARM": ["Sidearm"],
    "BLADE": ["Blade"],
    "HEAD": ["Visor"],
    "BODY": ["Vest"],
    "ARMS": ["Grips"],
    "LEGS": ["Pants"],
    "SUPPORT": ["Rig"],
  };
  return groups[tab]?.some(g => g === slot) ?? false;
}

export function slotTag(slot: string): string {
  return SLOT_TAG[slot] ?? slot.toUpperCase();
}

export function loadoutCategoryLabel(slot: string): string {
  return SLOT_LABEL_CASE[slot] ?? slot.toUpperCase();
}

export function shortSlotLabel(slot: string): string {
  return SLOT_LABEL_CASE[slot] ?? slot.toUpperCase();
}

export function compactTierBadge(tierId: string): string {
  if (tierId.length <= 5) return tierId;
  const suffix = tierId.endsWith(" EX") ? " EX"
    : tierId.endsWith("+++") ? "+++"
    : tierId.endsWith("++") ? "++"
    : tierId.endsWith("+") ? "+"
    : "";
  const base = suffix ? tierId.slice(0, -suffix.length) : tierId;
  const code: Record<string, string> = {
    "Transcendent": "TRN",
    "Ethereal": "ETH",
    "Cosmic": "CSM",
    "Omni": "OMN",
    "Singularity": "SNG",
    "Continuum": "CNT",
    "Paradox": "PRX",
    "Reality": "RLT",
    "Eternal": "ETR",
    "Absolute": "ABS",
    "Omega": "OMG",
    "Zenith": "ZNT",
    "Apotheosis": "APT",
    "Infinite": "INF",
  };
  return (code[base] || base.slice(0, 3).toUpperCase()) + suffix;
}

export function matchesVaultOtherItem(tab: VaultTab, item: InventoryItem): boolean {
  if (item.category === "Equipment") return false;
  if (item.isEquipped) return false;
  if (tab === "GEAR") return false;
  if (tab === "BREWS") return item.category === "Potion";
  if (tab === "MATS") return item.category === "Resource" || item.category === "Trophy";
  return true;
}

export function matchesGearSubTab(item: InventoryItem, subTab: GearSubTab): boolean {
  if (subTab === "ALL") return true;
  return isGearSubTab(subTab, item.slot);
}

export function tierIdFor(item: InventoryItem): string {
  return `T${item.tier}`;
}

export function tacticLabel(slot: string): string {
  return SLOT_LABEL_CASE[slot] ?? slot.toUpperCase();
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

export type GridEntry =
  | { kind: "stack"; stack: StackTile }
  | { kind: "item"; item: InventoryItem }
  | { kind: "worn"; slot: string; item?: InventoryItem };

export function vaultTabRowHTML(label: string, active: boolean, onClick: (tab: string) => void): string {
  return `
    <div class="arsenal-tab ${active ? "active" : ""}" data-tab="${label}">
      <button class="arsenal-tab-btn" data-tab="${label}">${label}</button>
    </div>
  `;
}
