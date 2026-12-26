// Arsenal grid HTML helpers (TS) — mirrors Kotlin ArsenalGrid presentation.

import { InventoryItem } from "../../../model/GameState";
import { fmtShort } from "../../../core/format";
import {
  compactTierBadge,
  shortSlotLabel,
  loadoutCategoryLabel,
} from "./index";
import { equipmentIconHTML } from "../../assets/EquipmentVisuals";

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

export type GridEntry =
  | { kind: "stack"; stack: StackTile }
  | { kind: "item"; item: InventoryItem }
  | { kind: "worn"; slot: string; item?: InventoryItem };

export function arsenalGridHTML(props: ArsenalGridProps): string {
  if (props.entries.length === 0) {
    return `
      <div class="arsenal-grid-empty">
        <div class="arsenal-empty-card">
          <div class="arsenal-empty-text">${props.emptyMessage}</div>
        </div>
      </div>
    `;
  }

  const rows = props.entries.map((entry) => {
    if (entry.kind === "stack") {
      return gearStackTileHTML(entry.stack, props.bestKeys, props.upgradeKeys);
    }
    if (entry.kind === "item") {
      return stockItemTileHTML(entry.item);
    }
    if (entry.kind === "worn") {
      return wornSlotTileHTML(entry.slot, entry.item, props.activeWeaponSlot, props.onInspectSlot, props.onUnequipItem);
    }
    return "";
  }).filter(Boolean).join("");

  return `<div class="arsenal-grid">${rows}</div>`;
}

export function vaultTabRowHTML(
  vaultTab: string,
  gearSubTab: string,
  onSelectVault: (tab: string) => void,
  onSelectGearSub: (sub: string) => void,
): string {
  const vaultTabs = ["GEAR", "BREWS", "MATS", "ALL"].map((t) => tabHTML(t, vaultTab === t, onSelectVault)).join("");
  const gearTabs = ["ALL", "RIFLE", "SIDEARM", "BLADE", "HEAD", "BODY", "ARMS", "LEGS", "SUPPORT"].map((t) => tabHTML(t, gearSubTab === t, onSelectGearSub)).join("");
  return `
    <div class="arsenal-tab-row">
      <div class="arsenal-vault-tabs">${vaultTabs}</div>
      <div class="arsenal-gear-sub-tabs">${gearTabs}</div>
    </div>
  `;
}

export function tabHTML(label: string, active: boolean, onClick: (tab: string) => void): string {
  return `
    <div class="arsenal-tab ${active ? "active" : ""}" data-tab="${label}">
      <button class="arsenal-tab-btn" data-tab="${label}">${label}</button>
    </div>
  `;
}

export function gearStackTileHTML(
  stack: StackTile,
  bestKeys: Set<string>,
  upgradeKeys: Set<string>,
): string {
  if (!stack) return "";
  const tierBadge = compactTierBadge(`T${stack.tier}`);
  const borderClass = stack.canMerge ? "tile-merge" : stack.isBest ? "tile-best" : "tile-tier";
  const topLeftBadge = stack.isBest ? "★"
    : stack.isUpgrade ? "▲"
    : stack.stars > 0 ? `${stack.stars}★`
    : "";
  const countLabel = isNaN(stack.count) ? "" : `${stack.count}/3`;
  return `
    <div class="tile stack ${borderClass}" data-key="${stack.id}" data-tier="${stack.tier}">
      <div class="tile-top-row">
        ${topLeftBadge ? `<span class="tile-top-left-badge">${topLeftBadge}</span>` : ""}
        <span class="tile-tier-badge">${tierBadge}</span>
      </div>
      <div class="tile-sprite-well">
        <span class="tile-sprite">${spriteHTML(stack.slot, stack.name, stack.tier, stack.stars)}</span>
      </div>
      <div class="tile-slot-label">${shortSlotLabel(stack.slot)}</div>
      <div class="tile-progress">
        <span class="tile-progress-fill" style="width:${Math.min(100, (stack.count / 3) * 100)}%"></span>
        <span class="tile-progress-label">${countLabel}</span>
      </div>
      <div class="tile-actions">
        <button class="tile-btn tile-btn-inspect" data-slot="${stack.slot}">INSPECT</button>
        ${stack.canMerge ? `<button class="tile-btn tile-btn-merge" data-id="${stack.id}">MERGE</button>` : ""}
        <button class="tile-btn tile-btn-unequip" data-id="${stack.id}">UNEQUIP</button>
        <button class="tile-btn tile-btn-sell" data-id="${stack.id}">SELL (${fmtShort(stack.sellValue)} CR)</button>
      </div>
    </div>
  `;
}

export function stockItemTileHTML(item: InventoryItem): string {
  const tierBadge = item.tier > 0 ? `T${item.tier}` : "";
  return `
    <div class="tile item" data-id="${item.id}" data-tier="${item.tier}">
      <div class="tile-top-row">
        ${tierBadge ? `<span class="tile-tier-badge">${tierBadge}</span>` : ""}
      </div>
      <div class="tile-sprite-well">
        <span class="tile-sprite">${spriteHTML(item.slot, item.name, item.tier, item.stars)}</span>
      </div>
      <div class="tile-name">${item.name.toUpperCase()}</div>
      <div class="tile-progress">
        <span class="tile-progress-label">×${fmtShort(item.count)}</span>
      </div>
      <div class="tile-actions">
        <button class="tile-btn tile-btn-inspect" data-slot="${item.slot}">INSPECT</button>
        <button class="tile-btn tile-btn-sell" data-id="${item.id}">SELL (${fmtShort(item.sellValue)} CR)</button>
        ${item.category === "Potion" ? `<button class="tile-btn tile-btn-use" data-id="${item.id}">USE</button>` : ""}
      </div>
    </div>
  `;
}

export function wornSlotTileHTML(
  slot: string,
  item: InventoryItem | undefined,
  activeWeaponSlot: string | null,
  onInspectSlot: (slot: string) => void,
  onUnequipItem: (id: string) => void,
): string {
  const isHeld = item != null && slot === activeWeaponSlot;
  const tierBadge = item ? compactTierBadge(`T${item.tier}`) : "";
  const borderColorClass = item ? (isHeld ? "tile-held" : "tile-tier") : "tile-empty";
  return `
    <div class="tile worn ${borderColorClass}" data-slot="${slot}">
      <div class="tile-top-row">
        ${item ? `<span class="tile-tier-badge">${tierBadge}</span>` : ""}
        ${isHeld ? `<span class="tile-held-badge">HELD</span>` : ""}
      </div>
      <div class="tile-sprite-well">
        <span class="tile-sprite">${item ? spriteHTML(item.slot, item.name, item.tier, item.stars) : ""}</span>
      </div>
      <div class="tile-slot-label">${loadoutCategoryLabel(slot)}</div>
      <div class="tile-actions">
        <button class="tile-btn tile-btn-inspect" data-slot="${slot}">INSPECT</button>
        ${item ? `<button class="tile-btn tile-btn-unequip" data-id="${item.id}">UNEQUIP</button>` : ""}
        ${isHeld ? `<button class="tile-btn tile-btn-test" data-slot="${slot}">TEST</button>` : ""}
      </div>
    </div>
  `;
}

const iconMap: Record<string, string> = {
  "Rifle": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9h15v2H3V9zm0 4h15v2H3V13zm0 4h10v2H3V17z"/></svg>`,
  "Sidearm": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 10h14v4H3z"/></svg>`,
  "Blade": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L22 20H16V14H8V20H2L12 2z"/></svg>`,
  "Visor": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9h16v6H4z"/></svg>`,
  "Vest": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 4h14v16H5z"/></svg>`,
  "Grips": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h12v4H6zM6 16h12v2H6z"/></svg>`,
  "Pants": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 8h14v10H5z"/></svg>`,
  "Rig": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 4h8v16H8z"/></svg>`,
  "Duster": `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 8h14v12H5z"/></svg>`,
};

export function spriteHTML(slot: string, name: string, tier: number, stars: number): string {
  const art = equipmentIconHTML(slot, name, tier, stars, 36);
  if (art) return art;
  return `<span class="sprite-icon">${iconMap[slot] ?? iconMap["Rifle"]}</span>`;
}
